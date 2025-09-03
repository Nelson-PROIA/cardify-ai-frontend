import { DeckConverter, ConverterMetadata, ConversionResult } from "./base";
import { Deck, Card } from "../types";

export class AnkiAppConverter extends DeckConverter {
  readonly metadata: ConverterMetadata = {
    targetApp: "AnkiApp",
    version: "1.0",
    fileExtension: "txt",
    mimeType: "text/plain",
  };

  validate(deck: Deck): boolean {
    return deck.cards.length > 0 && deck.name.length > 0;
  }

  convert(deck: Deck): ConversionResult {
    if (!this.validate(deck)) {
      throw new Error("Invalid deck for AnkiApp conversion");
    }

    const lines: string[] = [];
    
    // Header with deck name and tags
    lines.push(`# ${deck.name}`);
    if (deck.tags.length > 0) {
      lines.push(`Tags: ${deck.tags.join(", ")}`);
    }
    lines.push("");

    // Cards
    deck.cards.forEach((card, index) => {
      lines.push(`## Card ${card.number || index + 1}`);
      lines.push(`Front: ${card.front}`);
      lines.push(`Back: ${card.back}`);
      if (card.explanation) {
        lines.push(`Explanation: ${card.explanation}`);
      }
      lines.push("");
    });

    const content = lines.join("\n");
    const filename = this.getFilename(deck);

    return {
      data: content,
      filename,
      metadata: this.metadata,
    };
  }
}
