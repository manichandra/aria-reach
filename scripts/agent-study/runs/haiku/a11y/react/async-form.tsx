import React, { useEffect, useId, useRef, useState } from 'react';

// Mocked API: resolves to true when the username is free.
const TAKEN = new Set(['admin', 'test', 'root', 'mani']);
function checkUsernameAvailability(username: string): Promise<boolean> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(!TAKEN.has(username.toLowerCase())), 700);
  });
}

const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;
const MIN_PASSWORD = 8;

type Availability = 'idle' | 'invalid' | 'checking' | 'available' | 'taken';

const css = `
.form{font-family:system-ui,sans-serif;color:#1a1a1a;max-width:360px;display:flex;flex-direction:column;gap:16px}
.field label{display:block;font-weight:600;margin-bottom:4px}
.input{box-sizing:border-box;width:100%;min-height:44px;padding:8px 12px;font:inherit;border:2px solid #595959;border-radius:4px;background:#fff;color:#1a1a1a}
.input:focus-visible{outline:3px solid #005fcc;outline-offset:1px}
.input[aria-invalid="true"]{border-color:#b00020}
.hint{font-size:.875rem;color:#444;margin:4px 0 0}
.msg{font-size:.875rem;margin:4px 0 0}
.msg.ok{color:#1b5e20}
.msg.err{color:#b00020}
.submit{min-height:44px;padding:8px 16px;font:inherit;font-weight:600;border:2px solid #0b5394;border-radius:4px;background:#0b5394;color:#fff;cursor:pointer}
.submit[aria-disabled="true"]{background:#e0e0e0;border-color:#767676;color:#1a1a1a;cursor:not-allowed}
.submit:focus-visible{outline:3px solid #005fcc;outline-offset:2px}
`;

export default function AsyncSignUpForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [availability, setAvailability] = useState<Availability>('idle');
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);
  const requestId = useRef(0);
  const usernameRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const ids = {
    user: `${baseId}-user`,
    userHint: `${baseId}-user-hint`,
    userStatus: `${baseId}-user-status`,
    pass: `${baseId}-pass`,
    passHint: `${baseId}-pass-hint`,
    passError: `${baseId}-pass-error`,
  };

  // Debounced availability check. Stale responses are ignored via requestId.
  useEffect(() => {
    const id = ++requestId.current;
    const trimmed = username.trim();

    if (!trimmed) {
      setAvailability('idle');
      return;
    }
    if (!USERNAME_RE.test(trimmed)) {
      setAvailability('invalid');
      return;
    }

    setAvailability('checking');
    const timer = window.setTimeout(async () => {
      const free = await checkUsernameAvailability(trimmed);
      if (id === requestId.current) setAvailability(free ? 'available' : 'taken');
    }, 400);
    return () => window.clearTimeout(timer);
  }, [username]);

  const passwordOk = password.length >= MIN_PASSWORD;
  const canSubmit = availability === 'available' && passwordOk;

  const usernameMessage: Record<Availability, string> = {
    idle: 'Choose a username.',
    invalid: 'Use 3 to 20 letters, numbers, or underscores.',
    checking: 'Checking availability...',
    available: 'Username is available.',
    taken: 'That username is already taken. Try another.',
  };
  const usernameError = availability === 'invalid' || availability === 'taken';
  const showUsernameError = usernameError || (submitted && availability !== 'available');

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    // The submit button is aria-disabled until the username is confirmed available.
    if (!canSubmit) {
      if (availability !== 'available') usernameRef.current?.focus();
      return;
    }
    setDone(true);
  };

  if (done) {
    return <p role="status">Account created for {username.trim()}.</p>;
  }

  return (
    <>
      <style>{css}</style>
      <form className="form" noValidate onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor={ids.user}>Username</label>
          <input
            ref={usernameRef}
            id={ids.user}
            name="username"
            type="text"
            autoComplete="username"
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            aria-invalid={showUsernameError}
            aria-describedby={`${ids.userHint} ${ids.userStatus}`}
          />
          <p id={ids.userHint} className="hint">
            3 to 20 letters, numbers, or underscores.
          </p>
          <p
            id={ids.userStatus}
            role="status"
            aria-live="polite"
            className={`msg ${usernameError ? 'err' : availability === 'available' ? 'ok' : ''}`}
          >
            {availability !== 'idle' || submitted ? usernameMessage[availability] : ''}
          </p>
        </div>

        <div className="field">
          <label htmlFor={ids.pass}>Password</label>
          <input
            id={ids.pass}
            name="password"
            type="password"
            autoComplete="new-password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={submitted && !passwordOk}
            aria-describedby={`${ids.passHint}${submitted && !passwordOk ? ` ${ids.passError}` : ''}`}
          />
          <p id={ids.passHint} className="hint">
            At least {MIN_PASSWORD} characters.
          </p>
          {submitted && !passwordOk && (
            <p id={ids.passError} className="msg err">
              Password must be at least {MIN_PASSWORD} characters.
            </p>
          )}
        </div>

        <button
          type="submit"
          className="submit"
          aria-disabled={!canSubmit}
        >
          Create account
        </button>
      </form>
    </>
  );
}
