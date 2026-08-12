import { describe, expect, it } from "vitest";
import { isEscapeKey, isOutsideTarget } from "@/lib/mobile/dismissibleMenu";

describe("isEscapeKey", () => {
  it("matches the Escape key", () => {
    expect(isEscapeKey("Escape")).toBe(true);
  });

  it("rejects other keys", () => {
    expect(isEscapeKey("Enter")).toBe(false);
    expect(isEscapeKey("")).toBe(false);
  });
});

describe("isOutsideTarget", () => {
  const insideNode = {} as unknown as Node;
  const outsideNode = {} as unknown as Node;
  const container = { contains: (node: Node) => node === insideNode };

  it("returns false for a tap inside the container", () => {
    expect(isOutsideTarget(container, insideNode)).toBe(false);
  });

  it("returns true for a tap outside the container", () => {
    expect(isOutsideTarget(container, outsideNode)).toBe(true);
  });

  it("treats a missing container or target as outside", () => {
    expect(isOutsideTarget(null, insideNode)).toBe(true);
    expect(isOutsideTarget(container, null)).toBe(true);
  });
});
