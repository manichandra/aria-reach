import React, { useState } from "react";

const styles: Record<string, React.CSSProperties> = {
  root: { fontFamily: "system-ui, sans-serif", fontSize: 15, color: "#222" },
  label: { display: "inline-flex", alignItems: "center", gap: 10, cursor: "pointer", userSelect: "none" },
  box: {
    width: 20,
    height: 20,
    borderRadius: 4,
    border: "2px solid #666",
    background: "#fff",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background-color 0.15s, border-color 0.15s",
    flexShrink: 0,
  },
  boxChecked: { background: "#1a56db", borderColor: "#1a56db" },
  boxFocus: { boxShadow: "0 0 0 3px rgba(26,86,219,0.35)" },
  hidden: { position: "absolute", width: 1, height: 1, opacity: 0, overflow: "hidden", clip: "rect(0 0 0 0)" },
  status: { marginTop: 12, fontSize: 14, color: "#555" },
};

export default function CustomCheckbox() {
  const [checked, setChecked] = useState(false);
  const [focused, setFocused] = useState(false);

  const toggle = () => setChecked((c) => !c);

  return (
    <div style={styles.root}>
      <label style={styles.label} onClick={(e) => e.preventDefault()}>
        <span
          role="checkbox"
          aria-checked={checked}
          tabIndex={0}
          onClick={toggle}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              toggle();
            }
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            ...styles.box,
            ...(checked ? styles.boxChecked : {}),
            ...(focused ? styles.boxFocus : {}),
          }}
        >
          {checked && (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path
                d="M2 6.5 L4.8 9 L10 3"
                fill="none"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
        <span onClick={toggle}>I agree to the terms</span>
      </label>
      <div style={styles.status}>{checked ? "Terms accepted" : "Terms not accepted"}</div>
    </div>
  );
}
