import React, { useId, useRef, useState } from 'react';

const TABS = [
  { id: 'overview', label: 'Overview', content: 'A summary of the item, its current status, and key metrics.' },
  { id: 'details', label: 'Details', content: 'Detailed specifications, the owner, and configuration values.' },
  { id: 'history', label: 'History', content: 'A log of changes made to this item, newest first.' },
];

const css = `
.tabs{font-family:system-ui,sans-serif;max-width:600px}
.tablist{display:flex;gap:4px;border-bottom:2px solid #767676}
.tab{font:inherit;min-height:44px;padding:10px 16px;border:2px solid transparent;border-bottom:none;border-radius:4px 4px 0 0;background:none;color:#444;cursor:pointer}
.tab[aria-selected="true"]{color:#1a1a1a;font-weight:600;background:#fff;border-color:#767676 #767676 #fff;margin-bottom:-2px}
.tab:focus-visible{outline:3px solid #005fcc;outline-offset:-3px}
.panel{padding:16px;color:#1a1a1a;line-height:1.5}
.panel:focus-visible{outline:3px solid #005fcc;outline-offset:2px}
`;

export default function Tabs() {
  const [selected, setSelected] = useState(0);
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectAndFocus = (i: number) => {
    setSelected(i);
    tabRefs.current[i]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;

    if (next !== null) {
      e.preventDefault();
      selectAndFocus(next);
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="tabs">
        <div role="tablist" aria-label="Item information" className="tablist">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              id={`${baseId}-tab-${t.id}`}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              className="tab"
              aria-selected={selected === i}
              aria-controls={`${baseId}-panel-${t.id}`}
              tabIndex={selected === i ? 0 : -1}
              onClick={() => setSelected(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {TABS.map((t, i) => (
          <div
            key={t.id}
            id={`${baseId}-panel-${t.id}`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${t.id}`}
            tabIndex={0}
            className="panel"
            hidden={selected !== i}
          >
            <p>{t.content}</p>
          </div>
        ))}
      </div>
    </>
  );
}
