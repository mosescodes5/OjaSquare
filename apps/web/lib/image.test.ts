import { describe, it, expect } from "vitest";
import { fitWithin } from "./image";
describe("fitWithin", () => {
  it("scales large images down", () => expect(fitWithin(4000, 2000)).toEqual({ width: 1280, height: 640 }));
  it("never scales up", () => expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 }));
});
