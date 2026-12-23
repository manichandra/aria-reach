import React, { useId, useRef, useState } from "react";

export default function FileDropzone() {
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();

  const accept = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setFiles([list[0]]);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    accept(e.dataTransfer.files);
  };

  const formatSize = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`);

  return (
    <div className="fd-root">
      <style>{css}</style>
      <div
        className={dragging ? "fd-zone fd-drag" : "fd-zone"}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M12 16V4M7 9l5-5 5 5M4 20h16" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <button
          type="button"
          className="fd-btn"
          aria-describedby={hintId}
          onClick={() => inputRef.current?.click()}
        >
          Choose a file
        </button>
        <p id={hintId} className="fd-hint">or drag and drop a file here</p>
        <input
          ref={inputRef}
          type="file"
          className="fd-input"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            accept(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      <h2 className="fd-heading">Chosen file</h2>
      {files.length === 0 ? (
        <p className="fd-empty" role="status">No file chosen</p>
      ) : (
        <ul className="fd-list" role="status">
          {files.map((f) => (
            <li key={f.name}>
              {f.name} ({formatSize(f.size)})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const css = `
.fd-root { max-width: 360px; color: #111827; }
.fd-zone { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 24px; border: 2px dashed #4b5563; border-radius: 10px; background: #f9fafb; text-align: center; }
.fd-drag { border-color: #1d4ed8; background: #dbeafe; }
.fd-btn { font: inherit; padding: 8px 16px; border: 0; border-radius: 6px; background: #1d4ed8; color: #fff; cursor: pointer; }
.fd-btn:focus-visible { outline: 3px solid #111827; outline-offset: 2px; }
.fd-hint { margin: 0; color: #374151; }
.fd-input { display: none; }
.fd-heading { font-size: 1rem; margin: 16px 0 6px; }
.fd-empty { margin: 0; color: #374151; }
.fd-list { margin: 0; padding-left: 20px; }
`;
