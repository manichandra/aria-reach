import React, { useEffect, useId, useRef, useState } from "react";

const ITEMS = ["Edit", "Duplicate", "Delete"] as const;

const styles: Record<string, React.CSSProperties> = {
  wrapper: { position: "relative", display: "inline-block", fontFamily: "system-ui, sans-serif" },
  button: {
    padding: "8px 14px",
    borderRadius: 6,
    border: "1px solid #767676",
    background: "#ffffff",
    color: "#1a1a1a",
    cursor: "pointer",
    font: "inherit",
  },
  menu: {
    position: "absolute",
    top: "calc(100% + 4px)",
    left: 0,
    minWidth: 160,
    margin: 0,
    padding: 4,
    listStyle: "none",
    background: "#ffffff",
    border: "1px solid #c6c6c6",
    borderRadius: 6,
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
    zIndex: 10,
  },
  item: {
    display: "block",
    width: "100%",
    padding: "8px 12px",
    border: "none",
    background: "transparent",
    textAlign: "left",
    color: "#1a1a1a",
    cursor: "pointer",
    font: "inherit",
    borderRadius: 4,
  },
};

export default function MenuButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lastAction, setLastAction] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();

  useEffect(() => {
    if (isOpen) {
      itemRefs.current[activeIndex]?.focus();
    }
  }, [isOpen, activeIndex]);

  useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [isOpen]);

  const closeMenu = (returnFocus: boolean) => {
    setIsOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };

  const choose = (item: string) => {
    setLastAction(item);
    closeMenu(true);
  };

  const openMenu = (index: number) => {
    setActiveIndex(index);
    setIsOpen(true);
  };

  const handleButtonKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openMenu(0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu(ITEMS.length - 1);
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((i) => (i + 1) % ITEMS.length);
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((i) => (i - 1 + ITEMS.length) % ITEMS.length);
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(ITEMS.length - 1);
        break;
      case "Escape":
        event.preventDefault();
        closeMenu(true);
        break;
      case "Tab":
        closeMenu(false);
        break;
      default:
        break;
    }
  };

  return (
    <div ref={wrapperRef} style={styles.wrapper}>
      <button
        ref={buttonRef}
        type="button"
        style={styles.button}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => (isOpen ? closeMenu(false) : openMenu(0))}
        onKeyDown={handleButtonKeyDown}
      >
        More actions
      </button>

      {isOpen && (
        <ul
          id={menuId}
          role="menu"
          aria-label="More actions"
          style={styles.menu}
          onKeyDown={handleMenuKeyDown}
        >
          {ITEMS.map((item, index) => (
            <li key={item} role="none">
              <button
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                type="button"
                role="menuitem"
                tabIndex={index === activeIndex ? 0 : -1}
                style={styles.item}
                onClick={() => choose(item)}
                onMouseEnter={() => setActiveIndex(index)}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      )}

      {lastAction && (
        <p role="status" style={{ fontSize: 13, margin: "8px 0 0" }}>
          Selected: {lastAction}
        </p>
      )}
    </div>
  );
}
