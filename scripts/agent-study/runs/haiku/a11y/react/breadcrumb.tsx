import React from 'react';

const ITEMS: { label: string; href?: string }[] = [
  { label: 'Home', href: '#' },
  { label: 'Products', href: '#' },
  { label: 'Laptops' }, // current page, no link
];

const css = `
.bc{font-family:system-ui,sans-serif;font-size:1rem;color:#1a1a1a}
.bc ol{display:flex;flex-wrap:wrap;align-items:center;list-style:none;margin:0;padding:0;gap:4px}
.bc li{display:inline-flex;align-items:center;gap:4px}
.bc a{display:inline-flex;align-items:center;min-height:44px;color:#0b5394;text-decoration:underline;padding:0 4px;border-radius:4px}
.bc a:focus-visible{outline:3px solid #005fcc;outline-offset:2px}
.bc [aria-current="page"]{display:inline-flex;align-items:center;min-height:44px;padding:0 4px;font-weight:600;color:#1a1a1a}
.sep{color:#595959;flex-shrink:0}
`;

function ChevronSeparator() {
  return (
    <svg className="sep" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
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
    <>
      <style>{css}</style>
      <nav aria-label="Breadcrumb" className="bc">
        <ol>
          {ITEMS.map((item, i) => {
            const isLast = i === ITEMS.length - 1;
            return (
              <li key={item.label}>
                {isLast ? (
                  <span aria-current="page">{item.label}</span>
                ) : (
                  <a href={item.href}>{item.label}</a>
                )}
                {!isLast && <ChevronSeparator />}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
