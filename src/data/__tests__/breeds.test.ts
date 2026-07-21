import { describe, expect, test } from '@jest/globals';
import { BREEDS, getBreed, searchBreeds } from '../breeds';
import { COAT_META, COAT_ORDER, quizCoats, supportedCoats } from '../coatTypes';
import { coatStepForBreed } from '../coatRouting';

describe('breeds.json integrity', () => {
  test('all breeds have a known coat type', () => {
    for (const b of BREEDS) {
      expect(COAT_ORDER).toContain(b.coat_type);
    }
  });

  test('ids are unique', () => {
    const ids = BREEDS.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('breed search', () => {
  test('matches every dachshund variety on the shared name', () => {
    const results = searchBreeds('dachshund').map((b) => b.id);
    expect(results).toEqual(
      expect.arrayContaining(['dachshund_smooth', 'dachshund_long', 'dachshund_wire']),
    );
  });

  test('matches every chihuahua variety', () => {
    const ids = searchBreeds('chihuahua').map((b) => b.id);
    expect(ids).toEqual(expect.arrayContaining(['chihuahua_smooth', 'chihuahua_long']));
  });

  test('matches jack russell varieties including via alias', () => {
    const ids = searchBreeds('jack russell').map((b) => b.id);
    expect(ids).toEqual(expect.arrayContaining(['jack_russell_smooth', 'jack_russell_rough']));
    // jackapoo has "jack russell poodle" as an alias
    expect(ids).toContain('jackapoo');
  });

  test('matches fox terrier varieties', () => {
    const ids = searchBreeds('fox terrier').map((b) => b.id);
    expect(ids).toEqual(expect.arrayContaining(['fox_terrier_smooth', 'wire_fox_terrier']));
  });

  test('alias search: cavapoo finds the Cavoodle', () => {
    expect(searchBreeds('cavapoo')[0]?.id).toBe('cavoodle');
  });

  test('alias search: staffy finds Staffordshire breeds', () => {
    const ids = searchBreeds('staffy').map((b) => b.id);
    expect(ids).toEqual(expect.arrayContaining(['staffy', 'american_staffy', 'staffy_cross']));
  });

  test('is case insensitive', () => {
    expect(searchBreeds('CAVOODLE')[0]?.id).toBe('cavoodle');
  });

  test('empty query returns the full list', () => {
    expect(searchBreeds('').length).toBe(BREEDS.length);
  });
});

describe('coat routing', () => {
  test('coat_varies breeds always route to the quiz', () => {
    for (const b of BREEDS.filter((x) => x.coat_varies)) {
      const step = coatStepForBreed(b);
      expect(step.kind).toBe('quiz');
      if (step.kind === 'quiz') expect(step.suggested).toBe(b.coat_type);
    }
  });

  test('stable breeds route to confirm, with quiz override when a card exists', () => {
    const cavoodle = getBreed('cavoodle')!;
    expect(coatStepForBreed(cavoodle)).toEqual({
      kind: 'confirm',
      coat: 'curly_wavy',
      canOverride: true,
    });
  });

  test('wire breeds confirm without a quiz override (no wire quiz card)', () => {
    const schnauzer = getBreed('mini_schnauzer')!;
    expect(coatStepForBreed(schnauzer)).toEqual({
      kind: 'confirm',
      coat: 'wire',
      canOverride: false,
    });
  });
});

describe('coat type registry', () => {
  test('six coat types, five quiz cards, wire has no products yet', () => {
    expect(COAT_ORDER).toHaveLength(6);
    expect(quizCoats().map((m) => m.key)).toEqual([
      'curly_wavy',
      'double',
      'long_silky',
      'short_smooth',
      'feathered',
    ]);
    expect(COAT_META.wire.productsAvailable).toBe(false);
    expect(supportedCoats().map((m) => m.key)).not.toContain('wire');
  });

  test('every coat has a shopify tag in the agreed format', () => {
    for (const c of COAT_ORDER) {
      expect(COAT_META[c].shopifyTag).toBe(`coat:${c}`);
    }
  });

  test('user facing coat labels contain no dashes', () => {
    for (const c of COAT_ORDER) {
      const m = COAT_META[c];
      for (const s of [m.label, m.shortLabel, m.exampleBreeds, m.blurb, m.kitName]) {
        expect(s).not.toMatch(/[-–—]/);
      }
      for (const t of m.weeklyPlan) {
        expect(t.title).not.toMatch(/[-–—]/);
        expect(t.cadence).not.toMatch(/[-–—]/);
      }
    }
  });
});
