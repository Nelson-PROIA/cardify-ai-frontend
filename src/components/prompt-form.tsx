"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GenerateDeckRequest, ParametersSchema } from "@/domain/types";
import { useState } from "react";
import { z } from "zod";

interface PromptFormProps {
  onSubmit: (data: GenerateDeckRequest) => void;
  isLoading: boolean;
  onSuccess: (deck: any) => void;
}

const formSchema = ParametersSchema.extend({
  prompt: z.string().min(10, "Prompt must be at least 10 characters"),
  files: z.array(z.string()).optional(),
});

export function PromptForm({ onSubmit, isLoading, onSuccess }: PromptFormProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: "",
      size: "medium" as const,
      pace: "normal" as const,
      language: "English",
      difficulty: "intermediate" as const,
      modelHint: "",
    },
  });

  const handleSubmit = async (data: any) => {
    try {
      // Handle file uploads if any
      let fileUrls: string[] = [];
      if (selectedFiles.length > 0) {
        // TODO: Implement file upload
        // fileUrls = await uploadFiles(selectedFiles);
      }

      const request: GenerateDeckRequest = {
        prompt: data.prompt,
        parameters: {
          size: data.size,
          pace: data.pace,
          language: data.language,
          difficulty: data.difficulty,
          modelHint: data.modelHint,
        },
        files: fileUrls,
      };

      const result = await onSubmit(request);
      onSuccess(result);
    } catch (error) {
      console.error("Failed to generate deck:", error);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="prompt">What would you like to learn?</Label>
        <Textarea
          id="prompt"
          placeholder="Describe the topic, concept, or material you want to create flashcards for..."
          className="min-h-[120px]"
          {...form.register("prompt")}
        />
        {form.formState.errors.prompt && (
          <p className="text-sm text-red-500">{form.formState.errors.prompt.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="size">Deck Size</Label>
          <Select onValueChange={(value) => form.setValue("size", value as any)}>
            <SelectTrigger>
              <SelectValue placeholder="Select size" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="small">Small (5-10 cards)</SelectItem>
              <SelectItem value="medium">Medium (10-20 cards)</SelectItem>
              <SelectItem value="large">Large (20+ cards)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="pace">Learning Pace</Label>
          <Select onValueChange={(value) => form.setValue("pace", value as any)}>
            <SelectTrigger>
              <SelectValue placeholder="Select pace" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="fast">Fast</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="slow">Slow</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="language">Language</Label>
          <Input
            id="language"
            placeholder="e.g., English, Spanish, French"
            {...form.register("language")}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="difficulty">Difficulty Level</Label>
          <Select onValueChange={(value) => form.setValue("difficulty", value as any)}>
            <SelectTrigger>
              <SelectValue placeholder="Select difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="beginner">Beginner</SelectItem>
              <SelectItem value="intermediate">Intermediate</SelectItem>
              <SelectItem value="advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="modelHint">Additional Instructions (Optional)</Label>
        <Textarea
          id="modelHint"
          placeholder="Any specific instructions for the AI model..."
          {...form.register("modelHint")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="files">Upload Files (Optional)</Label>
        <Input
          id="files"
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.txt"
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            setSelectedFiles(files);
          }}
        />
        <p className="text-sm text-muted-foreground">
          Upload documents to create flashcards based on their content
        </p>
      </div>

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? "Generating..." : "Generate Deck"}
      </Button>
    </form>
  );
}
