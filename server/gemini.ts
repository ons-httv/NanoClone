import * as fs from "fs";
import Replicate from "replicate";

// Initialize Replicate with API token from environment
const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN || "",
});

export async function analyzeImage(imagePath: string): Promise<string> {
    try {
        // Read and convert image to base64 for Replicate
        const imageBytes = fs.readFileSync(imagePath);
        const base64Image = `data:image/jpeg;base64,${imageBytes.toString("base64")}`;

        // Use Replicate's image analysis (you can use a vision model like LLaVA)
        const output = await replicate.run(
            "yorickvp/llava-13b:b5f6212d032508382d61ff00469ddda3e32fd8a0e75dc39d8a4191bb742157fb",
            {
                input: {
                    image: base64Image,
                    prompt: `Analyze this image with special focus on CHARACTER CONSISTENCY. Describe in detail:
1. FACIAL FEATURES: exact face shape, eye color/shape, nose shape, mouth/lips, facial structure, skin tone
2. HAIR: exact color, style, length, texture, any distinctive features
3. BODY TYPE: build, posture, any visible physical characteristics
4. DISTINCTIVE FEATURES: any scars, marks, jewelry, clothing style, accessories
5. Overall appearance and any unique identifying characteristics
This analysis will be used to maintain exact character consistency in new generated images.`
                }
            }
        );

        return Array.isArray(output) ? output.join(" ") : String(output) || "Unable to analyze image";
    } catch (error) {
        console.error("Error analyzing image:", error);
        throw new Error(`Failed to analyze image: ${error}`);
    }
}

export async function generateImage(
    prompt: string,
    imagePath: string,
    referenceImagePaths?: string[],
): Promise<void> {
    try {
        let input: any = {
            prompt: prompt,
            output_format: "jpg"
        };

        // If reference images are provided, include them for character consistency
        if (referenceImagePaths && referenceImagePaths.length > 0) {
            const base64ReferenceImages: string[] = [];
            
            for (const imagePath of referenceImagePaths) {
                if (fs.existsSync(imagePath)) {
                    const referenceImageBytes = fs.readFileSync(imagePath);
                    const base64ReferenceImage = `data:image/jpeg;base64,${referenceImageBytes.toString("base64")}`;
                    base64ReferenceImages.push(base64ReferenceImage);
                }
            }

            // For nano-banana, we can provide reference images as image_input array
            if (base64ReferenceImages.length > 0) {
                input.image_input = base64ReferenceImages;
            }

            console.log(`Using ${base64ReferenceImages.length} reference images for character consistency`);
        }

        // Use Replicate's nano-banana model for image generation
        const output = await replicate.run(
            "google/nano-banana",
            { input }
        );

        // Handle the output - nano-banana typically returns an array of image URLs
        let imageUrl: string;
        if (Array.isArray(output)) {
            imageUrl = output[0] as string;
        } else {
            imageUrl = output as string;
        }

        if (!imageUrl) {
            throw new Error("No image URL returned from Replicate");
        }

        // Download the generated image
        const response = await fetch(imageUrl);
        if (!response.ok) {
            throw new Error(`Failed to download image: ${response.statusText}`);
        }

        const imageBuffer = await response.arrayBuffer();
        fs.writeFileSync(imagePath, Buffer.from(imageBuffer));

        console.log(`Image generated and saved as ${imagePath}`);
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error(`Failed to generate image: ${error}`);
    }
}

export async function enhancePrompt(originalPrompt: string, mode: string): Promise<string> {
    try {
        let enhancedPrompt = "";

        if (mode === "image-to-image") {
            enhancedPrompt = `**Default character consistency will be maintained unless specifically altered by the user’s manual prompt.** Using the reference images, ${originalPrompt}. 
            
CRITICAL CHARACTER CONSISTENCY REQUIREMENTS:
- Maintain IDENTICAL facial structure, features, and expressions from the reference images
- Keep the SAME hair color, style, and texture exactly as shown
- Preserve body proportions and posture exactly as shown
- Match skin tone and any distinctive markings (tattoos, moles, scars, freckles, etc.)
- Keep eye color, shape, and expression consistent
- Maintain the same nose shape, lip shape, and facial bone structure
- Preserve any body hair, skin texture, and other physical characteristics
- Retain ALL unique identifying characteristics visible in the reference images
- The character must be immediately recognizable as the same individual

Generate the requested scene while keeping the character's physical appearance EXACTLY as shown in the reference images.`;
        } else {
            // For text-to-image, use a simple enhancement
            enhancedPrompt = `${originalPrompt}. High quality, detailed, professional photography style, well-lit, sharp focus.`;
        }

        return enhancedPrompt;
    } catch (error) {
        console.error("Error enhancing prompt:", error);
        return originalPrompt;
    }
}