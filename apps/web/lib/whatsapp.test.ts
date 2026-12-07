import { describe, it, expect } from "vitest";
import { waLink } from "./whatsapp";
describe("waLink", () => {
  it("strips symbols and encodes the message", () =>
    expect(waLink("+234 803 123 4567", "Hi there")).toBe("https://wa.me/2348031234567?text=Hi%20there"));
});
