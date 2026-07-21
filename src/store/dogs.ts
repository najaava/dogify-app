import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CoatType } from '../data/coatTypes';
import type { CoatSource } from '../data/coatRouting';
import { supabase } from '../lib/supabase';

export type Dog = {
  id: string;
  name: string;
  breedId: string;
  coat: CoatType;
  coatSource: CoatSource;
  ageYears?: number;
  createdAt: string;
};

type DogsState = {
  dogs: Dog[];
  activeDogId: string | null;
  addDog: (dog: Omit<Dog, 'id' | 'createdAt'>) => Dog;
  setActiveDog: (id: string) => void;
  activeDog: () => Dog | undefined;
  /** Push local dogs to Supabase once the user has an account. */
  syncToSupabase: (userId: string) => Promise<void>;
};

let counter = 0;
function localId(): string {
  counter += 1;
  return `local-${Date.now().toString(36)}-${counter}`;
}

export const useDogs = create<DogsState>()(
  persist(
    (set, get) => ({
      dogs: [],
      activeDogId: null,
      addDog: (dog) => {
        const full: Dog = { ...dog, id: localId(), createdAt: new Date().toISOString() };
        set((s) => ({ dogs: [...s.dogs, full], activeDogId: full.id }));
        return full;
      },
      setActiveDog: (id) => set({ activeDogId: id }),
      activeDog: () => {
        const { dogs, activeDogId } = get();
        return dogs.find((d) => d.id === activeDogId) ?? dogs[0];
      },
      syncToSupabase: async (userId) => {
        if (!supabase) return;
        const { dogs } = get();
        if (!dogs.length) return;
        await supabase.from('dogs').upsert(
          dogs.map((d) => ({
            owner_id: userId,
            name: d.name,
            breed_id: d.breedId,
            coat_type: d.coat,
            coat_source: d.coatSource,
            age_years: d.ageYears ?? null,
          })),
        );
      },
    }),
    {
      name: 'dogify-dogs',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
