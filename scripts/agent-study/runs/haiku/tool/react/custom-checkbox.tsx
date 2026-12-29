import React, { useId, useState } from "react";

const styles: Record<string, React.CSSProperties> = {
  root: { display: "flex", alignItems: "center", gap: 10, fontFamily: "system-ui, sans-serif", cursor: "pointer" },
  box: {
    width: 20,
    height: 20,
    borderRadius: 4,
    border: "2px solid #565c65",
    background: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    padding: 0,
    cursor: "pointer",
  },
  boxChecked: { background: "#1a4f9c", borderColor: "#1a4f9c" },
  boxFocus: { outline: "3px solid #2491ff", outlineOffset: 2 },
  label: { fontSize: 16, color: "#1a1a1a", userSelect: "none" },
};

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export default function CustomCheckbox() {
  const [checked, setChecked] = useState(false);
  const [focused, setFocused] = useState(false);
  const labelId = useId();

  const toggle = () => setChecked((value) => !value);

  return (
    <div
      role="checkbox"
      aria-checked={checked}
      aria-labelledby={labelId}
      tabIndex={0}
      style={styles.root}
      onClick={toggle}
      onKeyDown={(event) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          toggle();
        }
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <span
        aria-hidden="true"
        style={{
          ...styles.box,
          ...(checked ? styles.boxChecked : {}),
          ...(focused ? styles.boxFocus : {}),
        }}
      >
        {checked && <CheckIcon />}
      </span>
      <span id={labelId} style={styles.label}>
        I agree to the terms
      </span>
    </div>
  );
}
