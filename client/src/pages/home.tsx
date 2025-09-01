import { ImageGenerator } from "@/components/image-generator";
import { ProTips } from "@/components/pro-tips";
import { OutputGallery } from "@/components/output-gallery";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gradient-bg text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Nano Banana Image Editor</h1>
          <p className="text-xl opacity-90">Edit images with natural language - Nano-banana's model outperforms Flux Kontext</p>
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
