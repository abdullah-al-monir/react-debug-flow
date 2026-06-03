import React, { useState, useEffect, useRef } from "react";
import type { RenderInfo } from "../types";

interface FloatingOverlayProps {
  info: RenderInfo;
  highlight?: boolean;
  collapsed?: boolean;
}

// Inject styles + keyframes once into the document
function injectStyles() {
  if (typeof document === "undefined") return;
  const id = "__rdf_styles";
  if (document.getElementById(id)) return;
  const s = document.createElement("style");
  s.id = id;
  s.textContent = `
    @keyframes rdfPulse {
      0%   { opacity: 1; box-shadow: 0 0 0 0 rgba(127,119,221,0.5); }
      70%  { opacity: 0.6; box-shadow: 0 0 0 6px rgba(127,119,221,0); }
      100% { opacity: 0; box-shadow: 0 0 0 0 rgba(127,119,221,0); }
    }
    .__rdf_badge:hover { background: #211e3a !important; }
    .__rdf_close:hover { color: #a8a2f0 !important; }
    .__rdf_hint:hover  { color: #7F77DD !important; }
  `;
  document.head.appendChild(s);
}

// Dot color by render count
function dotColor(count: number): string {
  if (count === 1) return "#1D9E75";   // green — first render
  if (count <= 10) return "#EF9F27";   // amber — normal
  return "#E24B4A";                    // red — high render count
}

const S = {
  wrapper: {
    position: "absolute" as const,
    top: 0,
    left: 0,
    zIndex: 9999,
    userSelect: "none" as const,
    pointerEvents: "none" as const,
    fontFamily: "ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, monospace",
  },
  badge: (count: number): React.CSSProperties => ({
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    background: "#1a1730",
    color: "#c8c4f4",
    padding: "4px 10px",
    borderRadius: "6px",
    border: "1px solid rgba(127,119,221,0.5)",
    cursor: "pointer",
    whiteSpace: "nowrap" as const,
    fontSize: "11px",
    pointerEvents: "auto" as const,
    borderLeft: `3px solid ${dotColor(count)}`,
  }),
  dot: (count: number): React.CSSProperties => ({
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: dotColor(count),
    flexShrink: 0,
  }),
  countPill: {
    background: "rgba(127,119,221,0.18)",
    color: "#a8a2f0",
    padding: "1px 6px",
    borderRadius: "4px",
    fontSize: "10px",
  } as React.CSSProperties,
  panel: {
    background: "#1a1730",
    border: "1px solid rgba(127,119,221,0.35)",
    borderRadius: "8px",
    minWidth: "260px",
    maxWidth: "340px",
    overflow: "hidden" as const,
    pointerEvents: "auto" as const,
  } as React.CSSProperties,
  panelHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "7px 10px",
    borderBottom: "1px solid rgba(127,119,221,0.2)",
    background: "rgba(127,119,221,0.1)",
  } as React.CSSProperties,
  panelHeaderLeft: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
  } as React.CSSProperties,
  panelName: {
    color: "#a8a2f0",
    fontSize: "11px",
    fontWeight: 500,
  } as React.CSSProperties,
  panelCount: {
    background: "rgba(127,119,221,0.2)",
    color: "#c8c4f4",
    padding: "1px 6px",
    borderRadius: "4px",
    fontSize: "10px",
  } as React.CSSProperties,
  closeBtn: {
    color: "#555270",
    fontSize: "13px",
    cursor: "pointer",
    lineHeight: "1",
    padding: "0 2px",
    background: "none",
    border: "none",
    pointerEvents: "auto" as const,
  } as React.CSSProperties,
  body: {
    padding: "8px 10px",
    fontSize: "11px",
    lineHeight: "1.6",
  } as React.CSSProperties,
  row: {
    display: "flex",
    gap: "8px",
    marginBottom: "4px",
    alignItems: "flex-start",
  } as React.CSSProperties,
  key: {
    color: "#504d6e",
    flexShrink: 0,
    width: "54px",
    fontSize: "10px",
    paddingTop: "1px",
    textTransform: "uppercase" as const,
    letterSpacing: "0.04em",
  } as React.CSSProperties,
  val: {
    color: "#c8c4f4",
    wordBreak: "break-word" as const,
    flex: 1,
    fontSize: "11px",
  } as React.CSSProperties,
  valChanged: {
    color: "#7FD9B8",
    wordBreak: "break-word" as const,
    flex: 1,
    fontSize: "11px",
  } as React.CSSProperties,
  divider: {
    border: "none",
    borderTop: "1px solid rgba(127,119,221,0.12)",
    margin: "6px 0",
  } as React.CSSProperties,
  warn: {
    display: "flex",
    alignItems: "flex-start",
    gap: "6px",
    background: "rgba(186,117,23,0.12)",
    border: "1px solid rgba(186,117,23,0.3)",
    borderRadius: "4px",
    padding: "5px 8px",
    marginTop: "6px",
  } as React.CSSProperties,
  warnText: {
    color: "#FAC775",
    fontSize: "10px",
    lineHeight: "1.5",
  } as React.CSSProperties,
  footer: {
    padding: "5px 10px",
    borderTop: "1px solid rgba(127,119,221,0.12)",
    display: "flex",
    justifyContent: "flex-end",
  } as React.CSSProperties,
  hint: {
    fontSize: "10px",
    color: "#3d3a5c",
    cursor: "pointer",
    background: "none",
    border: "none",
    pointerEvents: "auto" as const,
  } as React.CSSProperties,
  highlightRing: {
    position: "absolute" as const,
    inset: 0,
    border: "2px solid rgba(127,119,221,0.8)",
    borderRadius: "3px",
    pointerEvents: "none" as const,
    animation: "rdfPulse 0.5s ease-out forwards",
  } as React.CSSProperties,
};

