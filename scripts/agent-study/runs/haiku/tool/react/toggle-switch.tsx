import React, { useId, useState } from "react";

const styles: Record<string, React.CSSProperties> = {
  root: { display: "flex", alignItems: "center", gap: 12, fontFamily: "system-ui, sans-serif" },
  label: { fontSize: 16, color: "#1a1a1a", cursor: "pointer" },
  track: {
    position: "relative",
    width: 44,
    height: 24,
    borderRadius: 12,
    border: "none",
    padding: 0,
    cursor: "pointer",
    transition: "background-color 0.2s ease",
    flexShrink: 0,
  },
  thumb: {
    position: "absolute",
    top: 2,
    left: 2,
    width: 20,
    height: 20,
    borderRadius: "50%",
    background: "#ffffff",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.3)",
    transition: "transform 0.2s ease",
  },
  status: { fontSize: 14, color: "#565c65", minWidth: 24 },
};

export default function ToggleSwitch() {
  const [isOn, setIsOn] = useState(false);
  const labelId = useId();

  return (
    <div style={styles.root}>
      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        aria-labelledby={labelId}
        onClick={() => setIsOn((value) => !value)}
        style={{
          ...styles.track,
          backgroundColor: isOn ? "#1a4f9c" : "#767676",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            ...styles.thumb,
            transform: isOn ? "translateX(20px)" : "translateX(0)",
          }}
        />
      </button>
      <span id={labelId} style={styles.label}>
        Email notifications
      </span>
      <span style={styles.status} aria-hidden="true">
        {isOn ? "On" : "Off"}
      </span>
    </div>
  );
}
