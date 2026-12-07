import type { Product } from "./demo-data";
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
/** Same product name AND same unit across sellers, cheapest first. Different units are never compared. */
export function comparable(all: Product[], target: Product): Product[] {
  return all
    .filter((p) => norm(p.name) === norm(target.name) && p.unit === target.unit)
    .sort((a, b) => a.priceKobo - b.priceKobo);
}
