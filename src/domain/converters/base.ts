import { Deck } from "../types";

export interface ConverterMetadata {
  targetApp: string;
  version: string;
  fileExtension: string;
  mimeType: string;
}

export interface ConversionResult {
  data: string | Buffer;
  filename: string;
  metadata: ConverterMetadata;
}

export abstract class DeckConverter {
  abstract readonly metadata: ConverterMetadata;
  
  abstract convert(deck: Deck): ConversionResult;
  
  abstract validate(deck: Deck): boolean;
  
  getFilename(deck: Deck): string {
    const sanitizedName = deck.name.replace(/[^a-zA-Z0-9\s-]/g, "").replace(/\s+/g, "-");
    return `${sanitizedName}.${this.metadata.fileExtension}`;
  }
}
