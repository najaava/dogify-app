import type { CoatType } from '../data/coatTypes';
import { COAT_META } from '../data/coatTypes';
import { MOCK_PRODUCTS } from './mockCatalogue';

export type Product = {
  id: string;
  handle: string;
  title: string;
  /** Short descriptor shown under the title, e.g. "$89 · brush, comb, spray". */
  subtitle?: string;
  description: string;
  price: number;
  currency: string;
  imageUrl?: string;
  tags: string[];
  /** True when this product is a full coat kit. */
  isKit: boolean;
};

const DOMAIN = process.env.EXPO_PUBLIC_SHOPIFY_DOMAIN;
const TOKEN = process.env.EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN;
const API_VERSION = '2025-07';

/** True when real Shopify credentials are configured. */
export function shopifyConfigured(): boolean {
  return Boolean(DOMAIN && TOKEN);
}

type StorefrontProductNode = {
  id: string;
  handle: string;
  title: string;
  description: string;
  tags: string[];
  featuredImage: { url: string } | null;
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } };
};

const PRODUCTS_QUERY = `
  query ProductsByTag($query: String!, $first: Int!) {
    products(first: $first, query: $query) {
      nodes {
        id
        handle
        title
        description
        tags
        featuredImage { url }
        priceRange { minVariantPrice { amount currencyCode } }
      }
    }
  }
`;

async function storefront<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch(`https://${DOMAIN}/api/${API_VERSION}/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': TOKEN as string,
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`Shopify Storefront API error ${res.status}`);
  const json = (await res.json()) as { data?: T; errors?: unknown };
  if (!json.data) throw new Error(`Shopify Storefront API returned errors: ${JSON.stringify(json.errors)}`);
  return json.data;
}

function toProduct(n: StorefrontProductNode): Product {
  return {
    id: n.id,
    handle: n.handle,
    title: n.title,
    description: n.description,
    price: parseFloat(n.priceRange.minVariantPrice.amount),
    currency: n.priceRange.minVariantPrice.currencyCode,
    imageUrl: n.featuredImage?.url,
    tags: n.tags,
    isKit: n.tags.includes('kit'),
  };
}

/**
 * Products for a coat type, via the coat tag (e.g. coat:curly_wavy).
 * Falls back to the mock catalogue when Shopify env is not configured,
 * so the app is fully demoable before credentials exist.
 */
export async function productsByCoat(coat: CoatType, first = 10): Promise<Product[]> {
  const tag = COAT_META[coat].shopifyTag;
  if (!shopifyConfigured()) {
    return MOCK_PRODUCTS.filter((p) => p.tags.includes(tag)).slice(0, first);
  }
  const data = await storefront<{ products: { nodes: StorefrontProductNode[] } }>(PRODUCTS_QUERY, {
    query: `tag:"${tag}"`,
    first,
  });
  return data.products.nodes.map(toProduct);
}

/** The recommended kit for a coat, if one is tagged kit + coat tag. */
export async function kitForCoat(coat: CoatType): Promise<Product | undefined> {
  const products = await productsByCoat(coat, 20);
  return products.find((p) => p.isKit) ?? products[0];
}
