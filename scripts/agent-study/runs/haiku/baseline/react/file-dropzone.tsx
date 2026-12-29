import React, { useRef, useState } from "react";

const styles: Record<string, React.CSSProperties> = {
  root: { width: 360, fontFamily: "system-ui, sans-serif" },
  zone: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "32px 16px",
    border: "2px dashed #999",
    borderRadius: 8,
    background: "#fafafa",
    color: "#444",
    fontSize: 14,
    textAlign: "center",
    cursor: "pointer",
    transition: "border-color 0.15s, background-color 0.15s",
  },
  zoneActive: { borderColor: "#1a56db", background: "#eef3fe" },
  zoneFocus: { outline: "2px solid #1a56db", outlineOffset: 2 },
  link: { color: "#1a56db", textDecoration: "underline", background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: 14 },
  hidden: { display: "none" },
  fileList: { marginTop: 12, padding: 0, listStyle: "none", fontSize: 14, color: "#222" },
  fileItem: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 12px",
    border: "1px solid #ddd",
    borderRadius: 6,
  },
  size: { color: "#777" },
};

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileDropzone() {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const accept = (files: FileList | null) => {
    if (files && files.length > 0) setFile(files[0]);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    accept(e.dataTransfer.files);
  };

  const openPicker = () => inputRef.current?.click();

  return (
    <div style={styles.root}>
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload a file. Drag and drop or press Enter to choose a file."
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openPicker();
          }
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onDragEnter={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
        }}
        onDrop={onDrop}
        style={{
          ...styles.zone,
          ...(dragging ? styles.zoneActive : {}),
          ...(focused ? styles.zoneFocus : {}),
        }}
      >
        <svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>
          Drag and drop a file here, or{" "}
          <span style={styles.link}>choose a file</span>
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        style={styles.hidden}
        onChange={(e) => accept(e.target.files)}
      />

      {file && (
        <ul style={styles.fileList} aria-label="Selected file">
          <li style={styles.fileItem}>
            <span>{file.name}</span>
            <span style={styles.size}>{formatSize(file.size)}</span>
          </li>
        </ul>
      )}
    </div>
  );
}
