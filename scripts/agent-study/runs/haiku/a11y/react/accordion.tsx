import React, { useId, useRef, useState } from 'react';

const FAQS = [
  {
    q: 'How do I reset my password?',
    a: 'Choose "Forgot password" on the sign-in page and follow the link sent to your email address.',
  },
  {
    q: 'Can I change my billing date?',
    a: 'Yes. Open Account settings, select Billing, and choose a new date within the next 30 days.',
  },
  {
    q: 'Where can I download my invoices?',
    a: 'All invoices are listed under Billing history. Each one can be downloaded as a PDF.',
  },
];

const css = `
.acc{font-family:system-ui,sans-serif;max-width:640px;color:#1a1a1a}
.acc h2{font-size:1.5rem;margin:0 0 12px}
.item{border-bottom:1px solid #767676}
.hd{margin:0;font-size:1rem}
.trig{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;padding:14px 4px;border:0;background:none;font:inherit;font-weight:600;color:#1a1a1a;text-align:left;cursor:pointer}
.trig:focus-visible{outline:3px solid #005fcc;outline-offset:-3px}
.chev{flex-shrink:0;transition:transform .2s}
.chev.up{transform:rotate(180deg)}
.panel{padding:0 4px 16px;line-height:1.5}
.panel p{margin:0}
`;

export default function Accordion() {
  const [expanded, setExpanded] = useState<boolean[]>(FAQS.map(() => false));
  const baseId = useId();
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggle = (i: number) =>
    setExpanded((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  // Optional keyboard navigation between headers, per the WAI-ARIA accordion pattern.
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next: number | null = null;
    if (e.key === 'ArrowDown') next = (i + 1) % FAQS.length;
    else if (e.key === 'ArrowUp') next = (i - 1 + FAQS.length) % FAQS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = FAQS.length - 1;

    if (next !== null) {
      e.preventDefault();
      triggerRefs.current[next]?.focus();
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="acc">
        <h2>Frequently asked questions</h2>
        {FAQS.map((item, i) => {
          const isOpen = expanded[i];
          const triggerId = `${baseId}-trigger-${i}`;
          const panelId = `${baseId}-panel-${i}`;
          return (
            <div className="item" key={triggerId}>
              <h3 className="hd">
                <button
                  ref={(el) => {
                    triggerRefs.current[i] = el;
                  }}
                  id={triggerId}
                  type="button"
                  className="trig"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                >
                  <span>{item.q}</span>
                  <svg
                    className={`chev${isOpen ? ' up' : ''}`}
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      d="M6 9l6 6 6-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className="panel"
                hidden={!isOpen}
              >
                <p>{item.a}</p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
