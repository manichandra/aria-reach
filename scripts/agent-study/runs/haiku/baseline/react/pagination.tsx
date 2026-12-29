import React, { useState } from "react";

const PAGES = [1, 2, 3, 4, 5];

const styles: Record<string, React.CSSProperties> = {
  nav: { fontFamily: "system-ui, sans-serif" },
  list: { display: "flex", alignItems: "center", gap: 6, listStyle: "none", margin: 0, padding: 0 },
  button: {
    minWidth: 36,
    height: 36,
    padding: "0 8px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid #ccc",
    borderRadius: 6,
    background: "#fff",
    color: "#222",
    fontSize: 14,
    cursor: "pointer",
  },
  active: { background: "#1a56db", borderColor: "#1a56db", color: "#fff", fontWeight: 600 },
  disabled: { opacity: 0.4, cursor: "not-allowed" },
};

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  const d = direction === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6";
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Pagination() {
  const [page, setPage] = useState(1);
  const last = PAGES[PAGES.length - 1];

  const go = (p: number) => setPage(Math.min(Math.max(p, 1), last));

  return (
    <nav aria-label="Pagination" style={styles.nav}>
      <ul style={styles.list}>
        <li>
          <button
            aria-label="Previous page"
            style={{ ...styles.button, ...(page === 1 ? styles.disabled : {}) }}
            disabled={page === 1}
            onClick={() => go(page - 1)}
          >
            <ChevronIcon direction="left" />
          </button>
        </li>
        {PAGES.map((p) => (
          <li key={p}>
            <button
              aria-label={`Page ${p}`}
              aria-current={p === page ? "page" : undefined}
              style={{ ...styles.button, ...(p === page ? styles.active : {}) }}
              onClick={() => go(p)}
            >
              {p}
            </button>
          </li>
        ))}
        <li>
          <button
            aria-label="Next page"
            style={{ ...styles.button, ...(page === last ? styles.disabled : {}) }}
            disabled={page === last}
            onClick={() => go(page + 1)}
          >
            <ChevronIcon direction="right" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
