import React, { useEffect, useId, useRef, useState } from "react";

const ITEMS = ["Edit", "Duplicate", "Delete"];

export default function MenuButton() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [last, setLast] = useState("");
  const btnRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (open) itemRefs.current[active]?.focus();
  }, [open, active]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const closeAndFocus = () => {
    setOpen(false);
    btnRef.current?.focus();
  };

  const onButtonKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive(e.key === "ArrowDown" ? 0 : ITEMS.length - 1);
      setOpen(true);
    }
  };

  const onMenuKey = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => (a + 1) % ITEMS.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => (a - 1 + ITEMS.length) % ITEMS.length);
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
        closeAndFocus();
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  return (
    <div ref={wrapRef} className="mb-wrap">
      <style>{css}</style>
      <button
        ref={btnRef}
        type="button"
        className="mb-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => {
          setActive(0);
          setOpen((o) => !o);
        }}
        onKeyDown={onButtonKey}
      >
        More actions
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      {open && (
        <div id={menuId} role="menu" aria-label="More actions" className="mb-menu" onKeyDown={onMenuKey}>
          {ITEMS.map((item, i) => (
            <button
              key={item}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              type="button"
              role="menuitem"
              tabIndex={i === active ? 0 : -1}
              className="mb-item"
              onClick={() => {
                setLast(item);
                closeAndFocus();
              }}
            >
              {item}
            </button>
          ))}
        </div>
      )}
      <p role="status" className="mb-status">{last ? `${last} selected` : ""}</p>
    </div>
  );
}

const css = `
.mb-wrap { position: relative; display: inline-block; }
.mb-trigger { display: inline-flex; align-items: center; gap: 8px; font: inherit; padding: 8px 14px; border: 1px solid #4b5563; border-radius: 6px; background: #fff; color: #111827; cursor: pointer; }
.mb-trigger:focus-visible, .mb-item:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.mb-menu { position: absolute; top: 100%; left: 0; margin-top: 4px; min-width: 160px; background: #fff; border: 1px solid #9ca3af; border-radius: 6px; padding: 4px; box-shadow: 0 6px 18px rgba(0,0,0,0.15); display: flex; flex-direction: column; z-index: 10; }
.mb-item { text-align: left; font: inherit; padding: 8px 12px; border: 0; background: transparent; color: #111827; border-radius: 4px; cursor: pointer; }
.mb-item:hover { background: #e5e7eb; }
.mb-status { margin: 8px 0 0; min-height: 1.2em; color: #374151; }
`;
