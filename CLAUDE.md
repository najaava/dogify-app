# Dogify Mobile App

Expo (React Native, TypeScript) app for Dogify, an Australian dog grooming products brand from the folks behind Dog Love, a cage free grooming salon in Adelaide. Shopify Storefront API is the commerce backend; Supabase holds app data (accounts, dog profiles, quiz results, weekly coat care plans).

## Brand system

Follow the design handoff exactly. Do not invent new visual styles.

- **Teal `#1A6B6C`** — the primary brand color. All primary CTAs are teal. Teal headers/heroes with cream text.
- **Pink `#D47A9A`** — accent only, never a primary CTA. Used for badges ("Alfie's match", "Save 15%"), the subscribe banner, and "due today" emphasis.
- **Pink tint `#F2B9CD`** — used for the DOGIFY wordmark and links on teal surfaces.
- **Ink `#131318`** — text. Secondary text is ink at reduced opacity (.55 to .65 for body, .45 for hints).
- **Cream `#F7F4F2`** — app background, and text on teal surfaces.
- **Headings**: Playfair Display 800. **Body/UI**: DM Sans (400/500/700).
- **Radius**: 4px on cards, panels, and images. **Buttons are pills** (fully rounded, 52px tall for primary).
- Card borders: `rgba(19,19,24,.06)` on white cards; selected states use a 2px teal border with a teal check bubble.

## Copy rules

- **No hyphens, em dashes, or en dashes in any user facing copy.** Write "curly and wavy" not "curly-wavy", "cage free" not "cage-free", "3 times a week" not "3x/week". Rewrite sentences to avoid dashes entirely. (Code identifiers like `curly_wavy` are fine.)
- **Warm, encouraging tone that never implies the owner is doing anything wrong.** "Not sure? Pick the closest. No wrong answers here." "No guilt, promise." Never scold, never create urgency through fear.
- Australian English and Australian breed vernacular (Staffy, Kelpie, Cavoodle, Oodles).

## Coat-first data model

- `breeds.json` at the repo root is the **single source of truth** for breeds and coat mapping. Never add, remove, or rename breeds or change `coat_type` values. If something looks wrong, ask the user; do not edit the data.
- **Six coat types**: `curly_wavy`, `double`, `long_silky`, `short_smooth`, `feathered`, `wire`.
- The coat quiz has **five cards** (no wire card). Wire breeds are fully selectable in the breed picker but route to a "coat support coming soon" state instead of product recommendations. This is driven by per coat type config flags (`quizCard`, `productsAvailable` in `src/data/coatTypes.ts`), so enabling wire products later is a config flip plus Shopify tagging, never a structural change.
- **`coat_varies: true`** breeds (common in poodle crosses) must always go through the visual coat quiz to confirm their coat. Never assume coat from breed alone for these.
- **`coat_varies: false`** breeds skip the quiz card step and get a confirmation screen (with a quiet owner override into the quiz).
- Multi coat breeds (Dachshund, Chihuahua, Jack Russell, Fox Terrier) are separate entries per coat variety; breed search matches all of them on the shared name via substring match over `display` + `aliases`.
- Dogs store `coat_source`: `breed_default` | `quiz` | `owner_override`, so we always know how a coat was determined.
- Products are tagged in Shopify by coat type (`coat:curly_wavy` etc.); **every product surface filters by the active dog's coat type**.

## Architecture notes

- Commerce: Shopify Storefront API (products, collections, cart, checkout via Shopify hosted checkout). Client in `src/lib/shopify.ts`, env driven (`EXPO_PUBLIC_SHOPIFY_DOMAIN`, `EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN`) with a clearly labelled mock catalogue fallback when env is missing.
- App data: Supabase (`src/lib/supabase.ts`, env driven, null safe when unconfigured). Schema migrations live in `supabase/migrations/` and are not applied automatically.
- State: zustand stores in `src/store/` (onboarding draft, dogs/active dog), persisted with AsyncStorage.
- Navigation: expo-router. Onboarding stack in `app/onboarding/`, tabs in `app/(tabs)/`.
