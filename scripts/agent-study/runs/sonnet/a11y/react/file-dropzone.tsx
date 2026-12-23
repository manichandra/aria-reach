import React, { useId, useRef, useState } from "react";

const css = `
.fd{max-width:420px;color:#1a1a1a}
.fd-zone{border:3px dashed #1a1a1a;border-radius:8px;padding:32px 16px;text-align:center;background:#fff;cursor:pointer}
.fd-zone.drag{background:#e3edff;border-color:#0050d0}
.fd-zone:focus-within{outline:3px solid #0050d0;outline-offset:3px}
.fd-btn{font:inherit;padding:8px 16px;border:2px solid #0050d0;background:#0050d0;color:#fff;border-radius:4px;cursor:pointer;margin-top:8px}
.fd-btn:focus-visible{outline:3px solid #1a1a1a;outline-offset:2px}
.fd-input{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden}
.fd ul{padding-left:20px}
`;

const fmtSize = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`);

export default function FileDropzone() {
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [msg, setMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const base = useId();

  const accept = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    setFile(f);
    setMsg(`File ${f.name} selected.`);
  };

  return (
    <div className="fd">
      <style>{css}</style>
      <div
        className={`fd-zone${drag ? " drag" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragEnter={(e) => { e.preventDefault(); setDrag(true); }}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          accept(e.dataTransfer.files);
        }}
      >
        <p id={`${base}-t`} style={{ margin: 0 }}>Drag and drop a file here, or</p>
        <button
          type="button"
          className="fd-btn"
          aria-describedby={`${base}-t`}
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
        >
          Choose a file
        </button>
        <input
          ref={inputRef}
          id={`${base}-i`}
          type="file"
          className="fd-input"
          tabIndex={-1}
          aria-hidden="true"
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            accept(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      <h2 style={{ fontSize: "1rem", marginTop: 16 }}>Selected file</h2>
      {file ? (
        <ul aria-label="Selected files">
          <li>
            {file.name} ({fmtSize(file.size)})
          </li>
        </ul>
      ) : (
        <p>No file chosen.</p>
      )}
      <div role="status" aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        {msg}
      </div>
    </div>
  );
}
