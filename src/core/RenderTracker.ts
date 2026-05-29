import { useRef } from "react";
import type { RenderInfo } from "../types";

/**
 * Tracks how many times a component has rendered
 * and maintains a rolling history of RenderInfo objects.
 */
export function useRenderTracker(
  componentName: string,
  maxHistory = 10
): { renderCount: number; history: RenderInfo[]; addEntry: (info: RenderInfo) => void } {
  const renderCountRef = useRef(0);
  const historyRef = useRef<RenderInfo[]>([]);

  renderCountRef.current += 1;

  function addEntry(info: RenderInfo) {
    historyRef.current = [info, ...historyRef.current].slice(0, maxHistory);
  }

  return {
    renderCount: renderCountRef.current,
    history: historyRef.current,
    addEntry,
  };
}