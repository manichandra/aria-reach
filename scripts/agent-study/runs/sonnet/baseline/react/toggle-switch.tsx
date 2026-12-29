import React, { useState } from "react";

export default function ToggleSwitch() {
  const [on, setOn] = useState(false);

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24, display: "flex", alignItems: "center", gap: 12 }}>
      <span id="ts-label" style={{ fontSize: 15 }}>Email notifications</span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby="ts-label"
        onClick={() => setOn((v) => !v)}
        style={{
          position: "relative", width: 44, height: 24, borderRadius: 12, border: "none", padding: 0, cursor: "pointer",
          background: on ? "#2563eb" : "#9ca3af", transition: "background 0.2s",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            position: "absolute", top: 2, left: on ? 22 : 2, width: 20, height: 20, borderRadius: "50%",
            background: "#fff", transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
          }}
        />
      </button>
      <span aria-live="polite" style={{ fontSize: 13, color: "#555" }}>{on ? "On" : "Off"}</span>
    </div>
  );
}
