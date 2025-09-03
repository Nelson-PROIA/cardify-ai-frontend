import { create } from "zustand";
import { Deck } from "@/domain/types";

interface UIState {
  // Recording state
  isRecording: boolean;
  recordingTime: number;
  recordingPings: number[];
  
  // Modal states
  showExportDialog: boolean;
  showShareDialog: boolean;
  showAuthPrompt: boolean;
  
  // Actions
  startRecording: () => void;
  stopRecording: () => void;
  addPing: () => void;
  resetRecording: () => void;
  
  setShowExportDialog: (show: boolean) => void;
  setShowShareDialog: (show: boolean) => void;
  setShowAuthPrompt: (show: boolean) => void;
}

interface DeckState {
  currentDeck: Deck | null;
  userDecks: Deck[];
  sharedDecks: Deck[];
  
  setCurrentDeck: (deck: Deck | null) => void;
  setUserDecks: (decks: Deck[]) => void;
  setSharedDecks: (decks: Deck[]) => void;
  addUserDeck: (deck: Deck) => void;
  updateUserDeck: (deck: Deck) => void;
  removeUserDeck: (id: string) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  isRecording: false,
  recordingTime: 0,
  recordingPings: [],
  
  showExportDialog: false,
  showShareDialog: false,
  showAuthPrompt: false,
  
  startRecording: () => set({ isRecording: true, recordingTime: 0, recordingPings: [] }),
  stopRecording: () => set({ isRecording: false }),
  addPing: () => set(state => ({ 
    recordingPings: [...state.recordingPings, state.recordingTime] 
  })),
  resetRecording: () => set({ recordingTime: 0, recordingPings: [] }),
  
  setShowExportDialog: (show) => set({ showExportDialog: show }),
  setShowShareDialog: (show) => set({ showShareDialog: show }),
  setShowAuthPrompt: (show) => set({ showAuthPrompt: show }),
}));

export const useDeckStore = create<DeckState>((set) => ({
  currentDeck: null,
  userDecks: [],
  sharedDecks: [],
  
  setCurrentDeck: (deck) => set({ currentDeck: deck }),
  setUserDecks: (decks) => set({ userDecks: decks }),
  setSharedDecks: (decks) => set({ sharedDecks: decks }),
  addUserDeck: (deck) => set(state => ({ 
    userDecks: [...state.userDecks, deck] 
  })),
  updateUserDeck: (deck) => set(state => ({
    userDecks: state.userDecks.map(d => d.id === deck.id ? deck : d)
  })),
  removeUserDeck: (id) => set(state => ({
    userDecks: state.userDecks.filter(d => d.id !== id)
  })),
}));
