import React, { useEffect, useState } from "react";

export default function Tooltip() {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const visible = (hovered || focused) && !dismissed;

  useEffect(() => {
    if (!hovered && !focused) setDismissed(false);
  }, [hovered, focused]);

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 48, display: "flex", alignItems: "center", gap: 8 }}>
      <label htmlFor="tt-password" style={{ fontSize: 14 }}>Password</label>
      <input id="tt-password" type="password" aria-describedby="tt-tip" style={{ padding: "6px 8px", border: "1px solid #bbb", borderRadius: 6 }} />
      <span style={{ position: "relative", display: "inline-flex" }}>
        <button
          type="button"
          aria-label="Password requirements"
          aria-describedby="tt-tip"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => { if (e.key === "Escape") setDismissed(true); }}
          style={{ background: "none", border: "none", padding: 2, cursor: "help", display: "inline-flex", color: "#2563eb" }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="7.5" r="1.2" fill="currentColor" />
          </svg>
        </button>
        <span
          id="tt-tip"
          role="tooltip"
          style={{
            position: "absolute", bottom: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)",
            background: "#1f2937", color: "#fff", fontSize: 13, padding: "6px 10px", borderRadius: 6,
            whiteSpace: "nowrap", pointerEvents: "none",
            visibility: visible ? "visible" : "hidden", opacity: visible ? 1 : 0, transition: "opacity 0.15s",
          }}
        >
          Your password must be 12 characters
        </span>
      </span>
    </div>
  );
}
