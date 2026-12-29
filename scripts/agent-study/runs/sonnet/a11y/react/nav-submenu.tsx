import React, { useEffect, useId, useRef, useState } from "react";

const css = `
.nv{background:#1a1a1a}
.nv ul{list-style:none;margin:0;padding:0}
.nv-bar{display:flex}
.nv a,.nv-btn{display:flex;align-items:center;gap:6px;font:inherit;color:#fff;background:none;border:none;padding:14px 18px;text-decoration:none;cursor:pointer}
.nv a:hover,.nv-btn:hover{background:#333}
.nv a:focus-visible,.nv-btn:focus-visible{outline:3px solid #fff;outline-offset:-3px}
.nv-item{position:relative}
.nv-sub{position:absolute;top:100%;left:0;min-width:180px;background:#fff;border:2px solid #1a1a1a;z-index:10}
.nv-sub[hidden]{display:none}
.nv-sub a{color:#1a1a1a}
.nv-sub a:hover{background:#e3edff}
.nv-sub a:focus-visible{outline:3px solid #0050d0}
`;

const LINKS = [
  { label: "Laptops", href: "#laptops" },
  { label: "Phones", href: "#phones" },
  { label: "Accessories", href: "#accessories" },
];

export default function NavSubmenu() {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const itemRef = useRef<HTMLLIElement>(null);
  const subId = useId();
  const [focusIdx, setFocusIdx] = useState<number | null>(null);

  useEffect(() => {
    if (open && focusIdx !== null) linkRefs.current[focusIdx]?.focus();
  }, [open, focusIdx]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (itemRef.current && !itemRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const close = (refocus: boolean) => {
    setOpen(false);
    setFocusIdx(null);
    if (refocus) btnRef.current?.focus();
  };

  const onBtnKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setFocusIdx(0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setFocusIdx(LINKS.length - 1);
    } else if (e.key === "Escape" && open) {
      close(false);
    }
  };

  const onSubKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusIdx((i + 1) % LINKS.length);
      linkRefs.current[(i + 1) % LINKS.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const n = (i - 1 + LINKS.length) % LINKS.length;
      setFocusIdx(n);
      linkRefs.current[n]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      linkRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      linkRefs.current[LINKS.length - 1]?.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    }
  };

  return (
    <nav className="nv" aria-label="Main">
      <style>{css}</style>
      <ul className="nv-bar">
        <li>
          <a href="#home">Home</a>
        </li>
        <li
          className="nv-item"
          ref={itemRef}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close(false);
          }}
        >
          <button
            ref={btnRef}
            type="button"
            className="nv-btn"
            aria-expanded={open}
            aria-controls={subId}
            onClick={() => {
              setFocusIdx(null);
              setOpen((o) => !o);
            }}
            onKeyDown={onBtnKey}
          >
            Products
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
              <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
          <ul id={subId} className="nv-sub" hidden={!open}>
            {LINKS.map((l, i) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  ref={(el) => {
                    linkRefs.current[i] = el;
                  }}
                  onKeyDown={(e) => onSubKey(e, i)}
                  onClick={() => close(false)}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </li>
        <li>
          <a href="#about">About</a>
        </li>
      </ul>
    </nav>
  );
}
