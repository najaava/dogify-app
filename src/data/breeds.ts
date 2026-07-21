import type { CoatType } from './coatTypes';
import breedsJson from '../../breeds.json';

export type Breed = {
  id: string;
  display: string;
  coat_type: CoatType;
  aliases: string[];
  coat_varies: boolean;
};

/**
 * breeds.json is the single source of truth for breeds and coat mapping.
 * Never add, remove, or rename breeds here or change coat_type values.
 */
export const BREEDS: Breed[] = breedsJson.breeds as Breed[];

const byId = new Map(BREEDS.map((b) => [b.id, b]));

export function getBreed(id: string): Breed | undefined {
  return byId.get(id);
}

function normalize(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

/**
 * Case insensitive substring search over display name and aliases.
 * Multi coat breeds are separate entries that share a name word, so a
 * query like "dachshund" matches every Dachshund variety.
 */
export function searchBreeds(query: string): Breed[] {
  const q = normalize(query);
  if (!q) return BREEDS;
  const matches = BREEDS.filter(
    (b) =>
      normalize(b.display).includes(q) ||
      b.aliases.some((a) => normalize(a).includes(q)),
  );
  // Matches whose display name starts with the query come first, then
  // display name substring matches, then alias only matches.
  return matches.sort((a, b) => rank(a, q) - rank(b, q) || a.display.localeCompare(b.display));
}

function rank(b: Breed, q: string): number {
  const d = normalize(b.display);
  if (d.startsWith(q)) return 0;
  if (d.includes(q)) return 1;
  if (b.aliases.some((a) => normalize(a).startsWith(q))) return 2;
  return 3;
}
