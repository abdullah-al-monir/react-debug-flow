import { useRef } from "react";
import type { ChangedProp } from "../types";

/**
 * Compares previous and current props on every render.
 * Uses Object.is for accurate reference equality (same as React internally).
 */
export function usePropDiff(
  props: Record<string, unknown>
): ChangedProp[] {
  const prevPropsRef = useRef<Record<string, unknown>>({});
  const changed: ChangedProp[] = [];

  const allKeys = new Set([
    ...Object.keys(props),
    ...Object.keys(prevPropsRef.current),
  ]);

  for (const key of allKeys) {
    const prev = prevPropsRef.current[key];
    const next = props[key];
    if (!Object.is(prev, next)) {
      changed.push({ key, prev, next });
    }
  }

  prevPropsRef.current = { ...props };
  return changed;
}

/**
 * Formats a value into a short, readable string for display.
 */
export function formatValue(val: unknown): string {
  if (val === undefined) return "undefined";
  if (val === null) return "null";
  if (typeof val === "function") return "fn()";
  if (typeof val === "boolean") return String(val);
  if (typeof val === "number") return String(val);
  if (typeof val === "string") {
    const truncated = val.length > 20 ? `${val.slice(0, 20)}…` : val;
    return `"${truncated}"`;
  }
  if (Array.isArray(val)) return `Array(${val.length})`;
  if (typeof val === "object") {
    const keys = Object.keys(val as object);
    return `{${keys.slice(0, 2).join(", ")}${keys.length > 2 ? ", …" : ""}}`;
  }
  return String(val);
}