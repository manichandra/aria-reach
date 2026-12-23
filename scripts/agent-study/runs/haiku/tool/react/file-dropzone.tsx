import React, { useId, useRef, useState } from "react";

const styles: Record<string, React.CSSProperties> = {
  root: { fontFamily: "system-ui, sans-serif", width: 360 },
  zone: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "32px 16px",
    border: "2px dashed #767676",
    borderRadius: 8,
    background: "#fafafa",
    color: "#1a1a1a",
    textAlign: "center",
    cursor: "pointer",
  },
  zoneActive: { borderColor: "#1a4f9c", background: "#e7f0fd" },
  zoneFocus: { outline: "3px solid #2491ff", outlineOffset: 2 },
  hiddenInput: {
    position: "absolute",
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    border: 0,
  },
  chooseLink: { color: "#1a4f9c", textDecoration: "underline", fontWeight: 600 },
  hint: { fontSize: 13, color: "#565c65", margin: 0 },
  fileList: { listStyle: "none", margin: "12px 0 0", padding: 0 },
  fileItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 12px",
    border: "1px solid #dfe1e2",
    borderRadius: 4,
    fontSize: 14,
  },
  remove: {
    border: "none",
    background: "transparent",
    color: "#b00020",
    cursor: "pointer",
    font: "inherit",
    padding: 4,
  },
  error: { color: "#b00020", fontSize: 14, marginTop: 10 },
};

const ACCEPTED_TYPES = ["application/pdf", "image/png", "image/jpeg"];
const MAX_BYTES = 10 * 1024 * 1024;

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileDropzone() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const inputId = `${baseId}-file`;
  const errorId = `${baseId}-error`;

  const acceptFile = (candidate: File | undefined) => {
    if (!candidate) return;
    if (!ACCEPTED_TYPES.includes(candidate.type)) {
      setError("That file type is not supported. Use PDF, PNG or JPEG.");
      return;
    }
    if (candidate.size > MAX_BYTES) {
      setError("That file is larger than 10 MB.");
      return;
    }
    setError(null);
    setFile(candidate);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    acceptFile(event.dataTransfer.files[0]);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  const removeFile = () => {
    setFile(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div style={styles.root}>
      <div
        role="button"
        tabIndex={0}
        aria-describedby={`${errorId} ${baseId}-hint`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onDragEnter={handleDragOver}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        style={{
          ...styles.zone,
          ...(isDragging ? styles.zoneActive : {}),
          ...(isFocused ? styles.zoneFocus : {}),
        }}
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <span>
          Drag and drop a file here, or{" "}
          <span style={styles.chooseLink}>choose a file</span>
        </span>
        <p id={`${baseId}-hint`} style={styles.hint}>
          PDF, PNG or JPEG up to 10 MB
        </p>
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        aria-label="Choose a file to upload"
        style={styles.hiddenInput}
        tabIndex={-1}
        onChange={(event) => acceptFile(event.target.files?.[0])}
      />

      {error && (
        <p id={errorId} role="alert" style={styles.error}>
          {error}
        </p>
      )}

      {file && (
        <ul aria-label="Selected file" style={styles.fileList}>
          <li style={styles.fileItem}>
            <span>
              {file.name} ({formatSize(file.size)})
            </span>
            <button type="button" style={styles.remove} aria-label={`Remove ${file.name}`} onClick={removeFile}>
              Remove
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
