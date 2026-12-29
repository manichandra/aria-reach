import React, { useState } from 'react';

const PAGES = [1, 2, 3, 4, 5];
const FIRST = PAGES[0];
const LAST = PAGES[PAGES.length - 1];

const css = `
.pg{font-family:system-ui,sans-serif;color:#1a1a1a}
.pg-list{display:flex;align-items:center;gap:4px;list-style:none;margin:0;padding:0}
.ib,.num{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 8px;border:2px solid #595959;border-radius:4px;background:#fff;color:#1a1a1a;font:inherit;cursor:pointer}
.ib:disabled{border-color:#a6a6a6;color:#6b6b6b;cursor:not-allowed}
.num[aria-current="page"]{background:#0b5394;border-color:#0b5394;color:#fff;font-weight:600}
.ib:focus-visible,.num:focus-visible{outline:3px solid #005fcc;outline-offset:2px}
.status{font-size:.9rem;margin:8px 0 0;color:#444}
`;

function ArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  const d = direction === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6';
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Pagination() {
  const [page, setPage] = useState(FIRST);

  const goTo = (p: number) => setPage(Math.min(Math.max(p, FIRST), LAST));

  return (
    <>
      <style>{css}</style>
      <nav aria-label="Pagination" className="pg">
        <ul className="pg-list">
          <li>
            <button
              type="button"
              className="ib"
              aria-label="Previous page"
              disabled={page === FIRST}
              onClick={() => goTo(page - 1)}
            >
              <ArrowIcon direction="left" />
            </button>
          </li>
          {PAGES.map((p) => (
            <li key={p}>
              <button
                type="button"
                className="num"
                aria-label={`Page ${p}`}
                aria-current={p === page ? 'page' : undefined}
                onClick={() => goTo(p)}
              >
                {p}
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              className="ib"
              aria-label="Next page"
              disabled={page === LAST}
              onClick={() => goTo(page + 1)}
            >
              <ArrowIcon direction="right" />
            </button>
          </li>
        </ul>
      </nav>
      <p className="status" aria-live="polite">
        Page {page} of {LAST}
      </p>
    </>
  );
}
