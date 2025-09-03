import { DeckConverter } from "./base";
import { AnkiAppConverter } from "./ankiapp";

class ConverterRegistry {
  private converters = new Map<string, DeckConverter>();

  constructor() {
    this.register(new AnkiAppConverter());
  }

  register(converter: DeckConverter): void {
    this.converters.set(converter.metadata.targetApp, converter);
  }

  get(targetApp: string): DeckConverter | undefined {
    return this.converters.get(targetApp);
  }

  getAll(): DeckConverter[] {
    return Array.from(this.converters.values());
  }

  getAvailableApps(): string[] {
    return Array.from(this.converters.keys());
  }
}

export const converterRegistry = new ConverterRegistry();
