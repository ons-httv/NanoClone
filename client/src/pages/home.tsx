import { ImageGenerator } from "@/components/image-generator";
import { ProTips } from "@/components/pro-tips";
import { OutputGallery } from "@/components/output-gallery";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gradient-bg text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-start mb-4">
            <div className="text-center flex-1">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">Nano Banana Image Editor</h1>
              <p className="text-xl opacity-90">Edit images with natural language - Nano-banana's model outperforms Flux Kontext</p>
            </div>
            <div className="ml-8">
              <Link href="/logs">
                <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                  <FileText className="w-4 h-4 mr-2" />
                  View Logs
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <ImageGenerator />
        <ProTips />
        <OutputGallery />
      </main>
    </div>
  );
}
