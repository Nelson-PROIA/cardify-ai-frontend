"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface GoalsStepProps {
  onBack: () => void;
  onContinue: () => void;
}

export function GoalsStep({ onBack, onContinue }: GoalsStepProps) {
  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">Goal & controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Presets */}
        <div className="space-y-3">
          <Label className="text-base font-medium">Learning goal</Label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                id: 'exam',
                title: 'Exam prep',
                description: 'Focused recall + key applications',
                default: true
              },
              {
                id: 'mastery',
                title: 'Deep learning',
                description: 'Broader coverage + deeper reasoning'
              },
              {
                id: 'interview',
                title: 'Interview prep',
                description: 'Scenario/application heavy'
              }
            ].map((preset) => (
              <div
                key={preset.id}
                className={cn(
                  "p-3 border-2 rounded-lg cursor-pointer transition-all",
                  preset.default 
                    ? "border-purple-500 bg-purple-50" 
                    : "border-gray-200 hover:border-purple-200 hover:bg-purple-50/50"
                )}
              >
                <h3 className="font-semibold mb-1 text-sm">{preset.title}</h3>
                <p className="text-xs text-muted-foreground">{preset.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <Label className="text-base font-medium">Deck settings</Label>
          
          {/* Density Slider */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-sm">Card density</Label>
              <span className="text-xs text-muted-foreground">8 cards per 1000 words</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-purple-600 h-2 rounded-full" style={{ width: '40%' }}></div>
            </div>
            <p className="text-xs text-muted-foreground">Higher = more detailed cards</p>
          </div>

          {/* Depth Mix */}
          <div className="space-y-2">
            <Label className="text-sm">Learning depth</Label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { name: 'Remember', value: 30, color: 'bg-blue-500' },
                { name: 'Understand', value: 40, color: 'bg-green-500' },
                { name: 'Apply', value: 20, color: 'bg-yellow-500' },
                { name: 'Analyze', value: 10, color: 'bg-red-500' }
              ].map((depth) => (
                <div key={depth.name} className="text-center">
                  <div className="text-xs font-medium mb-1">{depth.name}</div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div 
                      className={cn(depth.color, "h-1.5 rounded-full")} 
                      style={{ width: `${depth.value}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{depth.value}%</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">We create more of the levels you prioritize</p>
          </div>

          {/* Difficulty */}
          <div className="space-y-2">
            <Label className="text-sm">Difficulty level</Label>
            <div className="flex gap-2">
              {['Easy', 'Mixed', 'Hard'].map((difficulty) => (
                <Button
                  key={difficulty}
                  variant={difficulty === 'Mixed' ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1 text-xs"
                >
                  {difficulty}
                </Button>
              ))}
            </div>
          </div>

          {/* Hints & Aids */}
          <div className="space-y-2">
            <Label className="text-sm">Additional features</Label>
            <div className="space-y-1">
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked />
                <span className="text-xs">Include hints</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" />
                <span className="text-xs">Allow diagrams</span>
              </label>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button variant="ghost" size="sm" onClick={onBack}>Back</Button>
          <Button size="sm" onClick={onContinue} className="flex-1">Review</Button>
        </div>
      </CardContent>
    </Card>
  );
}
