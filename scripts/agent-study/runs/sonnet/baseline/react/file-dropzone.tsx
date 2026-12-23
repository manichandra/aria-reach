import React, { useRef, useState } from "react";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileDropzone() {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = (files: FileList | null) => {
    if (files && files.length > 0) setFile(files[0]);
  };

  const openPicker = () => inputRef.current?.click();

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24, maxWidth: 400 }}>
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload a file: drag and drop or press Enter to choose"
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPicker(); }
        }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pick(e.dataTransfer.files);
        }}
        style={{
          border: `2px dashed ${dragging ? "#2563eb" : "#9ca3af"}`, borderRadius: 10, padding: 32, textAlign: "center",
          background: dragging ? "#eff6ff" : "#fafafa", cursor: "pointer", transition: "background 0.15s, border-color 0.15s",
        }}
      >
        <svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true" style={{ color: "#6b7280" }}>
          <path d="M12 16V4m0 0L7 9m5-5l5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p style={{ margin: "8px 0 0", fontSize: 14 }}>
          <strong>Click to choose</strong> or drag and drop a file here
        </p>
        <input ref={inputRef} type="file" hidden onChange={(e) => pick(e.target.files)} />
      </div>
      <div aria-live="polite" style={{ marginTop: 12 }}>
        {file ? (
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            <li style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", border: "1px solid #e5e7eb", borderRadius: 6, fontSize: 14 }}>
              <span>{file.name} <span style={{ color: "#6b7280" }}>({formatSize(file.size)})</span></span>
              <button
                aria-label={`Remove ${file.name}`}
                onClick={() => { setFile(null); if (inputRef.current) inputRef.current.value = ""; }}
                style={{ background: "none", border: "none", cursor: "pointer", display: "inline-flex", padding: 2 }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          </ul>
        ) : (
          <p style={{ fontSize: 13, color: "#6b7280", margin: 0 }}>No file selected</p>
        )}
      </div>
    </div>
  );
}
