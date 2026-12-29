import React, { useState } from "react";

const FAQ = [
  { q: "How do I reset my password?", a: "Use the 'Forgot password' link on the sign-in page and follow the emailed instructions." },
  { q: "Can I change my subscription plan?", a: "Yes. Go to Billing in your account settings and choose a new plan at any time." },
  { q: "How do I contact support?", a: "Email support@example.com or use the chat widget; we reply within one business day." },
];

export default function Accordion() {
  const [open, setOpen] = useState<Set<number>>(new Set());

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 480, padding: 24 }}>
      <h2 style={{ marginTop: 0 }}>FAQ</h2>
      {FAQ.map((item, i) => {
        const isOpen = open.has(i);
        return (
          <div key={i} style={{ borderBottom: "1px solid #ddd" }}>
            <h3 style={{ margin: 0 }}>
              <button
                id={`acc-btn-${i}`}
                aria-expanded={isOpen}
                aria-controls={`acc-panel-${i}`}
                onClick={() => toggle(i)}
                style={{
                  width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "14px 4px", background: "none", border: "none", fontSize: 16,
                  textAlign: "left", cursor: "pointer",
                }}
              >
                {item.q}
                <svg
                  width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"
                  style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s", flexShrink: 0 }}
                >
                  <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </h3>
            <div
              id={`acc-panel-${i}`}
              role="region"
              aria-labelledby={`acc-btn-${i}`}
              hidden={!isOpen}
              style={{ padding: "0 4px 14px", color: "#444", lineHeight: 1.5 }}
            >
              {item.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}
