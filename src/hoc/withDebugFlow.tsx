import React from "react";
import { useDebugFlow } from "../hooks/useDebugFlow";
import type { DebugFlowOptions } from "../types";

/**
 * Higher-order component version of useDebugFlow.
 * Use when you can't edit the component source (third-party, class components, etc.)
 *
 * @example
 * const DebuggedList = withDebugFlow(MyList, 'MyList');
 * // Then use <DebuggedList /> exactly like <MyList />
 */
export function withDebugFlow<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentName?: string,
  options?: DebugFlowOptions
): React.FC<P> {
  const displayName =
    componentName ||
    WrappedComponent.displayName ||
    WrappedComponent.name ||
    "Component";

  const DebuggedComponent: React.FC<P> = (props) => {
    const overlay = useDebugFlow(
      displayName,
      props as Record<string, unknown>,
      options
    );

    return (
      <span style={{ position: "relative", display: "contents" }}>
        {overlay}
        <WrappedComponent {...props} />
      </span>
    );
  };

  DebuggedComponent.displayName = `withDebugFlow(${displayName})`;
  return DebuggedComponent;
}