import React, { useEffect, useRef } from "react";
import { usePropDiff } from "../core/PropDiffer";
import { useRenderTracker } from "../core/RenderTracker";
import { generateReason } from "../core/ReasonGenerator";
import { logRenderInfo } from "../output/ConsoleLogger";
import { FloatingOverlay } from "../output/FloatingOverlay";
import { useDebugFlowConfig } from "../context/DebugFlowProvider";
import type { DebugFlowOptions, RenderInfo } from "../types";

/**
 * Drop this hook into any component to see exactly why it re-rendered.
 *
 * @param componentName - Name shown in the overlay and console (use the component's display name)
 * @param props         - Pass the component's props object so changes can be tracked
 * @param options       - Override global config for this specific component
 *
 * @example
 * function MyComponent({ userId, filters }) {
 *   useDebugFlow('MyComponent', { userId, filters });
 *   return <div>...</div>;
 * }
 *
 * @returns A React element (the floating overlay) to render, or null in production / console mode
 */
export function useDebugFlow(
  componentName: string,
  props: Record<string, unknown> = {},
  options: DebugFlowOptions = {}
): React.ReactElement | null {
  // Hard no-op in production — bundlers will tree-shake this entire function
  if (process.env.NODE_ENV === "production") {
    return null;
  }

  // Merge options with global config from provider (or defaults)
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const globalConfig = useDebugFlowConfig();
  const config = { ...globalConfig, ...options };

  if (config.enabled === false) return null;

  // Core engine
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const changedProps = usePropDiff(props);
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { renderCount, addEntry } = useRenderTracker(
    componentName,
    config.maxHistory
  );

  const reason = generateReason(changedProps, renderCount);

  const info: RenderInfo = {
    componentName,
    renderCount,
    changedProps,
    reason,
    timestamp: Date.now(),
  };

  addEntry(info);

  // Fire onRender callback if provided
  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    config.onRender?.(info);
  });

  // Output: console
  if (config.output === "console" || config.output === "both") {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useEffect(() => {
      logRenderInfo(info);
    });
  }

  // Output: overlay
  if (config.output === "overlay" || config.output === "both") {
    return React.createElement(FloatingOverlay, {
      info,
      highlight: config.highlight,
      collapsed: config.collapsed,
    });
  }

  return null;
}