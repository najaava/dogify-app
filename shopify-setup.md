# Shopify setup for the Dogify app

What to change in the Dog Love store admin so the app can filter products by coat type. Nothing here has been changed by the app build; these are the manual steps for you.

## How the app reads the store

- The app queries the **Storefront API** for products by tag, one tag per coat type:
  - `coat:curly_wavy`
  - `coat:double`
  - `coat:long_silky`
  - `coat:short_smooth`
  - `coat:feathered`
  - `coat:wire` (reserved; the app hides wire product surfaces until the range exists)
- A product tagged `kit` **and** a coat tag is treated as that coat's recommended kit.
- A product may carry several coat tags if it suits several coats.
- Until `EXPO_PUBLIC_SHOPIFY_DOMAIN` and `EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN` are set in `.env`, the app uses a built in mock catalogue with the same tag structure.

## Step 1 — create a Storefront API token

1. Shopify admin → Settings → Apps and sales channels → Develop apps → Create an app (name it "Dogify mobile").
2. Configure Storefront API scopes: enable `unauthenticated_read_product_listings`, `unauthenticated_read_product_tags`, `unauthenticated_write_checkouts` (for the next milestone), `unauthenticated_read_checkouts`.
3. Install the app, copy the **Storefront API access token**, and send it to me or put it in `.env` (see `.env.example`).

## Step 2 — tag the existing grooming products

These products already exist in the store. In admin, open each and add the listed tags (keep the tags they already have).

| Product | Add tags | Why |
|---|---|---|
| Goodles – Detangling Shampoo | `coat:curly_wavy`, `coat:long_silky`, `coat:feathered` | Detangling suits coats that knot: curls, silk, feathering |
| Andis – Cool Care Plus | `coat:curly_wavy`, `coat:double`, `coat:long_silky`, `coat:feathered` | Blade care for home clipping coats that get clipped |
| Andis – eMERGE Lite Clipper | `coat:curly_wavy` | Home clipping is mainly an oodle owner behaviour |
| Andis – UltraEdge AGC – Super 2-Speed Clipper – Burgundy | `coat:curly_wavy` | As above |
| Andis – UltraEDGE Blade – Size 10 | `coat:curly_wavy` | Severe matting blade; matting risk is highest for curly coats |
| Andis – UltraEDGE Blade – Size 7FC | `coat:curly_wavy` | Matted coat reset blade |
| Andis – UltraEDGE Blade – Size 5FC | `coat:curly_wavy` | Everyday trim blade |
| Andis – UltraEDGE Blade – Size 4FC | `coat:curly_wavy` | Fuller trim blade |
| Andis – Cord/Cordless Nail Grinder | `coat:curly_wavy`, `coat:double`, `coat:long_silky`, `coat:short_smooth`, `coat:feathered` | Nails are coat agnostic; tag all live coats so it appears everywhere |
| Fido's – Closasole | (your call) | Medicated shampoo; tag with the coats you would recommend it for, or leave untagged to keep it out of coat rails |

Suggestion, not required: also tag these with `tool` (hardware) or `refill` (consumables) — the app does not require it yet, but it will help when subscriptions arrive (refills are the subscribable products).

## Step 3 — gaps to fill (products that do not exist yet)

The app's design leans on coat kits and basic brushes, and the store currently has no brushes, combs, conditioners or kits. To make the real store match the app experience, create (whenever you are ready):

1. **Five kits**, one per live coat, each tagged `kit` plus its coat tag:
   - The Oodle Kit — `kit`, `coat:curly_wavy`
   - The Double Coat Kit — `kit`, `coat:double`
   - The Silky Coat Kit — `kit`, `coat:long_silky`
   - The Smooth Coat Kit — `kit`, `coat:short_smooth`
   - The Feathered Coat Kit — `kit`, `coat:feathered`
2. **Basic tools** (slicker brush, wide tooth comb, undercoat rake, pin brush, rubber curry brush), each tagged `tool` plus the coat tags they suit.
3. **Consumables** (conditioner, detangle spray, deshedding shampoo), tagged `refill` plus coat tags.

The mock catalogue in `src/lib/mockCatalogue.ts` is a ready made shopping list for this — it is exactly the assortment the design assumes, with tags already worked out.

## Later — switching on wire

When the wire range is ready: tag its products `coat:wire` (kit gets `kit` too), then in the app flip `productsAvailable: true` on the `wire` entry in `src/data/coatTypes.ts` and fill in its `weeklyPlan`. Nothing else changes.
