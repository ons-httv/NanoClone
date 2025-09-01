import * as fs from "fs";
import { GoogleGenAI, Modality } from "@google/genai";

// This API key is from Gemini Developer API Key, not vertex AI API Key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeImage(imagePath: string): Promise<string> {
    try {
        const imageBytes = fs.readFileSync(imagePath);

        const contents = [
            {
                inlineData: {
                    data: imageBytes.toString("base64"),
                    mimeType: "image/jpeg",
                },
            },
            `Analyze this image with special focus on CHARACTER CONSISTENCY. Describe in detail:
1. FACIAL FEATURES: exact face shape, eye color/shape, nose shape, mouth/lips, facial structure, skin tone
2. HAIR: exact color, style, length, texture, any distinctive features
3. BODY TYPE: build, posture, any visible physical characteristics
4. DISTINCTIVE FEATURES: any scars, marks, jewelry, clothing style, accessories
5. Overall appearance and any unique identifying characteristics
This analysis will be used to maintain exact character consistency in new generated images.`,
        ];

        const response = await ai.models.generateContent({
            model: "gemini-flash-image-preview",
            contents: contents,
        });

        return response.text || "Unable to analyze image";
    } catch (error) {
        console.error("Error analyzing image:", error);
        throw new Error(`Failed to analyze image: ${error}`);
    }
}

export async function generateImage(
    prompt: string,
    imagePath: string,
    referenceImagePath?: string,
): Promise<void> {
    try {
        const contents: any[] = [];

        // If reference image is provided, include it for character consistency
        if (referenceImagePath) {
            const referenceImageBytes = fs.readFileSync(referenceImagePath);
            contents.push({
                role: "user",
                parts: [
                    {
                        inlineData: {
                            data: referenceImageBytes.toString("base64"),
                            mimeType: "image/jpeg",
                        },
                    },
                    {
                        text: `REFERENCE IMAGE CHARACTER CONSISTENCY: This reference image shows the exact character that must appear in the generated image. The generated image MUST maintain the character's appearance from this reference image.

USER REQUEST: ${prompt}

CRITICAL CONSISTENCY REQUIREMENTS:
- Use the reference image as the foundation for character appearance
- Maintain IDENTICAL facial structure, features, and expressions
- Keep the SAME hair color, style, and texture
- Preserve body proportions and posture
- Match skin tone and any distinctive markings
- Keep eye color and shape consistent
- Retain all unique characteristics visible in the reference

Generate a new image that fulfills the user's request while keeping the character's appearance exactly as shown in the reference image.`
                    }
                ]
            });
        } else {
            contents.push({
                role: "user",
                parts: [{ text: prompt }]
            });
        }

        // Use Gemini Flash Image Preview model for optimal character consistency
        const response = await ai.models.generateContent({
            model: "gemini-flash-image-preview",
            contents: contents,
            config: {
                responseModalities: [Modality.TEXT, Modality.IMAGE],
                // Optimized configuration for character consistency
                generationConfig: {
                    temperature: 0.2, // Very low temperature for maximum consistency
                    topP: 0.6,
                    topK: 20,
                },
            },
        });

        const candidates = response.candidates;
        if (!candidates || candidates.length === 0) {
            throw new Error("No candidates returned from image generation");
        }

        const content = candidates[0].content;
        if (!content || !content.parts) {
            throw new Error("No content parts returned from image generation");
        }

        let imageGenerated = false;
        for (const part of content.parts) {
            if (part.text) {
                console.log("Gemini response:", part.text);
            } else if (part.inlineData && part.inlineData.data) {
                const imageData = Buffer.from(part.inlineData.data, "base64");
                fs.writeFileSync(imagePath, imageData);
                console.log(`Image saved as ${imagePath}`);
                imageGenerated = true;
                break;
            }
        }

        if (!imageGenerated) {
            throw new Error("No image data found in response");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error(`Failed to generate image: ${error}`);
    }
}

export async function enhancePrompt(originalPrompt: string, mode: string, imageContext?: string): Promise<string> {
    try {
        let systemPrompt = "";
        let userPrompt = "";

        if (mode === "image-to-image" && imageContext) {
            systemPrompt = `You are an expert AI image editing assistant specializing in character consistency. Your job is to create detailed, specific prompts for image-to-image transformation that maintain exact character likeness.

Given an image context and a user's editing request, create an enhanced prompt that:
1. PRIORITIZES maintaining exact character consistency (facial features, hair, body type, distinctive characteristics)
2. Incorporates the visual context of the original image with emphasis on the person's unique features
3. Translates the user's request while preserving character identity
4. Uses specific descriptive language about the character's appearance from the reference image
5. Includes instructions to keep the same person recognizable

Focus heavily on character consistency, facial features, and maintaining the same individual's appearance.`;

            userPrompt = `Reference image shows: ${imageContext}

User's editing request: "${originalPrompt}"

Create an enhanced prompt that maintains EXACT character consistency while fulfilling the user's request. Emphasize keeping the same person recognizable:`;
        } else {
            systemPrompt = `You are an expert AI image generation assistant. Your job is to enhance user prompts for text-to-image generation to produce high-quality, detailed results.

Transform the user's prompt by:
1. Adding specific visual details and artistic direction
2. Including composition and lighting guidance
3. Specifying style and quality indicators
4. Maintaining the core intent of the original prompt

Keep the enhanced prompt clear and focused.`;

            userPrompt = `User's prompt: "${originalPrompt}"

Create an enhanced prompt for text-to-image generation:`;
        }

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            config: {
                systemInstruction: systemPrompt,
            },
            contents: userPrompt,
        });

        const enhancedPrompt = response.text?.trim();

        if (!enhancedPrompt) {
            console.warn("Failed to enhance prompt, using original");
            return originalPrompt;
        }

        return enhancedPrompt;
    } catch (error) {
        console.error("Error enhancing prompt:", error);
        // Return original prompt if enhancement fails
        return originalPrompt;
    }
}