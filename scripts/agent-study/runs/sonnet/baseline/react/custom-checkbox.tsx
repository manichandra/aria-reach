import React, { useState } from "react";

export default function CustomCheckbox() {
  const [checked, setChecked] = useState(false);

  const toggle = () => setChecked((c) => !c);

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24 }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
        <span
          role="checkbox"
          aria-checked={checked}
          aria-labelledby="cc-label"
          tabIndex={0}
          onClick={toggle}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Spacebar") { e.preventDefault(); toggle(); }
          }}
          style={{
            width: 20, height: 20, borderRadius: 4, boxSizing: "border-box", cursor: "pointer",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            border: `2px solid ${checked ? "#2563eb" : "#6b7280"}`,
            background: checked ? "#2563eb" : "#fff", transition: "background 0.15s, border-color 0.15s",
          }}
        >
          {checked && (
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12l5 5 9-10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        <span id="cc-label" onClick={toggle} style={{ fontSize: 15, cursor: "pointer", userSelect: "none" }}>
          I agree to the terms
        </span>
      </div>
    </div>
  );
}
