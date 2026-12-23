import React, { useEffect, useRef, useState } from "react";

// Mocked async API: pretends the username "taken" is in use.
const TAKEN = new Set(["admin", "root", "test", "mani"]);
function checkUsernameAvailable(username: string): Promise<boolean> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(!TAKEN.has(username.toLowerCase())), 600);
  });
}

type AvailState = "idle" | "checking" | "available" | "taken" | "invalid";

const styles: Record<string, React.CSSProperties> = {
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 14,
    width: 320,
    padding: 24,
    border: "1px solid #ddd",
    borderRadius: 8,
    fontFamily: "system-ui, sans-serif",
  },
  label: { display: "flex", flexDirection: "column", gap: 6, fontSize: 14, color: "#222" },
  input: { padding: "9px 10px", fontSize: 15, border: "1px solid #aaa", borderRadius: 6 },
  inputError: { borderColor: "#c62828" },
  hint: { fontSize: 13, minHeight: 18 },
  submit: {
    padding: "10px",
    border: "none",
    borderRadius: 6,
    background: "#1a56db",
    color: "#fff",
    fontSize: 15,
    cursor: "pointer",
  },
  submitDisabled: { background: "#9db7ec", cursor: "not-allowed" },
};

const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

export default function AsyncForm() {
  const [username, setUsername] = useState("");
  const [avail, setAvail] = useState<AvailState>("idle");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    if (!username) {
      setAvail("idle");
      return;
    }
    if (!USERNAME_RE.test(username)) {
      setAvail("invalid");
      return;
    }
    const id = ++requestId.current;
    setAvail("checking");
    const timer = setTimeout(async () => {
      const ok = await checkUsernameAvailable(username);
      // Ignore stale responses from earlier keystrokes.
      if (id === requestId.current) setAvail(ok ? "available" : "taken");
    }, 300);
    return () => clearTimeout(timer);
  }, [username]);

  const canSubmit = avail === "available" && email.includes("@");

  const hint: Record<AvailState, { text: string; color: string }> = {
    idle: { text: "", color: "#555" },
    checking: { text: "Checking availability…", color: "#555" },
    available: { text: "Username is available", color: "#2e7d32" },
    taken: { text: "Username is already taken", color: "#c62828" },
    invalid: { text: "3–20 letters, numbers, or underscores", color: "#c62828" },
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitted(true);
  };

  if (submitted) {
    return <p style={{ fontFamily: "system-ui, sans-serif" }}>Account created for {username}.</p>;
  }

  return (
    <form style={styles.form} onSubmit={onSubmit} noValidate>
      <h2 style={{ margin: 0, fontSize: 20 }}>Sign up</h2>

      <label style={styles.label}>
        Username
        <input
          name="username"
          value={username}
          autoComplete="off"
          aria-invalid={avail === "taken" || avail === "invalid"}
          aria-describedby="username-hint"
          style={{
            ...styles.input,
            ...(avail === "taken" || avail === "invalid" ? styles.inputError : {}),
          }}
          onChange={(e) => setUsername(e.target.value.trim())}
        />
        <span id="username-hint" aria-live="polite" style={{ ...styles.hint, color: hint[avail].color }}>
          {hint[avail].text}
        </span>
      </label>

      <label style={styles.label}>
        Email
        <input
          type="email"
          name="email"
          value={email}
          style={styles.input}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>

      <button
        type="submit"
        disabled={!canSubmit}
        style={{ ...styles.submit, ...(canSubmit ? {} : styles.submitDisabled) }}
      >
        Create account
      </button>
    </form>
  );
}
