import React, { useEffect, useRef, useState } from "react";

const ITEMS = ["Edit", "Duplicate", "Delete"];

export default function MenuButton() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [last, setLast] = useState<string | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (open) itemRefs.current[active]?.focus();
  }, [open, active]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    btnRef.current?.focus();
  };

  const onMenuKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % ITEMS.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + ITEMS.length) % ITEMS.length); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(ITEMS.length - 1); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") { setOpen(false); }
  };

  return (
    <div ref={wrapRef} style={styles.wrap}>
      <button
        ref={btnRef}
        id="mb-button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="mb-menu"
        style={styles.button}
        onClick={() => { setActive(0); setOpen((o) => !o); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive(0); setOpen(true); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive(ITEMS.length - 1); setOpen(true); }
        }}
      >
        More actions
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" style={{ marginLeft: 6 }}>
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div id="mb-menu" role="menu" aria-labelledby="mb-button" style={styles.menu} onKeyDown={onMenuKey}>
          {ITEMS.map((item, i) => (
            <button
              key={item}
              ref={(el) => { itemRefs.current[i] = el; }}
              role="menuitem"
              tabIndex={i === active ? 0 : -1}
              style={{ ...styles.item, ...(i === active ? styles.itemActive : {}), ...(item === "Delete" ? { color: "#c62828" } : {}) }}
              onMouseEnter={() => setActive(i)}
              onClick={() => { setLast(item); close(); }}
            >
              {item}
            </button>
          ))}
        </div>
      )}
      <p aria-live="polite" style={{ fontSize: 13, color: "#555" }}>{last ? `Selected: ${last}` : ""}</p>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrap: { position: "relative", display: "inline-block", fontFamily: "system-ui, sans-serif", padding: 24 },
  button: {
    display: "inline-flex", alignItems: "center", padding: "8px 14px", fontSize: 14,
    border: "1px solid #bbb", borderRadius: 6, background: "#fff", cursor: "pointer",
  },
  menu: {
    position: "absolute", top: 64, left: 24, minWidth: 160, background: "#fff",
    border: "1px solid #ddd", borderRadius: 6, boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
    padding: 4, display: "flex", flexDirection: "column", zIndex: 10,
  },
  item: {
    textAlign: "left", background: "transparent", border: "none", padding: "8px 12px",
    fontSize: 14, borderRadius: 4, cursor: "pointer",
  },
  itemActive: { background: "#eef2ff" },
};
