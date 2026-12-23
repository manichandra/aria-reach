import React, { useEffect, useId, useRef, useState } from "react";

const PRODUCT_LINKS = [
  { label: "Software", href: "#software" },
  { label: "Hardware", href: "#hardware" },
  { label: "Services", href: "#services" },
];

const styles: Record<string, React.CSSProperties> = {
  nav: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "0 16px",
    height: 56,
    background: "#1a1a1a",
    fontFamily: "system-ui, sans-serif",
  },
  brand: { color: "#ffffff", fontWeight: 700, fontSize: 18, marginRight: 24, textDecoration: "none" },
  list: { display: "flex", alignItems: "center", gap: 4, listStyle: "none", margin: 0, padding: 0 },
  topLink: { color: "#ffffff", textDecoration: "none", padding: "8px 12px", borderRadius: 4, display: "inline-block" },
  topButton: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    color: "#ffffff",
    background: "transparent",
    border: "none",
    padding: "8px 12px",
    borderRadius: 4,
    cursor: "pointer",
    font: "inherit",
  },
  item: { position: "relative" },
  submenu: {
    position: "absolute",
    top: "100%",
    left: 0,
    minWidth: 200,
    margin: 0,
    padding: 6,
    listStyle: "none",
    background: "#ffffff",
    borderRadius: 6,
    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.25)",
    zIndex: 20,
  },
  subLink: {
    display: "block",
    padding: "8px 12px",
    borderRadius: 4,
    color: "#1a1a1a",
    textDecoration: "none",
  },
};

function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.15s ease" }}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function NavSubmenu() {
  const [isOpen, setIsOpen] = useState(false);
  const itemRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const submenuId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (itemRef.current && !itemRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const handleItemBlur = (event: React.FocusEvent<HTMLLIElement>) => {
    // Close only when focus leaves the whole item, not when it moves within it.
    if (!itemRef.current?.contains(event.relatedTarget as Node | null)) {
      setIsOpen(false);
    }
  };

  return (
    <nav aria-label="Main" style={styles.nav}>
      <a href="#home" style={styles.brand}>
        Acme
      </a>
      <ul style={styles.list}>
        <li>
          <a href="#about" style={styles.topLink}>
            About
          </a>
        </li>
        <li ref={itemRef} style={styles.item} onBlur={handleItemBlur}>
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={isOpen}
            aria-controls={submenuId}
            style={styles.topButton}
            onClick={() => setIsOpen((open) => !open)}
          >
            Products
            <ChevronDownIcon open={isOpen} />
          </button>
          {isOpen && (
            <ul id={submenuId} aria-label="Products" style={styles.submenu}>
              {PRODUCT_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} style={styles.subLink}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </li>
        <li>
          <a href="#contact" style={styles.topLink}>
            Contact
          </a>
        </li>
      </ul>
    </nav>
  );
}
