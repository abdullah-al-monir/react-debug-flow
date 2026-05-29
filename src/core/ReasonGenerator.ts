import type { ChangedProp } from "../types";
import { formatValue } from "./PropDiffer";

/**
 * Converts a list of changed props into a single plain-English sentence
 * that developers can actually read and understand.
 *
 * Examples:
 *   "Initial render"
 *   "Parent re-rendered (no prop changes)"
 *   "`userId` changed (1 → 2)"
 *   "`filters` changed (Array(0) → Array(2)), `page` changed (1 → 3)"
 */
export function generateReason(
  changedProps: ChangedProp[],
  renderCount: number
): string {
  if (renderCount === 1) {
    return "Initial render";
  }

  if (changedProps.length === 0) {
    return "Parent re-rendered (no prop changes detected — check for unstable context or internal state)";
  }

  const parts = changedProps.map(({ key, prev, next }) => {
    const prevStr = formatValue(prev);
    const nextStr = formatValue(next);

    // Special case: new prop added
    if (prev === undefined && next !== undefined) {
      return `\`${key}\` was added (${nextStr})`;
    }

    // Special case: prop removed
    if (prev !== undefined && next === undefined) {
      return `\`${key}\` was removed (was ${prevStr})`;
    }

    // Function prop changed — common gotcha for beginners
    if (typeof next === "function") {
      return `\`${key}\` is a new function reference (define it with useCallback to prevent this)`;
    }

    // Object/array reference changed — another common gotcha
    if (typeof next === "object" && next !== null) {
      return `\`${key}\` is a new ${Array.isArray(next) ? "array" : "object"} reference (${prevStr} → ${nextStr})`;
    }

    return `\`${key}\` changed (${prevStr} → ${nextStr})`;
  });

  return parts.join(", ");
}