import type { Breed } from './breeds';
import { COAT_META, type CoatType } from './coatTypes';

export type CoatSource = 'breed_default' | 'quiz' | 'owner_override';

export type CoatStep =
  /** coat_varies breeds must always confirm visually. */
  | { kind: 'quiz'; suggested: CoatType }
  /** Stable breeds skip the quiz and just confirm, with a quiet override. */
  | { kind: 'confirm'; coat: CoatType; canOverride: boolean };

/**
 * Which coat step a breed routes to during onboarding.
 *
 * - coat_varies true: the visual quiz, with the breed default pre selected
 *   as a suggestion. Never trust the breed alone.
 * - coat_varies false: a confirmation screen. The owner can still open the
 *   quiz as an override, except for wire coats, which have no quiz card.
 */
export function coatStepForBreed(breed: Breed): CoatStep {
  if (breed.coat_varies) {
    return { kind: 'quiz', suggested: breed.coat_type };
  }
  return {
    kind: 'confirm',
    coat: breed.coat_type,
    canOverride: COAT_META[breed.coat_type].quizCard,
  };
}

/** Whether the results and shop surfaces can recommend products for a coat. */
export function coatHasProducts(coat: CoatType): boolean {
  return COAT_META[coat].productsAvailable;
}
