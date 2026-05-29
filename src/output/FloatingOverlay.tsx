import React, { useState, useEffect, useRef } from "react";
import type { RenderInfo } from "../types";

interface FloatingOverlayProps {
  info: RenderInfo;
  highlight?: boolean;
  collapsed?: boolean;
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 9999,
    fontFamily: "monospace",
    fontSize: "11px",
    lineHeight: "1.5",
    pointerEvents: "none",
    userSelect: "none",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    background: "rgba(20, 18, 40, 0.88)",
    color: "#e0ddff",
    padding: "3px 8px",
    borderRadius: "4px",
    whiteSpace: "nowrap",
    pointerEvents: "auto",
    cursor: "pointer",
    border: "1px solid rgba(127,119,221,0.4)",
    backdropFilter: "blur(4px)",
  },
  dot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "#7F77DD",
    flexShrink: 0,
  },
  expanded: {
    background: "rgba(20, 18, 40, 0.93)",
    color: "#e0ddff",
    padding: "8px 10px",
    borderRadius: "4px",
    border: "1px solid rgba(127,119,221,0.4)",
    maxWidth: "300px",
    pointerEvents: "auto",
    backdropFilter: "blur(4px)",
  },
  row: {
    display: "flex",
    gap: "6px",
    marginBottom: "3px",
  },
  label: {
    color: "#888780",
    flexShrink: 0,
    width: "52px",
  },
  value: {
    color: "#e0ddff",
    wordBreak: "break-all",
  },
  propKey: {
    color: "#9FE1CB",
  },
  warn: {
    color: "#FAC775",
    marginTop: "5px",
    fontSize: "10px",
  },
  highlight: {
    position: "absolute",
    inset: 0,
    border: "2px solid rgba(127,119,221,0.7)",
    borderRadius: "2px",
    pointerEvents: "none",
    animation: "debugFlowPulse 0.4s ease-out forwards",
  },
};

// Inject keyframe once
if (typeof document !== "undefined") {
  const id = "__debug_flow_styles";
  if (!document.getElementById(id)) {
    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      @keyframes debugFlowPulse {
        0%   { opacity: 1; }
        100% { opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
}

export function FloatingOverlay({
  info,
  highlight = true,
  collapsed = false,
}: FloatingOverlayProps) {
  const [isOpen, setIsOpen] = useState(!collapsed);
  const [showHighlight, setShowHighlight] = useState(false);
  const prevCountRef = useRef(0);

  // Flash highlight on every re-render (not first render)
  useEffect(() => {
    if (highlight && info.renderCount > 1 && info.renderCount !== prevCountRef.current) {
      setShowHighlight(true);
      const t = setTimeout(() => setShowHighlight(false), 450);
      prevCountRef.current = info.renderCount;
      return () => clearTimeout(t);
    }
  }, [info.renderCount, highlight]);

  const hasFunctionWarn = info.changedProps.some(
    (p) => typeof p.next === "function"
  );

  return (
    <span style={styles.wrapper}>
      {showHighlight && <span style={styles.highlight} />}

      {isOpen ? (
        <span style={styles.expanded} onClick={() => setIsOpen(false)}>
          <div style={styles.row}>
            <span style={styles.label}>component</span>
            <span style={{ ...styles.value, color: "#7F77DD", fontWeight: 500 }}>
              &lt;{info.componentName}&gt;
            </span>
          </div>
          <div style={styles.row}>
            <span style={styles.label}>renders</span>
            <span style={styles.value}>#{info.renderCount}</span>
          </div>
          <div style={styles.row}>
            <span style={styles.label}>reason</span>
            <span style={styles.value}>{info.reason}</span>
          </div>
          {info.changedProps.length > 0 && (
            <div style={{ marginTop: "5px" }}>
              {info.changedProps.map(({ key }) => (
                <div key={key} style={styles.row}>
                  <span style={styles.label}>changed</span>
                  <span style={{ ...styles.value, ...styles.propKey }}>`{key}`</span>
                </div>
              ))}
            </div>
          )}
          {hasFunctionWarn && (
            <div style={styles.warn}>
              ⚠ Function prop — consider useCallback()
            </div>
          )}
          <div style={{ ...styles.warn, color: "#888780", marginTop: "6px" }}>
            click to collapse
          </div>
        </span>
      ) : (
        <span style={styles.badge} onClick={() => setIsOpen(true)}>
          <span style={styles.dot} />
          &lt;{info.componentName}&gt; #{info.renderCount}
        </span>
      )}
    </span>
  );
}