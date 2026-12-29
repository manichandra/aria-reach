import React, { useEffect, useId, useRef, useState } from 'react';

const ITEMS = ['Edit', 'Duplicate', 'Delete'];

const css = `
.wrap{position:relative;display:inline-block;font-family:system-ui,sans-serif}
.mb{font:inherit;min-height:44px;padding:8px 16px;border:2px solid #595959;border-radius:4px;background:#fff;color:#1a1a1a;cursor:pointer}
.mb:focus-visible,.mi:focus-visible{outline:3px solid #005fcc;outline-offset:2px}
.menu{position:absolute;top:100%;left:0;margin:4px 0 0;padding:4px 0;list-style:none;background:#fff;border:1px solid #767676;border-radius:4px;min-width:180px;box-shadow:0 4px 12px rgba(0,0,0,.2);z-index:10}
.mi{display:block;width:100%;text-align:left;font:inherit;padding:10px 16px;min-height:44px;border:0;background:none;color:#1a1a1a;cursor:pointer}
.mi:hover,.mi:focus{background:#e8f0fe}
.mi.danger{color:#b00020}
.status{font-family:system-ui,sans-serif;margin-top:12px}
`;

export default function MenuButton() {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [status, setStatus] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const btnId = useId();
  const menuId = useId();

  // Move DOM focus to the active menu item whenever the menu opens or the active item changes.
  useEffect(() => {
    if (open) itemRefs.current[activeIndex]?.focus();
  }, [open, activeIndex]);

  // Close when the user clicks outside the menu button and menu.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const openMenu = (index: number) => {
    setActiveIndex(index);
    setOpen(true);
  };

  const closeMenu = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) btnRef.current?.focus();
  };

  const choose = (label: string) => {
    setStatus(`${label} selected.`);
    closeMenu(true);
  };

  const onButtonKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    // Enter and Space produce a click event, which is handled by onClick below.
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      openMenu(0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      openMenu(ITEMS.length - 1);
    }
  };

  const onItemKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((i + 1) % ITEMS.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((i - 1 + ITEMS.length) % ITEMS.length);
        break;
      case 'Home':
        e.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setActiveIndex(ITEMS.length - 1);
        break;
      case 'Escape':
        e.preventDefault();
        closeMenu(true);
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="wrap" ref={wrapRef}>
        <button
          ref={btnRef}
          id={btnId}
          type="button"
          className="mb"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => (open ? closeMenu(true) : openMenu(0))}
          onKeyDown={onButtonKeyDown}
        >
          More actions
        </button>

        {open && (
          <ul id={menuId} role="menu" aria-labelledby={btnId} className="menu">
            {ITEMS.map((label, i) => (
              <li role="none" key={label}>
                <button
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  className={`mi${label === 'Delete' ? ' danger' : ''}`}
                  onClick={() => choose(label)}
                  onKeyDown={(e) => onItemKeyDown(e, i)}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="status" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
