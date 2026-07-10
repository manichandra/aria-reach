import React, { useState } from 'react';

type Option = { id: number; label: string };

export function GoodWidget({ options, rest }: { options: Option[]; rest: object }) {
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);
  return (
    <>
      <nav aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">›</span>
        <a href="/products">Products</a>
      </nav>
      <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16">
        <path d="M0 0h16v16z" />
      </svg>
      <div aria-live="polite">Saved</div>
      <button aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        Font
      </button>
      <div role="listbox" aria-label="Fonts">
        {options.map((o, i) => (
          <div key={o.id} role="option" aria-selected={i === sel} onClick={() => setSel(i)}>
            {o.label}
          </div>
        ))}
      </div>
      <div role="option" {...rest}>
        Spread may supply aria-selected
      </div>
      <MenuGlyph />
    </>
  );
}

function MenuGlyph() {
  return <span aria-hidden="true">•</span>;
}

// projection: options arrive via spread props (children), like Mantine's ComboboxOptions
export function ProjectedListbox(props: object) {
  return <div role="listbox" aria-label="Projected" {...props} />;
}
