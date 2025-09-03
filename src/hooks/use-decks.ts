import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { Deck, GenerateDeckRequest, RegenerateCardRequest } from "@/domain/types";

export function useDecks() {
  return useQuery({
    queryKey: ["decks"],
    queryFn: () => apiClient.getDecks(),
    staleTime: 60 * 1000, // 1 minute
    retry: 1,
  });
}

export function useSharedDecks() {
  return useQuery({
    queryKey: ["shared-decks"],
    queryFn: () => apiClient.getSharedDecks(),
    staleTime: 60 * 1000, // 1 minute
    retry: 1,
  });
}

export function useGenerateDeck() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (request: GenerateDeckRequest) => apiClient.generateDeck(request),
    onSuccess: (newDeck: Deck) => {
      queryClient.setQueryData(["decks"], (old: Deck[] = []) => [...old, newDeck]);
    },
    retry: 1,
  });
}

export function useRegenerateCard() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (request: RegenerateCardRequest) => apiClient.regenerateCard(request),
    onSuccess: (updatedCard, variables) => {
      queryClient.setQueryData(["decks"], (old: Deck[] = []) =>
        old.map(deck => {
          if (deck.cards.some(card => card.id === variables.cardId)) {
            return {
              ...deck,
              cards: deck.cards.map(card =>
                card.id === variables.cardId ? updatedCard : card
              ),
            };
          }
          return deck;
        })
      );
    },
    retry: 1,
  });
}

export function useSaveDeck() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (deck: Deck) => apiClient.createDeck(deck),
    onSuccess: (savedDeck: Deck) => {
      queryClient.setQueryData(["decks"], (old: Deck[] = []) =>
        old.map(deck => deck.id === savedDeck.id ? savedDeck : deck)
      );
    },
    retry: 1,
  });
}

export function useExportDeck() {
  return useMutation({
    mutationFn: ({ deckId, targetApp }: { deckId: string; targetApp: string }) =>
      apiClient.exportDeck(deckId, targetApp),
    onSuccess: (blob, variables) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `deck-${variables.deckId}.${variables.targetApp.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    retry: 1,
  });
}
