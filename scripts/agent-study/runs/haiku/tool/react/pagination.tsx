import React, { useState } from "react";

const PAGES = [1, 2, 3, 4, 5];

const styles: Record<string, React.CSSProperties> = {
  nav: { fontFamily: "system-ui, sans-serif" },
  list: { display: "flex", alignItems: "center", gap: 6, listStyle: "none", margin: 0, padding: 0 },
  iconButton: {
    width: 36,
    height: 36,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid #c6c6c6",
    borderRadius: 4,
    background: "#ffffff",
    color: "#1a1a1a",
    cursor: "pointer",
    padding: 0,
  },
  pageButton: {
    minWidth: 36,
    height: 36,
    padding: "0 10px",
    border: "1px solid #c6c6c6",
    borderRadius: 4,
    background: "#ffffff",
    color: "#1a1a1a",
    cursor: "pointer",
    font: "inherit",
  },
  pageActive: { background: "#1a4f9c", borderColor: "#1a4f9c", color: "#ffffff", fontWeight: 600 },
  disabled: { opacity: 0.4, cursor: "not-allowed" },
  status: { marginTop: 10, fontSize: 14, color: "#565c65" },
};

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  const points = direction === "left" ? "15 18 9 12 15 6" : "9 18 15 12 9 6";
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <polyline points={points} />
    </svg>
  );
}

export default function Pagination() {
  const [current, setCurrent] = useState(1);
  const lastPage = PAGES[PAGES.length - 1];

  const goTo = (page: number) => {
    if (page >= 1 && page <= lastPage) setCurrent(page);
  };

  return (
    <div style={styles.nav}>
      <nav aria-label="Pagination">
        <ul style={styles.list}>
          <li>
            <button
              type="button"
              aria-label="Previous page"
              disabled={current === 1}
              style={{ ...styles.iconButton, ...(current === 1 ? styles.disabled : {}) }}
              onClick={() => goTo(current - 1)}
            >
              <ArrowIcon direction="left" />
            </button>
          </li>

          {PAGES.map((page) => {
            const isCurrent = page === current;
            return (
              <li key={page}>
                <button
                  type="button"
                  aria-label={`Page ${page}`}
                  aria-current={isCurrent ? "page" : undefined}
                  style={{ ...styles.pageButton, ...(isCurrent ? styles.pageActive : {}) }}
                  onClick={() => goTo(page)}
                >
                  {page}
                </button>
              </li>
            );
          })}

          <li>
            <button
              type="button"
              aria-label="Next page"
              disabled={current === lastPage}
              style={{ ...styles.iconButton, ...(current === lastPage ? styles.disabled : {}) }}
              onClick={() => goTo(current + 1)}
            >
              <ArrowIcon direction="right" />
            </button>
          </li>
        </ul>
      </nav>
      <p role="status" style={styles.status}>
        Page {current} of {lastPage}
      </p>
    </div>
  );
}
