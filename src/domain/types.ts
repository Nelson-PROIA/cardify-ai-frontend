import { z } from "zod";

// Base schemas
export const CardSchema = z.object({
  id: z.string(),
  number: z.number(),
  theme: z.string(),
  front: z.string(),
  back: z.string(),
  explanation: z.string().optional(),
  importance: z.number().min(1).max(5).optional(),
  sourceRefs: z.array(z.string()).optional(),
});

export const ParametersSchema = z.object({
  size: z.enum(["small", "medium", "large"]),
  pace: z.enum(["fast", "normal", "slow"]),
  language: z.string(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  modelHint: z.string().optional(),
});

export const SourceInfoSchema = z.object({
  mode: z.enum(["classic", "recording"]),
  userPrompt: z.string(),
  files: z.array(z.string()).optional(),
  focusSegments: z.array(z.object({
    start: z.number(),
    end: z.number(),
    text: z.string(),
  })).optional(),
});

export const DeckSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  tags: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
  parameters: ParametersSchema,
  source: SourceInfoSchema,
  cards: z.array(CardSchema),
});

// Export types
export type Card = z.infer<typeof CardSchema>;
export type Parameters = z.infer<typeof ParametersSchema>;
export type SourceInfo = z.infer<typeof SourceInfoSchema>;
export type Deck = z.infer<typeof DeckSchema>;

// API request/response types
export const GenerateDeckRequestSchema = z.object({
  prompt: z.string(),
  parameters: ParametersSchema,
  files: z.array(z.string()).optional(),
  focusSegments: z.array(z.object({
    start: z.number(),
    end: z.number(),
    text: z.string(),
  })).optional(),
});

export const RegenerateCardRequestSchema = z.object({
  cardId: z.string(),
  prompt: z.string().optional(),
});

export type GenerateDeckRequest = z.infer<typeof GenerateDeckRequestSchema>;
export type RegenerateCardRequest = z.infer<typeof RegenerateCardRequestSchema>;
