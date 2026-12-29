import React, { useId, useMemo, useState } from 'react';

const STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California',
  'Colorado', 'Connecticut', 'Delaware', 'Florida', 'Georgia',
  'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
  'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland',
];

const css = `
.cb-wrap{position:relative;display:inline-block;width:320px;font-family:system-ui,sans-serif;color:#1a1a1a}
.lbl{display:block;font-weight:600;margin-bottom:6px}
.inp{box-sizing:border-box;width:100%;min-height:44px;padding:8px 12px;font:inherit;border:2px solid #595959;border-radius:4px;background:#fff;color:#1a1a1a}
.inp:focus-visible{outline:3px solid #005fcc;outline-offset:2px}
.lb{position:absolute;top:100%;left:0;right:0;margin:4px 0 0;padding:4px 0;list-style:none;max-height:260px;overflow:auto;background:#fff;border:1px solid #767676;border-radius:4px;box-shadow:0 4px 12px rgba(0,0,0,.2);z-index:10}
.opt{min-height:44px;display:flex;align-items:center;padding:0 12px;cursor:pointer}
.opt[aria-selected="true"]{background:#0b5394;color:#fff}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.picked{margin-top:12px}
`;

export default function StateCombobox() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [selected, setSelected] = useState<string | null>(null);
  const baseId = useId();
  const inputId = `${baseId}-input`;
  const listId = `${baseId}-list`;
  const labelId = `${baseId}-label`;

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? STATES.filter((s) => s.toLowerCase().includes(q)) : STATES;
  }, [query]);

  const showList = open && matches.length > 0;

  const choose = (state: string) => {
    setQuery(state);
    setSelected(state);
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, matches.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      if (showList && active >= 0) {
        e.preventDefault();
        choose(matches[active]);
      }
    } else if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        setOpen(false);
        setActive(-1);
      } else {
        setQuery('');
        setSelected(null);
      }
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="cb-wrap">
        <label id={labelId} htmlFor={inputId} className="lbl">
          US state
        </label>
        <input
          id={inputId}
          type="text"
          role="combobox"
          className="inp"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList && active >= 0 ? `${baseId}-opt-${active}` : undefined}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
            setSelected(null);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            setActive(-1);
          }}
          onKeyDown={onKeyDown}
        />

        {showList && (
          <ul id={listId} role="listbox" aria-labelledby={labelId} className="lb">
            {matches.map((s, i) => (
              <li
                key={s}
                id={`${baseId}-opt-${i}`}
                role="option"
                aria-selected={i === active}
                className="opt"
                // Prevent the input from blurring before the click registers.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(s)}
              >
                {s}
              </li>
            ))}
          </ul>
        )}

        <div role="status" aria-live="polite" className="sr">
          {open && (matches.length === 0
            ? 'No matching states.'
            : `${matches.length} ${matches.length === 1 ? 'state' : 'states'} available.`)}
        </div>

        {selected && <p className="picked">Selected: {selected}</p>}
      </div>
    </>
  );
}
