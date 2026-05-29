import React, { createContext, useContext } from "react";
import type { DebugFlowConfig } from "../types";

const defaultConfig: DebugFlowConfig = {
  enabled: process.env.NODE_ENV !== "production",
  output: "overlay",
  maxHistory: 10,
  highlight: true,
  collapsed: false,
};

const DebugFlowContext = createContext<DebugFlowConfig>(defaultConfig);

interface DebugFlowProviderProps {
  config?: Partial<DebugFlowConfig>;
  children: React.ReactNode;
}

/**
 * Optional — wrap your app root with this to set global defaults.
 *
 * @example
 * <DebugFlowProvider config={{ output: 'console', maxHistory: 20 }}>
 *   <App />
 * </DebugFlowProvider>
 */
export function DebugFlowProvider({ config, children }: DebugFlowProviderProps) {
  const merged: DebugFlowConfig = { ...defaultConfig, ...config };
  return (
    <DebugFlowContext.Provider value={merged}>
      {children}
    </DebugFlowContext.Provider>
  );
}

export function useDebugFlowConfig(): DebugFlowConfig {
  return useContext(DebugFlowContext);
}