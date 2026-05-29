import type { RenderInfo } from "../types";

const COLORS = {
  badge: "#7F77DD",       // purple
  label: "#1D9E75",       // teal
  warn: "#BA7517",        // amber
  subtle: "#888780",      // gray
};

/**
 * Logs render info to the browser console with color-coded groups.
 * Groups are collapsed after the first render to keep the console clean.
 */
export function logRenderInfo(info: RenderInfo): void {
  const { componentName, renderCount, reason, changedProps, timestamp } = info;

  const isFirst = renderCount === 1;
  const hasWarning = changedProps.some((p) => typeof p.next === "function");
  const time = new Date(timestamp).toLocaleTimeString();

  const groupLabel = `%c react-debug-flow %c <${componentName}> %c render #${renderCount} — ${time}`;

  const groupMethod = isFirst || renderCount <= 3
    ? console.group
    : console.groupCollapsed;

  groupMethod(
    groupLabel,
    `background:${COLORS.badge};color:#fff;padding:1px 6px;border-radius:3px;font-weight:500`,
    `color:${COLORS.label};font-weight:500`,
    `color:${COLORS.subtle};font-weight:400`
  );

  console.log(
    `%c reason %c ${reason}`,
    `color:${COLORS.subtle};font-size:11px;min-width:60px`,
    `color:inherit`
  );

  if (changedProps.length > 0) {
    console.group("%c changed props", `color:${COLORS.subtle};font-size:11px`);
    changedProps.forEach(({ key, prev, next }) => {
      console.log(
        `%c ${key}`,
        `color:${COLORS.label};font-weight:500`,
        "\n  prev →",
        prev,
        "\n  next →",
        next
      );
    });
    console.groupEnd();
  }

  if (hasWarning) {
    console.warn(
      `%c tip %c A prop is a new function reference every render. Wrap it in useCallback() to stop unnecessary re-renders.`,
      `background:${COLORS.warn};color:#fff;padding:1px 6px;border-radius:3px`,
      `color:${COLORS.warn}`
    );
  }

  console.groupEnd();
}