# Dogify

Mobile app for Dogify, an Australian dog grooming products brand. Expo, React Native, TypeScript. Shopify is the commerce backend (Storefront API); Supabase holds app data (accounts, dog profiles, quiz results, coat care plans).

See `CLAUDE.md` for the brand system, copy rules, and the coat first data model. `breeds.json` is the single source of truth for breeds and coat mapping.

## Run it

```bash
npm install
npm start          # Expo dev server; scan the QR code with Expo Go
npm run web        # or run in a browser
```

Without a `.env` the app runs fully offline: mock product catalogue, accounts off, everything stored on the device. Copy `.env.example` to `.env` and fill in the Shopify Storefront token and Supabase keys to go live (see `shopify-setup.md`).

## Checks

```bash
npm run typecheck  # tsc --noEmit
npm test           # data layer tests: breed search, quiz routing, coat registry
```

## Structure

- `src/app/` — expo-router routes: `onboarding/` flow, `(tabs)/` for My Dogs, Shop, Orders
- `src/data/` — breeds loader and search, coat type registry (the six coat types with quiz and product availability flags), quiz routing rules
- `src/lib/` — Shopify Storefront client with mock fallback, null safe Supabase client
- `src/store/` — zustand stores: onboarding draft, dogs (persisted)
- `supabase/migrations/` — schema, not applied automatically
