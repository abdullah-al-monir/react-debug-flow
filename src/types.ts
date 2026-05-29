export interface ChangedProp {
  key: string;
  prev: unknown;
  next: unknown;
}

export interface RenderInfo {
  componentName: string;
  renderCount: number;
  changedProps: ChangedProp[];
  reason: string;
  timestamp: number;
}

export type OutputMode = "overlay" | "console" | "both";

export interface DebugFlowOptions {
  output?: OutputMode;
  trackState?: boolean;
  maxHistory?: number;
  onRender?: (info: RenderInfo) => void;
  highlight?: boolean;
  collapsed?: boolean;
}

export interface DebugFlowConfig extends DebugFlowOptions {
  enabled?: boolean;
}