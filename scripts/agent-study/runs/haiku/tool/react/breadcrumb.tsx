import React from "react";

const CRUMBS = [
  { label: "Home", href: "#home" },
  { label: "Products", href: "#products" },
  { label: "Laptops", href: "#laptops" },
];

const styles: Record<string, React.CSSProperties> = {
  nav: { fontFamily: "system-ui, sans-serif", fontSize: 15 },
  list: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    listStyle: "none",
    margin: 0,
    padding: 0,
  },
  link: { color: "#1a4f9c", textDecoration: "underline" },
  current: { color: "#1a1a1a", fontWeight: 600 },
  separator: { display: "inline-flex", color: "#565c65", lineHeight: 0 },
};

function ChevronRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

export default function Breadcrumb() {
  return (
    <nav aria-label="Breadcrumb" style={styles.nav}>
      <ol style={styles.list}>
        {CRUMBS.map((crumb, index) => {
          const isLast = index === CRUMBS.length - 1;
          return (
            <li key={crumb.label} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              {isLast ? (
                <span aria-current="page" style={styles.current}>
                  {crumb.label}
                </span>
              ) : (
                <a href={crumb.href} style={styles.link}>
                  {crumb.label}
                </a>
              )}
              {!isLast && (
                <span style={styles.separator}>
                  <ChevronRightIcon />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
