import React, { useState } from "react";

const PAGES = [1, 2, 3, 4, 5];

export default function Pagination() {
  const [page, setPage] = useState(1);

  return (
    <nav aria-label="Pagination">
      <style>{css}</style>
      <ul className="pg-list">
        <li>
          <button
            type="button"
            className="pg-btn"
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </li>
        {PAGES.map((n) => (
          <li key={n}>
            <button
              type="button"
              className={n === page ? "pg-btn pg-current" : "pg-btn"}
              aria-label={`Page ${n}`}
              aria-current={n === page ? "page" : undefined}
              onClick={() => setPage(n)}
            >
              {n}
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            className="pg-btn"
            aria-label="Next page"
            disabled={page === PAGES.length}
            onClick={() => setPage((p) => Math.min(PAGES.length, p + 1))}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </li>
      </ul>
      <p role="status" className="pg-status">Page {page} of {PAGES.length}</p>
    </nav>
  );
}

const css = `
.pg-list { display: flex; gap: 4px; list-style: none; margin: 0; padding: 0; }
.pg-btn { display: inline-flex; align-items: center; justify-content: center; min-width: 36px; height: 36px; padding: 0 8px; font: inherit; border: 1px solid #4b5563; border-radius: 6px; background: #fff; color: #111827; cursor: pointer; }
.pg-btn:disabled { color: #6b7280; border-color: #d1d5db; cursor: not-allowed; }
.pg-current { background: #1d4ed8; border-color: #1d4ed8; color: #fff; font-weight: 700; }
.pg-btn:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.pg-status { margin: 8px 0 0; font-size: 0.9rem; color: #374151; }
`;
