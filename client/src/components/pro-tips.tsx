import { Zap } from "lucide-react";

export function ProTips() {
  const tips = [
    'Use natural language prompts like "place in a blizzard"',
    'Try "imagine the whole face" for face completion',
    'Maintains character consistency across all edits',
    'Perfect one-shot editing - no iterations needed'
  ];

  return (
    <section className="mb-12" data-testid="pro-tips">
      <h2 className="text-2xl font-bold mb-6">Pro Tips</h2>
      <div className="bg-card rounded-lg shadow-lg p-6">
        <div className="grid md:grid-cols-2 gap-4">
          {tips.map((tip, index) => (
            <div key={index} className="flex items-start gap-3" data-testid={`tip-${index}`}>
              <Zap className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
              <span className="text-sm">{tip}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
