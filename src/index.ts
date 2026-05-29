// Main hook — most developers will only need this
export { useDebugFlow } from "./hooks/useDebugFlow";

// HOC — for class components or wrapping without editing source
export { withDebugFlow } from "./hoc/withDebugFlow";

// Provider — set global config at app root (optional)
export { DebugFlowProvider } from "./context/DebugFlowProvider";

// Types — useful for consumers building custom onRender callbacks
export type {
  RenderInfo,
  ChangedProp,
  DebugFlowOptions,
  DebugFlowConfig,
  OutputMode,
} from "./types";