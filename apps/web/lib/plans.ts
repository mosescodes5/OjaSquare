export type Plan = { id: string; name: string; price_kobo: number; max_products: number | null; sort: number };
/** Fallback when Supabase is not configured. Must match the seed in the plans migration (placeholder pricing). */
export const DEFAULT_PLANS: Plan[] = [
  { id: "free", name: "Free", price_kobo: 0, max_products: 10, sort: 1 },
  { id: "pro", name: "Pro", price_kobo: 500000, max_products: 100, sort: 2 },
  { id: "business", name: "Business", price_kobo: 1500000, max_products: null, sort: 3 },
];
export const planFeatures = (p: Plan) => [
  p.max_products ? `Up to ${p.max_products} products` : "Unlimited products",
  "Your own shop page",
  "Customer chat and order management",
  "WhatsApp button for your customers",
];
