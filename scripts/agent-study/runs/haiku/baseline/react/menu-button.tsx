import React, { useEffect, useRef, useState } from "react";

const styles: Record<string, React.CSSProperties> = {
  wrapper: { position: "relative", display: "inline-block", fontFamily: "system-ui, sans-serif" },
  button: {
    padding: "8px 14px",
    borderRadius: 6,
    border: "1px solid #bbb",
    background: "#fff",
    cursor: "pointer",
    fontSize: 14,
  },
  menu: {
    position: "absolute",
    top: "calc(100% + 4px)",
    left: 0,
    minWidth: 160,
    margin: 0,
    padding: 4,
    listStyle: "none",
    background: "#fff",
    border: "1px solid #ddd",
    borderRadius: 6,
    boxShadow: "0 6px 16px rgba(0,0,0,0.15)",
    zIndex: 100,
  },
  item: {
    display: "block",
    width: "100%",
    padding: "8px 12px",
    textAlign: "left",
    background: "none",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
    fontSize: 14,
    color: "#222",
  },
  danger: { color: "#c62828" },
};

const ITEMS = [
  { label: "Edit", action: "edit" },
  { label: "Duplicate", action: "duplicate" },
  { label: "Delete", action: "delete", danger: true },
];

export default function MenuButton() {
  const [open, setOpen] = useState(false);
  const [lastAction, setLastAction] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[0]?.focus();
    const onDown = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const choose = (action: string) => {
    setLastAction(action);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onMenuKey = (e: React.KeyboardEvent, index: number) => {
    const last = ITEMS.length - 1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      itemRefs.current[index === last ? 0 : index + 1]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      itemRefs.current[index === 0 ? last : index - 1]?.focus();
    } else if (e.key === "Escape") {
      setOpen(false);
      buttonRef.current?.focus();
    }
  };

  return (
    <div ref={wrapperRef} style={styles.wrapper}>
      <button
        ref={buttonRef}
        style={styles.button}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        More actions ▾
      </button>

      {open && (
        <ul role="menu" style={styles.menu}>
          {ITEMS.map((item, i) => (
            <li key={item.action} role="none">
              <button
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                role="menuitem"
                tabIndex={-1}
                style={{ ...styles.item, ...(item.danger ? styles.danger : {}) }}
                onClick={() => choose(item.action)}
                onKeyDown={(e) => onMenuKey(e, i)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}

      {lastAction && !open && (
        <span style={{ marginLeft: 12, fontSize: 13, color: "#555" }}>
          Selected: {lastAction}
        </span>
      )}
    </div>
  );
}
