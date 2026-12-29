import React, { useState } from "react";

const styles: Record<string, React.CSSProperties> = {
  label: {
    display: "inline-flex",
    alignItems: "center",
    gap: 12,
    cursor: "pointer",
    fontFamily: "system-ui, sans-serif",
    fontSize: 15,
    color: "#222",
    userSelect: "none",
  },
  track: {
    position: "relative",
    width: 44,
    height: 24,
    borderRadius: 12,
    transition: "background-color 0.2s",
    flexShrink: 0,
  },
  thumb: {
    position: "absolute",
    top: 2,
    width: 20,
    height: 20,
    borderRadius: "50%",
    background: "#fff",
    boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
    transition: "left 0.2s",
  },
  hiddenInput: {
    position: "absolute",
    opacity: 0,
    width: 0,
    height: 0,
    pointerEvents: "none",
  },
  focusRing: { outline: "2px solid #1a56db", outlineOffset: 2 },
};

export default function ToggleSwitch() {
  const [enabled, setEnabled] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <label style={styles.label}>
      <span>Email notifications</span>
      <span style={{ position: "relative", display: "inline-block" }}>
        <input
          type="checkbox"
          role="switch"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.hiddenInput}
        />
        <span
          aria-hidden="true"
          style={{
            ...styles.track,
            background: enabled ? "#1a56db" : "#bbb",
            ...(focused ? styles.focusRing : {}),
          }}
        >
          <span style={{ ...styles.thumb, left: enabled ? 22 : 2 }} />
        </span>
      </span>
      <span style={{ fontSize: 13, color: "#555", minWidth: 24 }}>{enabled ? "On" : "Off"}</span>
    </label>
  );
}
