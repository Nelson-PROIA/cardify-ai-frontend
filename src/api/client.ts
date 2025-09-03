import { z } from "zod";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiConfig {
  baseUrl: string;
  timeout?: number;
  retries?: number;
}

class ApiClient {
  private config: ApiConfig;

  constructor(config: ApiConfig) {
    this.config = {
      timeout: 10000,
      retries: 3,
      ...config,
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    schema?: z.ZodSchema<T>
  ): Promise<T> {
    const url = `${this.config.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt <= this.config.retries!; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

        const response = await fetch(url, {
          ...config,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new ApiError(
            `HTTP ${response.status}: ${response.statusText}`,
            response.status
          );
        }

        const data = await response.json();
        
        if (schema) {
          return schema.parse(data);
        }
        
        return data as T;
      } catch (error) {
        lastError = error as Error;
        
        if (attempt === this.config.retries || error instanceof ApiError) {
          break;
        }
        
        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }

    throw lastError || new Error("Request failed");
  }

  // AI Generation endpoints
  async generateDeck(request: any): Promise<any> {
    return this.request("/ai/generate-deck", {
      method: "POST",
      body: JSON.stringify(request),
    });
  }

  async regenerateCard(request: any): Promise<any> {
    return this.request("/ai/regenerate-card", {
      method: "POST",
      body: JSON.stringify(request),
    });
  }

  // File upload endpoints
  async uploadFiles(files: File[]): Promise<string[]> {
    const formData = new FormData();
    files.forEach(file => formData.append("files", file));
    
    return this.request("/upload/files", {
      method: "POST",
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    });
  }

  // Audio endpoints
  async startAudioRecording(): Promise<{ sessionId: string }> {
    return this.request("/audio/start", { method: "POST" });
  }

  async finishAudioRecording(sessionId: string, audioBlob: Blob): Promise<void> {
    const formData = new FormData();
    formData.append("sessionId", sessionId);
    formData.append("audio", audioBlob);
    
    return this.request("/audio/finish", {
      method: "POST",
      body: formData,
      headers: {},
    });
  }

  async parseAudio(sessionId: string): Promise<{
    transcript: string;
    segments: Array<{ start: number; end: number; text: string }>;
  }> {
    return this.request(`/audio/parse?sessionId=${sessionId}`);
  }

  // Deck management endpoints
  async getDecks(): Promise<any[]> {
    return this.request("/decks");
  }

  async createDeck(deck: any): Promise<any> {
    return this.request("/decks", {
      method: "POST",
      body: JSON.stringify(deck),
    });
  }

  async updateDeck(id: string, deck: any): Promise<any> {
    return this.request(`/decks/${id}`, {
      method: "PUT",
      body: JSON.stringify(deck),
    });
  }

  async deleteDeck(id: string): Promise<void> {
    return this.request(`/decks/${id}`, { method: "DELETE" });
  }

  // Export endpoints
  async exportDeck(id: string, targetApp: string): Promise<Blob> {
    const response = await fetch(`${this.config.baseUrl}/export/${targetApp}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deckId: id }),
    });

    if (!response.ok) {
      throw new ApiError(
        `Export failed: ${response.statusText}`,
        response.status
      );
    }

    return response.blob();
  }

  // Share endpoints
  async shareDeck(id: string, options: {
    type: "public" | "link" | "user";
    permissions: "view" | "edit";
    email?: string;
  }): Promise<{ shareUrl?: string; shareId: string }> {
    return this.request("/share", {
      method: "POST",
      body: JSON.stringify({ deckId: id, ...options }),
    });
  }

  async getSharedDecks(): Promise<any[]> {
    return this.request("/shared");
  }
}

// Get the API URL from environment variables, with a fallback
const getApiUrl = () => {
  if (typeof window !== 'undefined') {
    // Client-side: use environment variable or fallback
    return process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
  } else {
    // Server-side: use environment variable or fallback
    return process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
  }
};

export const apiClient = new ApiClient({
  baseUrl: getApiUrl(),
});
