"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface EstimatorData {
  language: string;
  subject: string;
  contentLength: number;
  projectedCards: number;
  hasWarning: boolean;
}

interface PreviewCardProps {
  estimator: EstimatorData;
}

export function PreviewCard({ estimator }: PreviewCardProps) {
  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm sticky top-8">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Preview</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1">
          <Label className="text-xs font-medium">Language</Label>
          <p className="text-xs text-muted-foreground">{estimator.language}</p>
        </div>
        
        <div className="space-y-1">
          <Label className="text-xs font-medium">Subject</Label>
          <p className="text-xs text-muted-foreground">{estimator.subject}</p>
        </div>
        
        <div className="space-y-1">
          <Label className="text-xs font-medium">Content size</Label>
          <p className="text-xs text-muted-foreground">~{estimator.contentLength} words</p>
        </div>
        
        <div className="space-y-1">
          <Label className="text-xs font-medium">Estimated cards</Label>
          <p className="text-xs text-muted-foreground">~{estimator.projectedCards} cards</p>
        </div>
        
        {estimator.hasWarning && (
          <div className="p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs text-yellow-800">
              Content is quite short. Add more for better results.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
