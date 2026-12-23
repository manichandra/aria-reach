import React, { useEffect, useId, useRef, useState } from "react";

const SUB = [
  { label: "Laptops", href: "#laptops" },
  { label: "Phones", href: "#phones" },
  { label: "Accessories", href: "#accessories" },
];

export default function NavSubmenu() {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const wrapRef = useRef<HTMLLIElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const focusLink = (i: number) => {
    const n = SUB.length;
    linkRefs.current[(i + n) % n]?.focus();
  };

  const onBtnKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setTimeout(() => focusLink(0), 0);
    }
  };

  const onMenuKey = (e: React.KeyboardEvent) => {
    const idx = linkRefs.current.findIndex((el) => el === document.activeElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusLink(idx + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusLink(idx - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      btnRef.current?.focus();
    }
  };

  return (
    <nav aria-label="Main" className="ns-nav">
      <style>{css}</style>
      <ul className="ns-list">
        <li>
          <a href="#home" className="ns-link">Home</a>
        </li>
        <li ref={wrapRef} className="ns-has-sub">
          <button
            ref={btnRef}
            type="button"
            className="ns-link ns-btn"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((o) => !o)}
            onKeyDown={onBtnKey}
          >
            Products
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
              <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
          <ul id={menuId} className="ns-sub" hidden={!open} onKeyDown={onMenuKey}>
            {SUB.map((s, i) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  className="ns-link ns-sublink"
                  ref={(el) => {
                    linkRefs.current[i] = el;
                  }}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </li>
        <li>
          <a href="#about" className="ns-link">About</a>
        </li>
      </ul>
    </nav>
  );
}

const css = `
.ns-nav { background: #111827; border-radius: 8px; padding: 0 8px; }
.ns-list { display: flex; gap: 4px; list-style: none; margin: 0; padding: 0; }
.ns-has-sub { position: relative; }
.ns-link { display: inline-flex; align-items: center; gap: 6px; padding: 12px 14px; font: inherit; color: #fff; text-decoration: none; background: transparent; border: 0; cursor: pointer; border-radius: 4px; }
.ns-link:hover { background: #374151; }
.ns-link:focus-visible { outline: 3px solid #fde68a; outline-offset: -3px; }
.ns-sub { position: absolute; top: 100%; left: 0; min-width: 180px; margin: 0; padding: 4px; list-style: none; background: #111827; border-radius: 6px; box-shadow: 0 6px 18px rgba(0,0,0,0.3); z-index: 10; }
.ns-sublink { display: flex; width: 100%; box-sizing: border-box; }
`;
