import { describe, it, expect } from "vitest";
import { DEFAULT_PLANS, planFeatures } from "./plans";
describe("planFeatures", () => {
  it("states the product limit", () => expect(planFeatures(DEFAULT_PLANS[0])[0]).toBe("Up to 10 products"));
  it("handles unlimited", () => expect(planFeatures(DEFAULT_PLANS[2])[0]).toBe("Unlimited products"));
});
