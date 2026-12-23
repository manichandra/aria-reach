import React, { useEffect, useId, useRef, useState } from "react";

const css = `
.af{max-width:360px;color:#1a1a1a}
.af label{display:block;font-weight:600;margin:12px 0 4px}
.af input{font:inherit;width:100%;box-sizing:border-box;padding:8px;border:2px solid #1a1a1a;border-radius:4px;background:#fff;color:#1a1a1a}
.af input[aria-invalid="true"]{border-color:#b00020}
.af input:focus-visible,.af button:focus-visible{outline:3px solid #0050d0;outline-offset:2px}
.af .msg{margin:4px 0 0;min-height:1.4em;font-size:.9rem}
.af .err{color:#b00020}
.af .ok{color:#1b5e20}
.af .hint{color:#444}
.af button{font:inherit;margin-top:16px;padding:10px 20px;border:2px solid #0050d0;background:#0050d0;color:#fff;border-radius:4px;cursor:pointer}
.af button[aria-disabled="true"]{background:#e0e0e0;border-color:#767676;color:#444;cursor:not-allowed}
`;

type Avail = "idle" | "checking" | "available" | "taken" | "invalid";

const TAKEN = ["admin", "root", "user", "test"];

// Mocked async API
const checkUsername = (name: string): Promise<boolean> =>
  new Promise((resolve) => setTimeout(() => resolve(!TAKEN.includes(name.toLowerCase())), 600));

export default function AsyncForm() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [avail, setAvail] = useState<Avail>("idle");
  const [submitted, setSubmitted] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const base = useId();
  const reqId = useRef(0);
  const userRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const name = username.trim();
    const my = ++reqId.current;
    if (!name) {
      setAvail("idle");
      return;
    }
    if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) {
      setAvail("invalid");
      return;
    }
    setAvail("checking");
    const t = setTimeout(() => {
      checkUsername(name).then((ok) => {
        if (my === reqId.current) setAvail(ok ? "available" : "taken");
      });
    }, 300);
    return () => clearTimeout(t);
  }, [username]);

  const emailOk = /^\S+@\S+\.\S+$/.test(email);
  const canSubmit = avail === "available" && emailOk;

  const userMsg = {
    idle: "3 to 16 letters, numbers or underscores.",
    checking: "Checking availability...",
    available: "Username is available.",
    taken: "Username is already taken. Try another.",
    invalid: "Use 3 to 16 letters, numbers or underscores.",
  }[avail];
  const userBad = avail === "taken" || avail === "invalid";

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) {
      setShowErrors(true);
      if (avail !== "available") userRef.current?.focus();
      else emailRef.current?.focus();
      return;
    }
    setSubmitted(`Account created for ${username.trim()}.`);
  };

  return (
    <form className="af" onSubmit={onSubmit} noValidate aria-labelledby={`${base}-h`}>
      <style>{css}</style>
      <h2 id={`${base}-h`}>Sign up</h2>
      <label htmlFor={`${base}-u`}>Username</label>
      <input
        ref={userRef}
        id={`${base}-u`}
        value={username}
        onChange={(e) => {
          setUsername(e.target.value);
          setSubmitted("");
        }}
        autoComplete="username"
        aria-required="true"
        aria-invalid={userBad || (showErrors && avail !== "available")}
        aria-describedby={`${base}-um`}
      />
      <p id={`${base}-um`} className={`msg ${userBad ? "err" : avail === "available" ? "ok" : "hint"}`}>
        {userMsg}
      </p>
      <div role="status" aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        {avail === "checking" || avail === "available" || avail === "taken" ? userMsg : ""}
      </div>

      <label htmlFor={`${base}-e`}>Email</label>
      <input
        ref={emailRef}
        id={`${base}-e`}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        aria-required="true"
        aria-invalid={showErrors && !emailOk}
        aria-describedby={`${base}-em`}
      />
      <p id={`${base}-em`} className={`msg ${showErrors && !emailOk ? "err" : "hint"}`}>
        {showErrors && !emailOk ? "Enter a valid email address." : ""}
      </p>

      <button type="submit" aria-disabled={!canSubmit}>
        Create account
      </button>
      <p role="status" className="msg ok">{submitted}</p>
    </form>
  );
}
