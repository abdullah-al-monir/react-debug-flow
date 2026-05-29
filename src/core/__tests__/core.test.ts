import { describe, it, expect } from "vitest";
import { formatValue } from "../PropDiffer";
import { generateReason } from "../ReasonGenerator";
import type { ChangedProp } from "../../types";

// ─── formatValue ────────────────────────────────────────────────────────────

describe("formatValue", () => {
  it("formats primitives", () => {
    expect(formatValue(null)).toBe("null");
    expect(formatValue(undefined)).toBe("undefined");
    expect(formatValue(true)).toBe("true");
    expect(formatValue(42)).toBe("42");
  });

  it("truncates long strings", () => {
    const long = "a".repeat(30);
    expect(formatValue(long)).toContain("…");
    expect(formatValue("short")).toBe('"short"');
  });

  it("shows array length", () => {
    expect(formatValue([1, 2, 3])).toBe("Array(3)");
    expect(formatValue([])).toBe("Array(0)");
  });

  it("shows object keys preview", () => {
    expect(formatValue({ a: 1, b: 2, c: 3 })).toBe("{a, b, …}");
    expect(formatValue({ a: 1 })).toBe("{a}");
  });

  it("marks functions", () => {
    expect(formatValue(() => {})).toBe("fn()");
  });
});

// ─── generateReason ─────────────────────────────────────────────────────────

describe("generateReason", () => {
  it("returns 'Initial render' on first render", () => {
    expect(generateReason([], 1)).toBe("Initial render");
  });

  it("returns parent re-render message when no props changed", () => {
    const result = generateReason([], 2);
    expect(result).toContain("Parent re-rendered");
  });

  it("describes a simple value change", () => {
    const changed: ChangedProp[] = [{ key: "userId", prev: 1, next: 2 }];
    const result = generateReason(changed, 2);
    expect(result).toContain("userId");
    expect(result).toContain("1");
    expect(result).toContain("2");
  });

  it("flags function props with useCallback hint", () => {
    const changed: ChangedProp[] = [
      { key: "onClick", prev: () => {}, next: () => {} },
    ];
    const result = generateReason(changed, 2);
    expect(result).toContain("useCallback");
  });

  it("describes an added prop", () => {
    const changed: ChangedProp[] = [
      { key: "newProp", prev: undefined, next: "hello" },
    ];
    const result = generateReason(changed, 2);
    expect(result).toContain("was added");
  });

  it("describes a removed prop", () => {
    const changed: ChangedProp[] = [
      { key: "oldProp", prev: "bye", next: undefined },
    ];
    const result = generateReason(changed, 2);
    expect(result).toContain("was removed");
  });

  it("describes multiple changed props", () => {
    const changed: ChangedProp[] = [
      { key: "page", prev: 1, next: 2 },
      { key: "search", prev: "", next: "react" },
    ];
    const result = generateReason(changed, 3);
    expect(result).toContain("page");
    expect(result).toContain("search");
  });
});