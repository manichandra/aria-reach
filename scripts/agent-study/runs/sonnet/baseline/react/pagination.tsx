import React, { useState } from "react";

const TOTAL = 5;

export default function Pagination() {
  const [page, setPage] = useState(1);

  const base: React.CSSProperties = {
    minWidth: 36, height: 36, border: "1px solid #ccc", borderRadius: 6, background: "#fff",
    cursor: "pointer", fontSize: 14, display: "inline-flex", alignItems: "center", justifyContent: "center",
  };

  return (
    <nav aria-label="Pagination" style={{ fontFamily: "system-ui, sans-serif", padding: 24 }}>
      <ul style={{ display: "flex", gap: 6, listStyle: "none", margin: 0, padding: 0 }}>
        <li>
          <button
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            style={{ ...base, opacity: page === 1 ? 0.4 : 1, cursor: page === 1 ? "not-allowed" : "pointer" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </li>
        {Array.from({ length: TOTAL }, (_, i) => i + 1).map((n) => (
          <li key={n}>
            <button
              aria-label={`Page ${n}`}
              aria-current={n === page ? "page" : undefined}
              onClick={() => setPage(n)}
              style={{
                ...base,
                background: n === page ? "#2563eb" : "#fff",
                color: n === page ? "#fff" : "#222",
                borderColor: n === page ? "#2563eb" : "#ccc",
              }}
            >
              {n}
            </button>
          </li>
        ))}
        <li>
          <button
            aria-label="Next page"
            disabled={page === TOTAL}
            onClick={() => setPage((p) => p + 1)}
            style={{ ...base, opacity: page === TOTAL ? 0.4 : 1, cursor: page === TOTAL ? "not-allowed" : "pointer" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </li>
      </ul>
      <p aria-live="polite" style={{ fontSize: 13, color: "#555" }}>Page {page} of {TOTAL}</p>
    </nav>
  );
}
