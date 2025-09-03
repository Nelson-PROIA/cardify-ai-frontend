"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ContentSource {
  id: string;
  type: 'paste' | 'file' | 'url';
  content?: string | undefined;
  file?: File | undefined;
  url?: string | undefined;
  status: 'pending' | 'processing' | 'success' | 'error';
  error?: string | undefined;
}

interface ReviewStepProps {
  sources: ContentSource[];
  privacy: 'private' | 'org' | 'public';
  projectedCards: number;
  onBack: () => void;
  onCreateDeck: () => void;
}

export function ReviewStep({ 
  sources, 
  privacy, 
  projectedCards, 
  onBack, 
  onCreateDeck 
}: ReviewStepProps) {
  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">Review & Create</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 border rounded-lg">
            <h3 className="font-semibold mb-1 text-sm">Sources</h3>
            <p className="text-xs text-muted-foreground">{sources.length} items</p>
          </div>
          <div className="p-3 border rounded-lg">
            <h3 className="font-semibold mb-1 text-sm">Goal</h3>
            <p className="text-xs text-muted-foreground">Exam prep</p>
          </div>
          <div className="p-3 border rounded-lg">
            <h3 className="font-semibold mb-1 text-sm">Settings</h3>
            <p className="text-xs text-muted-foreground">8 cards/1k words, Mixed</p>
          </div>
          <div className="p-3 border rounded-lg">
            <h3 className="font-semibold mb-1 text-sm">Privacy</h3>
            <p className="text-xs text-muted-foreground">{privacy}</p>
          </div>
        </div>

        {/* Projected Deck */}
        <div className="p-3 bg-blue-50 rounded-lg">
          <h3 className="font-semibold mb-1 text-sm">Estimated deck</h3>
          <p className="text-xs text-muted-foreground">
            ~{projectedCards} cards • Usually ready in under a minute
          </p>
        </div>

        {/* Consent */}
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            We process your content to generate study material. You can delete inputs anytime.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button variant="ghost" size="sm" onClick={onBack}>Back</Button>
          <Button size="sm" onClick={onCreateDeck} className="flex-1">Create deck</Button>
        </div>
      </CardContent>
    </Card>
  );
}
