import React, { useId, useState } from "react";

const FAQS = [
  {
    question: "How long does shipping take?",
    answer: "Standard shipping takes 3 to 5 business days. Expedited options are available at checkout.",
  },
  {
    question: "Can I return an item?",
    answer: "Yes. Items may be returned within 30 days of delivery in their original condition.",
  },
  {
    question: "Do you offer international delivery?",
    answer: "We currently ship to the United States, Canada, and the United Kingdom.",
  },
];

const styles: Record<string, React.CSSProperties> = {
  root: { fontFamily: "system-ui, sans-serif", maxWidth: 560, border: "1px solid #dfe1e2", borderRadius: 6 },
  item: { borderTop: "1px solid #dfe1e2" },
  heading: { margin: 0, fontSize: 16 },
  trigger: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    padding: "14px 16px",
    border: "none",
    background: "#ffffff",
    color: "#1a1a1a",
    textAlign: "left",
    cursor: "pointer",
    font: "inherit",
    fontWeight: 600,
  },
  chevron: { transition: "transform 0.2s ease", flexShrink: 0, marginLeft: 12 },
  panel: { padding: "0 16px 14px", lineHeight: 1.5, color: "#333333" },
};

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{ ...styles.chevron, transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export default function Accordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const baseId = useId();

  return (
    <div style={styles.root}>
      {FAQS.map((faq, index) => {
        const isExpanded = openIndex === index;
        const triggerId = `${baseId}-trigger-${index}`;
        const panelId = `${baseId}-panel-${index}`;
        return (
          <div key={faq.question} style={{ ...styles.item, ...(index === 0 ? { borderTop: "none" } : {}) }}>
            <h3 style={styles.heading}>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isExpanded}
                aria-controls={panelId}
                style={styles.trigger}
                onClick={() => setOpenIndex(isExpanded ? null : index)}
              >
                <span>{faq.question}</span>
                <ChevronIcon expanded={isExpanded} />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              hidden={!isExpanded}
              style={styles.panel}
            >
              {faq.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
