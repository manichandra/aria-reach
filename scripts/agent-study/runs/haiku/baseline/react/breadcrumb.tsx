import React from "react";

const CRUMBS = [
  { label: "Home", href: "#/" },
  { label: "Products", href: "#/products" },
  { label: "Laptops", href: "#/products/laptops" },
];

const styles: Record<string, React.CSSProperties> = {
  nav: { fontFamily: "system-ui, sans-serif", fontSize: 14 },
  list: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    listStyle: "none",
    margin: 0,
    padding: 0,
    gap: 6,
  },
  link: { color: "#1a56db", textDecoration: "none" },
  current: { color: "#555", fontWeight: 600 },
  separator: { display: "inline-flex", color: "#888" },
};

function ChevronIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" style={styles.separator}>
      <path
        d="M9 6l6 6-6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Breadcrumb() {
  return (
    <nav aria-label="Breadcrumb" style={styles.nav}>
      <ol style={styles.list}>
        {CRUMBS.map((crumb, i) => {
          const isLast = i === CRUMBS.length - 1;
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
              {!isLast && <ChevronIcon />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
