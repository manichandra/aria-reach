import React from "react";

const css = `
.bc ol{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.bc li{display:inline-flex;align-items:center;gap:6px;color:#1a1a1a}
.bc a{color:#0050d0;text-decoration:underline}
.bc a:focus-visible{outline:3px solid #0050d0;outline-offset:2px}
.bc [aria-current="page"]{font-weight:600}
`;

const ITEMS = [
  { label: "Home", href: "#home" },
  { label: "Products", href: "#products" },
  { label: "Laptops", href: "#laptops" },
];

export default function Breadcrumb() {
  return (
    <nav aria-label="Breadcrumb" className="bc">
      <style>{css}</style>
      <ol>
        {ITEMS.map((it, i) => {
          const last = i === ITEMS.length - 1;
          return (
            <li key={it.label}>
              {last ? (
                <a href={it.href} aria-current="page">{it.label}</a>
              ) : (
                <>
                  <a href={it.href}>{it.label}</a>
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                    <path d="M4 1l5 5-5 5" fill="none" stroke="#1a1a1a" strokeWidth="2" />
                  </svg>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
