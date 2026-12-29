import React from "react";

const CRUMBS = [
  { label: "Home", href: "#home" },
  { label: "Products", href: "#products" },
  { label: "Laptops", href: "#laptops" },
];

export default function Breadcrumb() {
  return (
    <nav aria-label="Breadcrumb">
      <style>{css}</style>
      <ol className="bc-list">
        {CRUMBS.map((c, i) => {
          const last = i === CRUMBS.length - 1;
          return (
            <li key={c.label} className="bc-item">
              {last ? (
                <a href={c.href} aria-current="page" className="bc-link bc-current">
                  {c.label}
                </a>
              ) : (
                <a href={c.href} className="bc-link">
                  {c.label}
                </a>
              )}
              {!last && (
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false" className="bc-sep">
                  <path d="M5 2l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const css = `
.bc-list { display: flex; flex-wrap: wrap; align-items: center; list-style: none; margin: 0; padding: 0; }
.bc-item { display: inline-flex; align-items: center; }
.bc-link { color: #1d4ed8; text-decoration: underline; padding: 2px 4px; border-radius: 4px; }
.bc-current { color: #111827; text-decoration: none; font-weight: 600; }
.bc-link:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.bc-sep { margin: 0 6px; color: #4b5563; }
`;
