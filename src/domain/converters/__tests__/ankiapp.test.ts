import { describe, it, expect } from "vitest";
import { AnkiAppConverter } from "../ankiapp";
import { Deck, Card } from "../../types";

describe("AnkiAppConverter", () => {
  const converter = new AnkiAppConverter();

  const mockDeck: Deck = {
    id: "test-deck-1",
    name: "Test Deck",
    description: "A test deck",
    tags: ["test", "example"],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    parameters: {
      size: "medium",
      pace: "normal",
      language: "English",
      difficulty: "intermediate",
    },
    source: {
      mode: "classic",
      userPrompt: "Test prompt",
    },
    cards: [
      {
        id: "card-1",
        number: 1,
        theme: "General",
        front: "What is the capital of France?",
        back: "Paris",
        explanation: "Paris is the capital and largest city of France.",
      },
      {
        id: "card-2",
        number: 2,
        theme: "General",
        front: "What is 2 + 2?",
        back: "4",
      },
    ],
  };

  it("should have correct metadata", () => {
    expect(converter.metadata).toEqual({
      targetApp: "AnkiApp",
      version: "1.0",
      fileExtension: "txt",
      mimeType: "text/plain",
    });
  });

  it("should validate a valid deck", () => {
    expect(converter.validate(mockDeck)).toBe(true);
  });

  it("should reject invalid decks", () => {
    const invalidDeck = { ...mockDeck, cards: [] };
    expect(converter.validate(invalidDeck)).toBe(false);
  });

  it("should convert deck to AnkiApp format", () => {
    const result = converter.convert(mockDeck);

    expect(result.filename).toBe("Test-Deck.txt");
    expect(result.metadata).toEqual(converter.metadata);
    expect(result.data).toContain("# Test Deck");
    expect(result.data).toContain("Tags: test, example");
    expect(result.data).toContain("Front: What is the capital of France?");
    expect(result.data).toContain("Back: Paris");
    expect(result.data).toContain("Explanation: Paris is the capital and largest city of France.");
  });

  it("should handle special characters in deck name", () => {
    const deckWithSpecialChars = {
      ...mockDeck,
      name: "Test Deck (Special) & Characters!",
    };

    const result = converter.convert(deckWithSpecialChars);
    expect(result.filename).toBe("Test-Deck-Special-Characters.txt");
  });

  it("should throw error for invalid deck", () => {
    const invalidDeck = { ...mockDeck, cards: [] };
    expect(() => converter.convert(invalidDeck)).toThrow("Invalid deck for AnkiApp conversion");
  });
});
