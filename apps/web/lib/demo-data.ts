// DEMONSTRATION DATA ONLY. Replaced by Supabase queries when keys are configured.
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export type Product = {
  id: string; name: string; priceKobo: number; unit: string;
  vendor: string; market: string; stock: number; category: string; tone: string;
  shopId: string; marketId: string; description?: string; imageUrl?: string; whatsapp?: string;
};
export const categories = [
  "Foodstuff","Vegetables & Fruits","Grains & Rice","Meat & Poultry","Fish & Seafood",
  "Provisions","Household Items","Drinks & Beverages","Personal Care","Cooking Ingredients",
];
export const markets = [
  { id: slug("Mile 12 Market"), name: "Mile 12 Market", area: "Ketu, Lagos", vendors: 2, description: "" },
  { id: slug("Oyingbo Market"), name: "Oyingbo Market", area: "Yaba, Lagos", vendors: 1, description: "" },
  { id: slug("Ojuwoye Market"), name: "Ojuwoye Market", area: "Mushin, Lagos", vendors: 1, description: "" },
];
type Raw = Omit<Product, "shopId" | "marketId">;
const raw: Raw[] = [
  { id: "p1", name: "Fresh Tomatoes", priceKobo: 400000, unit: "basket", vendor: "Mama Bisi Fresh", market: "Mile 12 Market", stock: 12, category: "Vegetables & Fruits", tone: "#e4572e" },
  { id: "p2", name: "Rodo (Scotch Bonnet)", priceKobo: 250000, unit: "paint bucket", vendor: "Mama Bisi Fresh", market: "Mile 12 Market", stock: 8, category: "Vegetables & Fruits", tone: "#d62828" },
  { id: "p3", name: "Local Rice (Ofada)", priceKobo: 2500000, unit: "bag", vendor: "Alhaji Grains", market: "Ojuwoye Market", stock: 30, category: "Grains & Rice", tone: "#c9a66b" },
  { id: "p4", name: "Brown Beans", priceKobo: 800000, unit: "paint bucket", vendor: "Alhaji Grains", market: "Ojuwoye Market", stock: 0, category: "Grains & Rice", tone: "#8d5a3b" },
  { id: "p5", name: "White Garri", priceKobo: 180000, unit: "paint bucket", vendor: "Iya Kemi Foodstuff", market: "Oyingbo Market", stock: 40, category: "Foodstuff", tone: "#e9d8a6" },
  { id: "p6", name: "Red Onions", priceKobo: 320000, unit: "kg", vendor: "Mama Bisi Fresh", market: "Mile 12 Market", stock: 25, category: "Vegetables & Fruits", tone: "#9d4edd" },
  { id: "p7", name: "Fresh Tomatoes", priceKobo: 380000, unit: "basket", vendor: "Iya Kemi Foodstuff", market: "Oyingbo Market", stock: 6, category: "Vegetables & Fruits", tone: "#e4572e" },
  { id: "p8", name: "Local Rice (Ofada)", priceKobo: 2650000, unit: "bag", vendor: "Iya Kemi Foodstuff", market: "Oyingbo Market", stock: 10, category: "Grains & Rice", tone: "#c9a66b" },
];
export const products: Product[] = raw.map((p) => ({ ...p, shopId: slug(p.vendor), marketId: slug(p.market) }));
