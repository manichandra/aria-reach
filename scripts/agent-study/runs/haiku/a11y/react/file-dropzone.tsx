import React, { useId, useRef, useState } from 'react';

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED_RE = /\.(pdf|png|jpe?g)$/i;

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const css = `
.dz{font-family:system-ui,sans-serif;color:#1a1a1a;max-width:420px}
.zone{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:160px;padding:24px;box-sizing:border-box;border:2px dashed #595959;border-radius:8px;background:#fafafa;text-align:center;cursor:pointer}
.zone.over{background:#e8f0fe;border-color:#0b5394}
.zone:focus-within{outline:3px solid #005fcc;outline-offset:2px}
.link{color:#0b5394;text-decoration:underline;font-weight:600}
.hint{font-size:.875rem;color:#444}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.files{list-style:none;margin:12px 0 0;padding:0}
.files li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid #b0b0b0}
.remove{min-height:44px;min-width:44px;padding:0 12px;font:inherit;border:2px solid #595959;border-radius:4px;background:#fff;color:#1a1a1a;cursor:pointer}
.remove:focus-visible{outline:3px solid #005fcc;outline-offset:2px}
.err{margin:8px 0 0;color:#b00020;font-weight:600}
`;

export default function FileDropzone() {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const inputId = `${baseId}-input`;
  const hintId = `${baseId}-hint`;

  const acceptFiles = (list: FileList | null) => {
    const f = list?.[0];
    if (!f) return;
    if (!ACCEPTED_RE.test(f.name)) {
      setError(`${f.name} is not a supported type. Use PDF, PNG, or JPG.`);
      return;
    }
    if (f.size > MAX_BYTES) {
      setError(`${f.name} is larger than 10 MB.`);
      return;
    }
    setError('');
    setFile(f);
  };

  const removeFile = () => {
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <>
      <style>{css}</style>
      <div className="dz">
        {/* A real file input keeps keyboard and screen reader support; drag and drop is layered on the label. */}
        <label
          htmlFor={inputId}
          className={`zone${dragging ? ' over' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            acceptFiles(e.dataTransfer.files);
          }}
        >
          <svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true" focusable="false">
            <path
              d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>
            Drag a file here, or <span className="link">choose a file</span>
          </span>
          <span id={hintId} className="hint">
            PDF, PNG, or JPG up to 10 MB
          </span>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            className="sr"
            accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
            aria-describedby={hintId}
            onChange={(e) => acceptFiles(e.target.files)}
          />
        </label>

        {error && (
          <p className="err" role="alert">
            {error}
          </p>
        )}

        <div role="status" aria-live="polite" className="sr">
          {file ? `${file.name} selected.` : ''}
        </div>

        {file && (
          <ul className="files" aria-label="Chosen file">
            <li>
              <span>
                {file.name} <span className="hint">({formatSize(file.size)})</span>
              </span>
              <button type="button" className="remove" aria-label={`Remove ${file.name}`} onClick={removeFile}>
                Remove
              </button>
            </li>
          </ul>
        )}
      </div>
    </>
  );
}
