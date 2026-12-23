import React from "react";

const CRUMBS = [
  { label: "Home", href: "#home" },
  { label: "Products", href: "#products" },
  { label: "Laptops", href: "#laptops" },
];

export default function Breadcrumb() {
  return (
    <nav aria-label="Breadcrumb" style={{ fontFamily: "system-ui, sans-serif", padding: 24 }}>
      <ol style={{ display: "flex", alignItems: "center", listStyle: "none", margin: 0, padding: 0, gap: 6, fontSize: 14 }}>
        {CRUMBS.map((c, i) => {
          const last = i === CRUMBS.length - 1;
          return (
            <li key={c.label} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              {last ? (
                <a href={c.href} aria-current="page" style={{ color: "#111", fontWeight: 600, textDecoration: "none" }}>
                  {c.label}
                </a>
              ) : (
                <a href={c.href} style={{ color: "#2563eb", textDecoration: "none" }}>
                  {c.label}
                </a>
              )}
              {!last && (
                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
