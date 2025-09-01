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
            `Analyze this image in detail and describe its key elements, context, style, composition, colors, and any notable aspects. Focus on visual elements that would be useful for AI image editing and transformation.`,
        ];

        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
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
): Promise<void> {
    try {
        // IMPORTANT: only this gemini model supports image generation
        const response = await ai.models.generateContent({
            model: "gemini-2.0-flash-preview-image-generation",
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            config: {
                responseModalities: [Modality.TEXT, Modality.IMAGE],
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
            systemPrompt = `You are an expert AI image editing assistant. Your job is to create detailed, specific prompts for image-to-image transformation that will produce high-quality results.

Given an image context and a user's editing request, create an enhanced prompt that:
1. Incorporates the visual context of the original image
2. Translates the user's natural language request into specific visual instructions
3. Maintains consistency with the original image's style and composition when appropriate
4. Uses clear, descriptive language that AI image models understand well

Focus on visual elements like lighting, composition, style, colors, and specific details.`;

            userPrompt = `Original image context: ${imageContext}

User's editing request: "${originalPrompt}"

Create an enhanced prompt for image-to-image transformation:`;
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
