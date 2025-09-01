import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Download, Share2, Sparkles } from "lucide-react";
import type { GeneratedImage } from "@shared/schema";
import { useState } from "react";
import ImageModal from "./ImageModal";

export function OutputGallery() {
  const { data: images = [], isLoading } = useQuery<GeneratedImage[]>({
    queryKey: ["/api/images"],
  });

  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);

  const openModal = (image: GeneratedImage) => {
    setSelectedImage(image);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedImage(null);
  };

  const downloadImage = async (imageUrl: string, prompt: string) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `generated-${prompt.slice(0, 20).replace(/[^a-zA-Z0-9]/g, '-')}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  };

  const shareImage = async (imageUrl: string, prompt: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'AI Generated Image',
          text: `Check out this AI-generated image: "${prompt}"`,
          url: window.location.origin + imageUrl,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback: copy URL to clipboard
      try {
        await navigator.clipboard.writeText(window.location.origin + imageUrl);
        alert('Image URL copied to clipboard!');
      } catch (error) {
        console.error('Error copying to clipboard:', error);
      }
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - new Date(date).getTime()) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  };

  return (
    <section data-testid="output-gallery">
      <h2 className="text-2xl font-bold mb-6">Output Gallery</h2>
      <p className="text-muted-foreground mb-6">Your ultra-fast AI creations appear here instantly</p>
      
      <div className="bg-card rounded-lg shadow-lg p-8">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="spinner w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4 animate-spin"></div>
            <p className="text-muted-foreground">Loading your gallery...</p>
          </div>
        ) : images.length === 0 ? (
          <div className="text-center py-12" data-testid="gallery-empty">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-primary to-blue-600 rounded-full flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Ready for instant generation</h3>
            <p className="text-muted-foreground">Enter your prompt and unleash the power</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="gallery-grid">
            {images.map((image) => (
              <div key={image.id} className="gallery-item bg-secondary rounded-lg overflow-hidden" data-testid={`gallery-item-${image.id}`}>
                <img 
                  src={image.imageUrl} 
                  alt={`Generated: ${image.prompt}`}
                  className="w-full h-auto object-contain max-h-64 cursor-pointer hover:opacity-90 transition-opacity" 
                  onClick={() => openModal(image)}
                  onError={(e) => {
                    // Fallback if image fails to load
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div className="p-4">
                  <p className="text-sm text-muted-foreground mb-2 line-clamp-2" title={image.prompt}>
                    {image.prompt}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {formatTimeAgo(image.createdAt)}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => downloadImage(image.imageUrl, image.prompt)}
                        data-testid={`button-download-${image.id}`}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => shareImage(image.imageUrl, image.prompt)}
                        data-testid={`button-share-${image.id}`}
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Modal for larger image view */}
      {selectedImage && (
        <ImageModal 
          isOpen={isModalOpen} 
          onClose={closeModal} 
          imageUrl={selectedImage.imageUrl}
          prompt={selectedImage.prompt}
        />
      )}
    </section>
  );
}
