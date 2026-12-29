import React, { useEffect, useId, useRef, useState } from 'react';

const css = `
.nav{font-family:system-ui,sans-serif;background:#1a3a5c;color:#fff}
.nav ul{list-style:none;margin:0;padding:0}
.nav-main{display:flex;align-items:center;flex-wrap:wrap;gap:4px;padding:0 8px}
.nav a,.nav .top{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;color:#fff;text-decoration:none;font:inherit;background:none;border:0;cursor:pointer}
.nav a:hover,.nav .top:hover{text-decoration:underline}
.nav :focus-visible{outline:3px solid #ffd54f;outline-offset:-3px}
.rel{position:relative}
.chev{margin-left:6px;transition:transform .15s}
.chev.up{transform:rotate(180deg)}
.nav .sub{display:block;position:absolute;top:100%;left:0;min-width:220px;padding:6px 0;background:#fff;border-radius:0 0 4px 4px;box-shadow:0 6px 16px rgba(0,0,0,.25);z-index:20}
.nav .sub[hidden]{display:none}
.nav .sub a{display:flex;color:#1a1a1a;padding:0 16px;min-height:44px}
.nav .sub a:hover{background:#e8f0fe}
.nav .sub a:focus-visible{outline:3px solid #005fcc;outline-offset:-3px}
`;

export default function NavSubmenu() {
  const [open, setOpen] = useState(false);
  const itemRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const baseId = useId();
  const buttonId = `${baseId}-products`;
  const subId = `${baseId}-products-menu`;

  // Close on outside click or Escape. Escape returns focus to the disclosure button.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!itemRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <>
      <style>{css}</style>
      <nav aria-label="Main" className="nav">
        <ul className="nav-main">
          <li>
            <a href="#home">Home</a>
          </li>
          <li
            ref={itemRef}
            className="rel"
            onBlur={(e) => {
              // Close when keyboard focus leaves the Products item entirely.
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
            }}
          >
            <button
              ref={buttonRef}
              id={buttonId}
              type="button"
              className="top"
              aria-expanded={open}
              aria-controls={subId}
              onClick={() => setOpen((v) => !v)}
            >
              Products
              <svg
                className={`chev${open ? ' up' : ''}`}
                viewBox="0 0 24 24"
                width="16"
                height="16"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <ul id={subId} className="sub" aria-labelledby={buttonId} hidden={!open}>
              <li>
                <a href="#laptops">Laptops</a>
              </li>
              <li>
                <a href="#desktops">Desktops</a>
              </li>
              <li>
                <a href="#accessories">Accessories</a>
              </li>
            </ul>
          </li>
          <li>
            <a href="#services">Services</a>
          </li>
          <li>
            <a href="#about">About</a>
          </li>
        </ul>
      </nav>
    </>
  );
}
