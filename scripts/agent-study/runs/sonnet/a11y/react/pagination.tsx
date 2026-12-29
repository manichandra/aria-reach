import React, { useState } from "react";

const css = `
.pg ul{list-style:none;margin:0;padding:0;display:flex;gap:6px}
.pg button{font:inherit;min-width:40px;height:40px;border:2px solid #1a1a1a;background:#fff;color:#1a1a1a;border-radius:4px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.pg button[aria-current="page"]{background:#0050d0;border-color:#0050d0;color:#fff;font-weight:bold}
.pg button:disabled{border-color:#767676;color:#595959;cursor:not-allowed;background:#f0f0f0}
.pg button:focus-visible{outline:3px solid #0050d0;outline-offset:2px}
`;

const TOTAL = 5;

export default function Pagination() {
  const [page, setPage] = useState(1);
  return (
    <div className="pg">
      <style>{css}</style>
      <nav aria-label="Pagination">
        <ul>
          <li>
            <button aria-label="Previous page" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M10 2L4 8l6 6" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </li>
          {Array.from({ length: TOTAL }, (_, i) => i + 1).map((n) => (
            <li key={n}>
              <button
                aria-label={`Page ${n}`}
                aria-current={page === n ? "page" : undefined}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            </li>
          ))}
          <li>
            <button aria-label="Next page" disabled={page === TOTAL} onClick={() => setPage((p) => p + 1)}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M6 2l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </li>
        </ul>
      </nav>
      <p role="status" style={{ color: "#1a1a1a" }}>Page {page} of {TOTAL}</p>
    </div>
  );
}
