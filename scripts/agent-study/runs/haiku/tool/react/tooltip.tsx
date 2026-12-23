import React, { useId, useState } from "react";

const TEXT = "Your password must be 12 characters";

const styles: Record<string, React.CSSProperties> = {
  root: { position: "relative", display: "inline-flex", fontFamily: "system-ui, sans-serif" },
  trigger: {
    width: 28,
    height: 28,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "none",
    borderRadius: "50%",
    background: "transparent",
    color: "#1a4f9c",
    cursor: "pointer",
    padding: 0,
  },
  tooltip: {
    position: "absolute",
    bottom: "calc(100% + 8px)",
    left: "50%",
    transform: "translateX(-50%)",
    width: 240,
    padding: "8px 10px",
    borderRadius: 4,
    background: "#1a1a1a",
    color: "#ffffff",
    fontSize: 13,
    lineHeight: 1.4,
    textAlign: "center",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.3)",
    zIndex: 10,
    pointerEvents: "none",
  },
};

function InfoIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

export default function Tooltip() {
  const [isVisible, setIsVisible] = useState(false);
  const tooltipId = useId();

  return (
    <span style={styles.root}>
      <button
        type="button"
        aria-label="More information"
        aria-describedby={tooltipId}
        style={styles.trigger}
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onFocus={() => setIsVisible(true)}
        onBlur={() => setIsVisible(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setIsVisible(false);
        }}
      >
        <InfoIcon />
      </button>
      {isVisible && (
        <span id={tooltipId} role="tooltip" style={styles.tooltip}>
          {TEXT}
        </span>
      )}
    </span>
  );
}
