import React, { useEffect, useRef, useState } from "react";

const PRODUCT_LINKS = [
  { label: "Analytics", href: "#/products/analytics" },
  { label: "Automation", href: "#/products/automation" },
  { label: "Security", href: "#/products/security" },
];

const styles: Record<string, React.CSSProperties> = {
  nav: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    padding: "0 20px",
    height: 56,
    background: "#1b2a41",
    fontFamily: "system-ui, sans-serif",
  },
  brand: { color: "#fff", fontWeight: 700, fontSize: 18, marginRight: 24, textDecoration: "none" },
  navItem: { position: "relative" },
  topButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "8px 12px",
    background: "none",
    border: "none",
    color: "#e6edf7",
    fontSize: 15,
    cursor: "pointer",
    borderRadius: 4,
  },
  topButtonOpen: { background: "rgba(255,255,255,0.12)" },
  menu: {
    position: "absolute",
    top: "100%",
    left: 0,
    minWidth: 200,
    margin: 0,
    padding: 6,
    listStyle: "none",
    background: "#fff",
    borderRadius: 6,
    boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
    zIndex: 100,
  },
  menuLink: {
    display: "block",
    padding: "9px 12px",
    borderRadius: 4,
    color: "#1b2a41",
    textDecoration: "none",
    fontSize: 15,
  },
};

export default function NavSubmenu() {
  const [open, setOpen] = useState(false);
  const itemRef = useRef<HTMLLIElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!itemRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const openMenu = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false);
      itemRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    }
  };

  return (
    <nav aria-label="Main" style={styles.nav} onKeyDown={onKeyDown}>
      <a href="#/" style={styles.brand}>
        Acme
      </a>

      <ul style={{ display: "flex", gap: 4, listStyle: "none", margin: 0, padding: 0 }}>
        <li
          ref={itemRef}
          style={styles.navItem}
          onMouseEnter={openMenu}
          onMouseLeave={scheduleClose}
        >
          <button
            aria-haspopup="true"
            aria-expanded={open}
            aria-controls="products-submenu"
            style={{ ...styles.topButton, ...(open ? styles.topButtonOpen : {}) }}
            onClick={() => setOpen((o) => !o)}
          >
            Products
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2 4 L6 8 L10 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>

          {open && (
            <ul id="products-submenu" role="menu" style={styles.menu}>
              {PRODUCT_LINKS.map((link) => (
                <li key={link.label} role="none">
                  <a
                    role="menuitem"
                    href={link.href}
                    style={styles.menuLink}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#eef3fe")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </li>

        <li>
          <a href="#/pricing" style={{ ...styles.topButton, textDecoration: "none", display: "inline-flex" }}>
            Pricing
          </a>
        </li>
        <li>
          <a href="#/about" style={{ ...styles.topButton, textDecoration: "none", display: "inline-flex" }}>
            About
          </a>
        </li>
      </ul>
    </nav>
  );
}
