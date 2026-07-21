import { create } from 'zustand';
import type { CoatType } from '../data/coatTypes';
import type { CoatSource } from '../data/coatRouting';

type OnboardingDraft = {
  name: string;
  breedId: string | null;
  coat: CoatType | null;
  coatSource: CoatSource | null;
  setName: (name: string) => void;
  setBreed: (breedId: string) => void;
  setCoat: (coat: CoatType, source: CoatSource) => void;
  reset: () => void;
};

export const useOnboarding = create<OnboardingDraft>((set) => ({
  name: '',
  breedId: null,
  coat: null,
  coatSource: null,
  setName: (name) => set({ name }),
  // Changing breed clears any previously confirmed coat.
  setBreed: (breedId) => set({ breedId, coat: null, coatSource: null }),
  setCoat: (coat, source) => set({ coat, coatSource: source }),
  reset: () => set({ name: '', breedId: null, coat: null, coatSource: null }),
}));
