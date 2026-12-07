import { describe, it, expect } from "vitest";
import { comparable } from "./compare";
import { products } from "./demo-data";
describe("comparable", () => {
  it("lists same product and unit, cheapest first", () => {
    const r = comparable(products, products[0]);
    expect(r.map((p) => p.vendor)).toEqual(["Iya Kemi Foodstuff", "Mama Bisi Fresh"]);
  });
  it("ignores different units", () => {
    const t = { ...products[0], id: "x", unit: "kg" };
    expect(comparable([...products, t], t)).toHaveLength(1);
  });
});
