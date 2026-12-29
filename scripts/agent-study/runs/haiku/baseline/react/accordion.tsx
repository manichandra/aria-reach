import React, { useState } from "react";

const FAQS = [
  {
    question: "How do I reset my password?",
    answer:
      "Select 'Forgot password' on the sign-in page and follow the link sent to your email address.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept all major credit cards, PayPal, and bank transfers for annual plans.",
  },
  {
    question: "Can I cancel my subscription at any time?",
    answer:
      "Yes. Cancel from your account settings at any time. Access continues until the end of the billing period.",
  },
];

const styles: Record<string, React.CSSProperties> = {
  root: { fontFamily: "system-ui, sans-serif", maxWidth: 560, border: "1px solid #ddd", borderRadius: 8 },
  item: { borderTop: "1px solid #ddd" },
  header: {
    width: "100%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 20px",
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 16,
    fontWeight: 600,
    textAlign: "left",
    color: "#222",
  },
  icon: { fontSize: 18, transition: "transform 0.2s", marginLeft: 12 },
  panel: { padding: "0 20px 16px", fontSize: 15, lineHeight: 1.6, color: "#444" },
};

export default function Accordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div style={styles.root}>
      {FAQS.map((faq, i) => {
        const isOpen = openIndex === i;
        return (
          <div key={faq.question} style={i === 0 ? undefined : styles.item}>
            <h3 style={{ margin: 0 }}>
              <button
                id={`faq-header-${i}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                style={styles.header}
                onClick={() => setOpenIndex(isOpen ? null : i)}
              >
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  style={{ ...styles.icon, transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                >
                  ▾
                </span>
              </button>
            </h3>
            {isOpen && (
              <div
                id={`faq-panel-${i}`}
                role="region"
                aria-labelledby={`faq-header-${i}`}
                style={styles.panel}
              >
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
