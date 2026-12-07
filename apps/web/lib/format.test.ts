import { describe, it, expect } from "vitest";
import { naira } from "./format";
describe("naira", () => {
  it("formats kobo", () => expect(naira(2500000)).toBe("₦25,000"));
});
