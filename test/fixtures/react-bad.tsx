import React from 'react';

export function BadWidget({ pressed }: { pressed: boolean }) {
  return (
    <div className="widget">
      <nav aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span>›</span>
        <a href="/products">Products</a>
      </nav>
      <svg viewBox="0 0 16 16">
        <path d="M0 0h16v16z" />
      </svg>
      <div aria-live="assertive">Saved</div>
      <div role="listbox" aria-label="Fonts">
        <div>Sans Serif</div>
        <div>Serif</div>
      </div>
      <div role="option">Monospace</div>
      <div role="grid" aria-label="June 2026">
        <div role="row">
          <button aria-pressed={pressed}>15</button>
        </div>
      </div>
      <button aria-haspopup="listbox">Font</button>
    </div>
  );
}
