import React, { useEffect, useId, useState } from "react";

type Status = "idle" | "checking" | "available" | "taken" | "invalid";

const TAKEN = ["admin", "root", "alice", "bob"];

function checkUsername(name: string): Promise<boolean> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(!TAKEN.includes(name.toLowerCase())), 600);
  });
}

export default function AsyncForm() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [submitted, setSubmitted] = useState("");
  const base = useId();

  useEffect(() => {
    if (username === "") {
      setStatus("idle");
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,}$/.test(username)) {
      setStatus("invalid");
      return;
    }
    setStatus("checking");
    let cancelled = false;
    const t = setTimeout(() => {
      checkUsername(username).then((ok) => {
        if (!cancelled) setStatus(ok ? "available" : "taken");
      });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [username]);

  const message: Record<Status, string> = {
    idle: "",
    checking: "Checking availability...",
    available: "Username is available.",
    taken: "Username is already taken.",
    invalid: "Use at least 3 letters, numbers or underscores.",
  };

  const canSubmit = status === "available" && email.trim() !== "";

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitted(`Account created for ${username}`);
  };

  const hasError = status === "taken" || status === "invalid";

  return (
    <form onSubmit={onSubmit} className="af-form" noValidate>
      <style>{css}</style>
      <h2 className="af-title">Sign up</h2>
      <div className="af-field">
        <label htmlFor={`${base}-user`} className="af-label">Username</label>
        <input
          id={`${base}-user`}
          type="text"
          className="af-input"
          autoComplete="username"
          value={username}
          aria-invalid={hasError}
          aria-describedby={`${base}-user-msg`}
          onChange={(e) => {
            setUsername(e.target.value);
            setSubmitted("");
          }}
        />
        <p
          id={`${base}-user-msg`}
          role="status"
          className={hasError ? "af-msg af-err" : "af-msg"}
        >
          {message[status]}
        </p>
      </div>
      <div className="af-field">
        <label htmlFor={`${base}-email`} className="af-label">Email</label>
        <input
          id={`${base}-email`}
          type="email"
          className="af-input"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <button type="submit" className="af-submit" disabled={!canSubmit}>
        Create account
      </button>
      <p role="status" className="af-done">{submitted}</p>
    </form>
  );
}

const css = `
.af-form { max-width: 320px; color: #111827; }
.af-title { margin: 0 0 12px; font-size: 1.25rem; }
.af-field { margin-bottom: 14px; }
.af-label { display: block; font-weight: 600; margin-bottom: 4px; }
.af-input { width: 100%; box-sizing: border-box; font: inherit; padding: 8px 10px; border: 1px solid #4b5563; border-radius: 6px; }
.af-input:focus-visible, .af-submit:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.af-msg { margin: 4px 0 0; min-height: 1.2em; font-size: 0.875rem; color: #374151; }
.af-err { color: #b91c1c; }
.af-submit { font: inherit; padding: 8px 18px; border: 0; border-radius: 6px; background: #1d4ed8; color: #fff; cursor: pointer; }
.af-submit:disabled { background: #6b7280; cursor: not-allowed; }
.af-done { margin: 10px 0 0; min-height: 1.2em; font-weight: 600; }
`;
