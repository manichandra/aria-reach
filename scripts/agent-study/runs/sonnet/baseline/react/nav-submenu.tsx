import React, { useEffect, useRef, useState } from "react";

const PRODUCTS = [
  { label: "Laptops", href: "#laptops" },
  { label: "Phones", href: "#phones" },
  { label: "Accessories", href: "#accessories" },
];

export default function NavSubmenu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLLIElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const linkStyle: React.CSSProperties = { color: "#fff", textDecoration: "none", padding: "14px 16px", display: "block", fontSize: 15 };

  return (
    <nav aria-label="Main" style={{ fontFamily: "system-ui, sans-serif", background: "#1f2937" }}>
      <ul style={{ display: "flex", listStyle: "none", margin: 0, padding: "0 8px", alignItems: "stretch" }}>
        <li><a href="#home" style={linkStyle}>Home</a></li>
        <li
          ref={wrapRef}
          style={{ position: "relative" }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && open) { setOpen(false); btnRef.current?.focus(); }
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
          }}
        >
          <button
            ref={btnRef}
            aria-expanded={open}
            aria-controls="ns-submenu"
            onClick={() => setOpen((o) => !o)}
            style={{
              ...linkStyle, background: open ? "#374151" : "transparent", border: "none", cursor: "pointer",
              display: "inline-flex", alignItems: "center", gap: 6, height: "100%",
            }}
          >
            Products
            <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>
              <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {open && (
            <ul
              id="ns-submenu"
              style={{
                position: "absolute", top: "100%", left: 0, minWidth: 180, margin: 0, padding: 4, listStyle: "none",
                background: "#fff", borderRadius: "0 0 6px 6px", boxShadow: "0 6px 16px rgba(0,0,0,0.2)", zIndex: 10,
              }}
            >
              {PRODUCTS.map((p) => (
                <li key={p.label}>
                  <a href={p.href} onClick={() => setOpen(false)} style={{ display: "block", padding: "8px 12px", color: "#111", textDecoration: "none", borderRadius: 4, fontSize: 14 }}>
                    {p.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </li>
        <li><a href="#about" style={linkStyle}>About</a></li>
      </ul>
    </nav>
  );
}