injectStyles();

export function FloatingOverlay({
  info,
  highlight = true,
  collapsed = false,
}: FloatingOverlayProps) {
  const [isOpen, setIsOpen] = useState(!collapsed);
  const [showRing, setShowRing] = useState(false);
  const prevCountRef = useRef(0);

  useEffect(() => {
    if (
      highlight &&
      info.renderCount > 1 &&
      info.renderCount !== prevCountRef.current
    ) {
      setShowRing(true);
      const t = setTimeout(() => setShowRing(false), 520);
      prevCountRef.current = info.renderCount;
      return () => clearTimeout(t);
    }
  }, [info.renderCount, highlight]);

  const hasFnWarn = info.changedProps.some((p) => typeof p.next === "function");
  const dot = S.dot(info.renderCount);

  return (
    <span style={S.wrapper}>
      {showRing && <span style={S.highlightRing} />}

      {isOpen ? (
        <span style={S.panel}>
          {/* Header */}
          <div style={S.panelHeader}>
            <div style={S.panelHeaderLeft}>
              <span style={dot} />
              <span style={S.panelName}>&lt;{info.componentName}&gt;</span>
              <span style={S.panelCount}>#{info.renderCount}</span>
            </div>
            <button
              style={S.closeBtn}
              className="__rdf_close"
              onClick={() => setIsOpen(false)}
              aria-label="Collapse debug panel"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div style={S.body}>
            <div style={S.row}>
              <span style={S.key}>reason</span>
              <span style={S.val}>{info.reason}</span>
            </div>

            {info.changedProps.length > 0 && (
              <>
                <hr style={S.divider} />
                {info.changedProps.map(({ key }) => (
                  <div key={key} style={S.row}>
                    <span style={S.key}>changed</span>
                    <span style={S.valChanged}>`{key}`</span>
                  </div>
                ))}
              </>
            )}

            {hasFnWarn && (
              <div style={S.warn}>
                <span style={{ color: "#FAC775", fontSize: "12px", flexShrink: 0 }}>⚠</span>
                <span style={S.warnText}>
                  Function prop detected — wrap it in <strong style={{ color: "#FAC775" }}>useCallback()</strong> to prevent re-renders
                </span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={S.footer}>
            <button
              style={S.hint}
              className="__rdf_hint"
              onClick={() => setIsOpen(false)}
            >
              click to collapse ↑
            </button>
          </div>
        </span>
      ) : (
        <button
          style={S.badge(info.renderCount)}
          className="__rdf_badge"
          onClick={() => setIsOpen(true)}
          aria-label={`Debug: ${info.componentName} render #${info.renderCount}`}
        >
          <span style={dot} />
          &lt;{info.componentName}&gt;
          <span style={S.countPill}>#{info.renderCount}</span>
        </button>
      )}
    </span>
  );
}