import React, { useId, useState } from "react";

const TIP_TEXT = "Your password must be 12 characters";

const styles: Record<string, React.CSSProperties> = {
  wrapper: { position: "relative", display: "inline-flex", fontFamily: "system-ui, sans-serif" },
  trigger: {
    width: 24,
    height: 24,
    borderRadius: "50%",
    border: "1px solid #1a56db",
    background: "#fff",
    color: "#1a56db",
    cursor: "help",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
  },
  tooltip: {
    position: "absolute",
    bottom: "calc(100% + 8px)",
    left: "50%",
    transform: "translateX(-50%)",
    width: 220,
    padding: "8px 10px",
    background: "#222",
    color: "#fff",
    fontSize: 13,
    lineHeight: 1.4,
    borderRadius: 6,
    boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
    zIndex: 50,
    pointerEvents: "none",
  },
};

export default function Tooltip() {
  const [visible, setVisible] = useState(false);
  const tipId = useId();

  return (
    <span style={styles.wrapper}>
      <button
        type="button"
        aria-label="Password requirements"
        aria-describedby={visible ? tipId : undefined}
        style={styles.trigger}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setVisible(false);
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M12 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="7.5" r="1.3" fill="currentColor" />
        </svg>
      </button>
      {visible && (
        <span role="tooltip" id={tipId} style={styles.tooltip}>
          {TIP_TEXT}
        </span>
      )}
    </span>
  );
}
