import React, { useEffect, useRef, useState } from "react";

type Status = "idle" | "checking" | "available" | "taken" | "invalid";

const TAKEN = ["admin", "root", "alice", "bob"];

// Mocked async API
function checkUsername(name: string): Promise<boolean> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(!TAKEN.includes(name.toLowerCase())), 700);
  });
}

export default function AsyncForm() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const reqId = useRef(0);

  useEffect(() => {
    const name = username.trim();
    if (!name) { setStatus("idle"); return; }
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(name)) { setStatus("invalid"); return; }
    setStatus("checking");
    const id = ++reqId.current;
    const t = setTimeout(async () => {
      const ok = await checkUsername(name);
      if (id === reqId.current) setStatus(ok ? "available" : "taken");
    }, 300);
    return () => clearTimeout(t);
  }, [username]);

  const emailValid = /^\S+@\S+\.\S+$/.test(email);
  const canSubmit = status === "available" && emailValid;

  const message: Record<Status, { text: string; color: string }> = {
    idle: { text: "Try 'alice' to see a taken name.", color: "#666" },
    checking: { text: "Checking availability...", color: "#666" },
    available: { text: "Username is available.", color: "#15803d" },
    taken: { text: "That username is already taken.", color: "#b91c1c" },
    invalid: { text: "Use 3-20 letters, numbers or underscores.", color: "#b91c1c" },
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitted(username.trim());
  };

  const input: React.CSSProperties = {
    width: "100%", boxSizing: "border-box", padding: "8px 10px", fontSize: 14, border: "1px solid #bbb", borderRadius: 6,
  };

  return (
    <form onSubmit={onSubmit} noValidate style={{ fontFamily: "system-ui, sans-serif", padding: 24, maxWidth: 340 }}>
      <h2 style={{ marginTop: 0 }}>Sign up</h2>
      <div style={{ marginBottom: 14 }}>
        <label htmlFor="af-user" style={{ display: "block", fontSize: 14, marginBottom: 4 }}>Username</label>
        <input
          id="af-user"
          value={username}
          onChange={(e) => { setUsername(e.target.value); setSubmitted(null); }}
          aria-describedby="af-user-msg"
          aria-invalid={status === "taken" || status === "invalid"}
          autoComplete="username"
          style={input}
        />
        <div id="af-user-msg" role="status" style={{ fontSize: 12, marginTop: 4, color: message[status].color }}>
          {message[status].text}
        </div>
      </div>
      <div style={{ marginBottom: 14 }}>
        <label htmlFor="af-email" style={{ display: "block", fontSize: 14, marginBottom: 4 }}>Email</label>
        <input id="af-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" style={input} />
      </div>
      <button
        type="submit"
        disabled={!canSubmit}
        style={{
          background: canSubmit ? "#2563eb" : "#9ca3af", color: "#fff", border: "none", borderRadius: 6,
          padding: "8px 16px", fontSize: 14, cursor: canSubmit ? "pointer" : "not-allowed",
        }}
      >
        Create account
      </button>
      {submitted && (
        <p role="status" style={{ color: "#15803d", fontSize: 14 }}>Account created for {submitted}.</p>
      )}
    </form>
  );
}
