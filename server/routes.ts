import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { generateImage, analyzeImage, enhancePrompt } from "./gemini";
import { insertGeneratedImageSchema } from "@shared/schema";
import { randomUUID } from "crypto";
import * as fs from "fs";
import * as path from "path";

// Extend Express Request type for multer
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req: any, file: any, cb: any) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all generated images
  app.get("/api/images", async (req, res) => {
    try {
      const images = await storage.getAllGeneratedImages();
      res.json(images);
    } catch (error) {
      console.error("Error fetching images:", error);
      res.status(500).json({ error: "Failed to fetch images" });
    }
  });

  // Generate image endpoint
  app.post("/api/generate", upload.single('referenceImage'), async (req: MulterRequest, res) => {
    try {
      const { prompt, mode } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      if (!mode || !['image-to-image', 'text-to-image'].includes(mode)) {
        return res.status(400).json({ error: "Valid mode is required" });
      }

      let enhancedPrompt = prompt;
      let referenceImageUrl = null;

      // Handle image-to-image mode
      if (mode === 'image-to-image') {
        if (!req.file) {
          return res.status(400).json({ error: "Reference image is required for image-to-image mode" });
        }

        try {
          // Analyze the reference image to enhance the prompt
          const imageAnalysis = await analyzeImage(req.file.path);
          enhancedPrompt = await enhancePrompt(prompt, mode, imageAnalysis);
          
          // Store reference image URL
          referenceImageUrl = `/uploads/${req.file.filename}`;
        } catch (error) {
          console.error("Error analyzing reference image:", error);
          // Continue with enhanced prompt for consistency
          enhancedPrompt = await enhancePrompt(prompt, mode);
        }
      } else {
        // For text-to-image mode, enhance the prompt
        enhancedPrompt = await enhancePrompt(prompt, mode);
      }

      // Generate the image
      const imageId = randomUUID();
      const imagePath = path.join('uploads', `generated_${imageId}.jpg`);
      
      // Pass reference image path for character consistency
      await generateImage(enhancedPrompt, imagePath, req.file?.path);

      // Save to database
      const imageRecord = await storage.createGeneratedImage({
        prompt,
        mode,
        imageUrl: `/uploads/generated_${imageId}.jpg`,
        referenceImageUrl,
        metadata: {
          enhancedPrompt,
          originalPrompt: prompt
        }
      });

      // Clean up reference image if it exists
      if (req.file) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error("Error cleaning up reference image:", err);
        });
      }

      res.json(imageRecord);
    } catch (error) {
      console.error("Error generating image:", error);
      res.status(500).json({ error: "Failed to generate image" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', (req, res, next) => {
    const filePath = path.join(process.cwd(), 'uploads', req.path);
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath);
    } else {
      res.status(404).json({ error: "File not found" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
