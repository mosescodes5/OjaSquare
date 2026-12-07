import { describe, it, expect } from "vitest";
import { normaliseNgPhone, isValidOtp } from "./validation";
describe("normaliseNgPhone", () => {
  it("accepts local format", () => expect(normaliseNgPhone("08031234567")).toBe("+2348031234567"));
  it("accepts +234", () => expect(normaliseNgPhone("+234 803 123 4567")).toBe("+2348031234567"));
  it("rejects bad numbers", () => expect(normaliseNgPhone("12345")).toBeNull());
  it("validates otp", () => { expect(isValidOtp("123456")).toBe(true); expect(isValidOtp("12a456")).toBe(false); });
});
