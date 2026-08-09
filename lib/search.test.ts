import { describe, expect, it } from "vitest";

import {
  escapeRegex,
  exactCaseInsensitiveRegex,
  normalizeTagName,
  normalizedTagNames,
} from "./search";

describe("search helpers", () => {
  it("escapes regular-expression metacharacters", () => {
    expect(escapeRegex("next.js (15)+")).toBe("next\\.js \\(15\\)\\+");
  });

  it("matches an exact tag without treating input as a pattern", () => {
    const pattern = exactCaseInsensitiveRegex("next.js");

    expect(pattern.test("Next.js")).toBe(true);
    expect(pattern.test("nextXjs")).toBe(false);
    expect(pattern.test("learn-next.js")).toBe(false);
  });

  it("preserves an unchanged tag when submitted casing differs", () => {
    const submitted = normalizedTagNames(["Next.js", "TypeScript"]);

    expect(submitted.has(normalizeTagName("next.js"))).toBe(true);
    expect(submitted.has(normalizeTagName("TYPESCRIPT"))).toBe(true);
    expect(submitted.has(normalizeTagName("Django"))).toBe(false);
  });
});
