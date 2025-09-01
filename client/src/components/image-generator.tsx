import { useState } from "react";
import { FileUpload } from "./file-upload";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Copy, Layers } from "lucide-react";

type GenerationMode = "image-to-image" | "text-to-image";

export function ImageGenerator() {
  const [mode, setMode] = useState<GenerationMode>("image-to-image");
  const [prompt, setPrompt] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const generateMutation = useMutation({
    mutationFn: async ({ prompt, mode, files }: { prompt: string; mode: GenerationMode; files?: File[] }) => {
      const formData = new FormData();
      formData.append("prompt", prompt);
      formData.append("mode", mode);
      if (files && files.length > 0) {
        // For now, use the first file as reference image
        // You can modify the backend to handle multiple files if needed
        formData.append("referenceImage", files[0]);
      }

      const response = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate image");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/images"] });
      toast({
        title: "Success!",
        description: "Your image has been generated successfully.",
      });
      setPrompt("");
      setSelectedFiles([]);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!prompt.trim()) {
      toast({
        title: "Error",
        description: "Please enter a prompt",
        variant: "destructive",
      });
      return;
    }

    if (mode === "image-to-image" && selectedFiles.length === 0) {
      toast({
        title: "Error",
        description: "Please upload at least one image for Image to Image mode",
        variant: "destructive",
      });
      return;
    }

    generateMutation.mutate({ prompt, mode, files: selectedFiles.length > 0 ? selectedFiles : undefined });
  };

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      toast({
        title: "Copied!",
        description: "Prompt copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy prompt",
        variant: "destructive",
      });
    }
  };

  return (
    <section className="mb-12" data-testid="image-generator">
      <h2 className="text-2xl font-bold mb-6">Prompt Engine</h2>
      <p className="text-muted-foreground mb-8">Transform your image with AI-powered editing</p>
      
      <div className="bg-card rounded-lg shadow-lg p-6 mb-8">
        {/* Mode Toggle */}
        <div className="flex justify-center mb-8">
          <div className="mode-toggle">
            <div 
              className={`mode-option ${mode === "image-to-image" ? "active" : ""}`}
              onClick={() => setMode("image-to-image")}
              data-testid="button-image-to-image"
            >
              <span className="font-medium">Image to Image</span>
            </div>
            <div 
              className={`mode-option ${mode === "text-to-image" ? "active" : ""}`}
              onClick={() => setMode("text-to-image")}
              data-testid="button-text-to-image"
            >
              <span className="font-medium">Text to Image</span>
            </div>
          </div>
        </div>

        {/* Batch Processing Toggle (Disabled) */}
        <div className="flex items-center justify-between mb-6 p-4 bg-secondary rounded-lg">
          <div className="flex items-center gap-3">
            <Layers className="w-5 h-5 text-muted-foreground" />
            <span className="font-medium">Batch Processing</span>
            <span className="pro-badge text-white text-xs px-2 py-1 rounded-full font-medium">Pro</span>
          </div>
          <div className="text-sm text-muted-foreground">
            Enable batch mode to process multiple images at once
          </div>
          <Button className="bg-orange-500 hover:bg-orange-600" data-testid="button-upgrade">
            Upgrade
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Upload Area */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Reference Image</h3>
            <div className="text-sm text-muted-foreground mb-2">
              {selectedFiles.length}/9 files selected
            </div>
            
            <FileUpload
              onFileSelect={setSelectedFiles}
              selectedFiles={selectedFiles}
              disabled={mode === "text-to-image"}
            />
          </div>

          {/* Right Column - Prompt Area */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Main Prompt</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={copyPrompt}
                data-testid="button-copy-prompt"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy
              </Button>
            </div>
            
            <Textarea 
              className="w-full h-32 resize-none" 
              placeholder="Describe how you want to transform your image..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              data-testid="input-prompt"
            />

            {/* Generate Button */}
            <Button 
              className="w-full bg-gradient-to-r from-primary to-blue-600 py-4 text-lg mt-4 hover:opacity-90 transition-all transform hover:scale-[1.02]"
              onClick={handleGenerate}
              disabled={generateMutation.isPending}
              data-testid="button-generate"
            >
              {generateMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="spinner w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Generating...
                </div>
              ) : (
                "Generate Now"
              )}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
