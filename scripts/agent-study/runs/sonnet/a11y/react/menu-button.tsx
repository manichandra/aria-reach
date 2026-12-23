import React, { useEffect, useId, useRef, useState } from "react";

const css = `
.mb-wrap{position:relative;display:inline-block}
.mb-btn{font:inherit;padding:8px 14px;border:2px solid #1a1a1a;background:#fff;color:#1a1a1a;border-radius:4px;cursor:pointer;display:inline-flex;gap:8px;align-items:center}
.mb-menu{position:absolute;top:100%;left:0;margin:4px 0 0;padding:4px 0;list-style:none;background:#fff;color:#1a1a1a;border:1px solid #1a1a1a;border-radius:4px;min-width:160px;box-shadow:0 4px 12px rgba(0,0,0,.25);z-index:10}
.mb-menu[hidden]{display:none}
.mb-item{padding:8px 16px;cursor:pointer}
.mb-item:focus,.mb-item.active{background:#0050d0;color:#fff;outline:none}
.mb-btn:focus-visible{outline:3px solid #0050d0;outline-offset:2px}
`;

const ITEMS = ["Edit", "Duplicate", "Delete"];

export default function MenuButton() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [msg, setMsg] = useState("");
  const btnRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const btnId = useId();

  useEffect(() => {
    if (open) itemRefs.current[active]?.focus();
  }, [open, active]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const openAt = (i: number) => {
    setActive(i);
    setOpen(true);
  };

  const closeMenu = (refocus = true) => {
    setOpen(false);
    if (refocus) btnRef.current?.focus();
  };

  const choose = (i: number) => {
    setMsg(`${ITEMS[i]} selected`);
    closeMenu();
  };

  const onBtnKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openAt(0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openAt(ITEMS.length - 1);
    }
  };

  const onMenuKey = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((active + 1) % ITEMS.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((active - 1 + ITEMS.length) % ITEMS.length);
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(ITEMS.length - 1);
        break;
      case "Escape":
        e.preventDefault();
        closeMenu();
        break;
      case "Tab":
        closeMenu(false);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      default: {
        if (e.key.length === 1) {
          const idx = ITEMS.findIndex((t) => t.toLowerCase().startsWith(e.key.toLowerCase()));
          if (idx >= 0) setActive(idx);
        }
      }
    }
  };

  return (
    <div className="mb-wrap" ref={wrapRef}>
      <style>{css}</style>
      <button
        ref={btnRef}
        id={btnId}
        className="mb-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => (open ? closeMenu(false) : openAt(0))}
        onKeyDown={onBtnKey}
      >
        More actions
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      <ul id={menuId} role="menu" aria-labelledby={btnId} className="mb-menu" hidden={!open} onKeyDown={onMenuKey}>
        {ITEMS.map((label, i) => (
          <li
            key={label}
            role="menuitem"
            tabIndex={-1}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="mb-item"
            onClick={() => choose(i)}
            onMouseEnter={() => setActive(i)}
          >
            {label}
          </li>
        ))}
      </ul>
      <p role="status">{msg}</p>
    </div>
  );
}
