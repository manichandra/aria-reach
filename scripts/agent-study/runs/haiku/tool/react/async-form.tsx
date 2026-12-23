import React, { useEffect, useId, useState } from "react";

const TAKEN_USERNAMES = ["admin", "root", "support", "test", "claude"];

// Mocked async API: resolves with whether the username is available.
function checkUsernameAvailability(username: string): Promise<boolean> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve(!TAKEN_USERNAMES.includes(username.toLowerCase()));
    }, 600);
  });
}

type AvailabilityState = "idle" | "checking" | "available" | "taken" | "invalid";

const styles: Record<string, React.CSSProperties> = {
  form: { fontFamily: "system-ui, sans-serif", width: 320, display: "flex", flexDirection: "column", gap: 16 },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontWeight: 600 },
  input: {
    padding: "8px 10px",
    border: "1px solid #565c65",
    borderRadius: 4,
    font: "inherit",
    boxSizing: "border-box",
    width: "100%",
  },
  inputInvalid: { borderColor: "#b00020" },
  hint: { fontSize: 13, margin: 0, minHeight: 18 },
  hintOk: { color: "#1b5e20" },
  hintError: { color: "#b00020" },
  hintMuted: { color: "#565c65" },
  submit: {
    padding: "10px 16px",
    borderRadius: 6,
    border: "1px solid #1a4f9c",
    background: "#1a4f9c",
    color: "#ffffff",
    font: "inherit",
    fontWeight: 600,
    cursor: "pointer",
  },
  submitDisabled: { opacity: 0.5, cursor: "not-allowed" },
  success: { color: "#1b5e20", margin: 0 },
};

export default function AsyncSignupForm() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [availability, setAvailability] = useState<AvailabilityState>("idle");
  const [submitted, setSubmitted] = useState(false);
  const baseId = useId();
  const usernameId = `${baseId}-username`;
  const usernameHintId = `${baseId}-username-hint`;
  const emailId = `${baseId}-email`;

  useEffect(() => {
    const trimmed = username.trim();
    if (trimmed.length === 0) {
      setAvailability("idle");
      return;
    }
    if (trimmed.length < 3) {
      setAvailability("invalid");
      return;
    }

    let cancelled = false;
    setAvailability("checking");
    const timer = window.setTimeout(() => {
      checkUsernameAvailability(trimmed).then((free) => {
        if (!cancelled) setAvailability(free ? "available" : "taken");
      });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [username]);

  const canSubmit = availability === "available" && email.includes("@");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitted(true);
  };

  let hint = "Choose at least 3 characters.";
  let hintStyle = styles.hintMuted;
  if (availability === "checking") {
    hint = "Checking availability...";
  } else if (availability === "available") {
    hint = "Username is available.";
    hintStyle = styles.hintOk;
  } else if (availability === "taken") {
    hint = "That username is already taken.";
    hintStyle = styles.hintError;
  } else if (availability === "invalid") {
    hint = "Username must be at least 3 characters.";
    hintStyle = styles.hintError;
  }

  if (submitted) {
    return <p role="status" style={styles.success}>Account created for {username.trim()}.</p>;
  }

  return (
    <form style={styles.form} onSubmit={handleSubmit} noValidate>
      <div style={styles.field}>
        <label htmlFor={usernameId} style={styles.label}>
          Username
        </label>
        <input
          id={usernameId}
          type="text"
          autoComplete="username"
          value={username}
          aria-invalid={availability === "taken" || availability === "invalid"}
          aria-describedby={usernameHintId}
          style={{
            ...styles.input,
            ...(availability === "taken" || availability === "invalid" ? styles.inputInvalid : {}),
          }}
          onChange={(event) => setUsername(event.target.value)}
        />
        <p id={usernameHintId} role="status" aria-live="polite" style={{ ...styles.hint, ...hintStyle }}>
          {hint}
        </p>
      </div>

      <div style={styles.field}>
        <label htmlFor={emailId} style={styles.label}>
          Email
        </label>
        <input
          id={emailId}
          type="email"
          autoComplete="email"
          value={email}
          style={styles.input}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        aria-disabled={!canSubmit}
        style={{ ...styles.submit, ...(canSubmit ? {} : styles.submitDisabled) }}
      >
        Sign up
      </button>
    </form>
  );
}
