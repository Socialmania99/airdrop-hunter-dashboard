import { useState, useEffect, useCallback } from "react";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
// Password is stored as an environment variable.
// On Vercel: set VITE_DASHBOARD_PASSWORD in your project settings.
// Locally: create a .env file with VITE_DASHBOARD_PASSWORD=yourpassword
//
// IMPORTANT: This is client-side protection — suitable for personal dashboards.
// It prevents casual access but is NOT a replacement for server-side auth.
// Never use this to protect truly sensitive financial data.

const CORRECT_PASSWORD = import.meta.env.VITE_DASHBOARD_PASSWORD || "airdrop2025";
const SESSION_KEY      = "ah-auth-session";
const SESSION_DURATION = 8 * 60 * 60 * 1000; // 8 hours in ms

// Simple hash to avoid storing raw password in localStorage
function simpleHash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h * 0x01000193) >>> 0;
  }
  return h.toString(16);
}

const CORRECT_HASH = simpleHash(CORRECT_PASSWORD);

function isSessionValid() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const { hash, expires } = JSON.parse(raw);
    return hash === CORRECT_HASH && Date.now() < expires;
  } catch {
    return false;
  }
}

function saveSession() {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      hash: CORRECT_HASH,
      expires: Date.now() + SESSION_DURATION,
    }));
  } catch {}
}

function clearSession() {
  try { sessionStorage.removeItem(SESSION_KEY); } catch {}
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const injectLoginStyles = () => {
  if (document.getElementById("lg-styles")) return;
  const el = document.createElement("style");
  el.id = "lg-styles";
  el.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@600;700;800&display=swap');
    .lg-root {
      min-height: 100vh;
      background: #0a0a0f;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Syne', sans-serif;
      position: relative;
      overflow: hidden;
    }
    .lg-bg {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse 80% 50% at 50% -20%, rgba(139,92,246,0.15) 0%, transparent 60%),
        radial-gradient(ellipse 60% 40% at 80% 100%, rgba(6,182,212,0.08) 0%, transparent 50%);
    }
    .lg-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(139,92,246,0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(139,92,246,0.04) 1px, transparent 1px);
      background-size: 40px 40px;
    }
    .lg-card {
      position: relative;
      z-index: 10;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(139,92,246,0.25);
      border-radius: 24px;
      padding: 48px 44px;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(139,92,246,0.1);
      backdrop-filter: blur(20px);
    }
    .lg-logo {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 36px;
      justify-content: center;
    }
    .lg-logo-hex {
      width: 48px; height: 48px;
      border-radius: 14px;
      background: linear-gradient(135deg, #8b5cf6, #06b6d4);
      display: flex; align-items: center; justify-content: center;
      font-size: 24px;
      box-shadow: 0 8px 24px rgba(139,92,246,0.4);
    }
    .lg-logo-text { text-align: left; }
    .lg-logo-title { font-size: 20px; font-weight: 800; color: #e2e8f0; letter-spacing: -0.5px; line-height: 1.1; }
    .lg-logo-sub   { font-size: 11px; color: #8b5cf6; font-family: 'Space Mono', monospace; letter-spacing: 1.5px; margin-top: 2px; }
    .lg-heading { font-size: 15px; font-weight: 700; color: #94a3b8; text-align: center; margin-bottom: 28px; letter-spacing: 0.3px; }
    .lg-label {
      display: block;
      font-size: 10px; font-weight: 700; color: #64748b;
      text-transform: uppercase; letter-spacing: 1px;
      margin-bottom: 8px;
    }
    .lg-input-wrap { position: relative; margin-bottom: 18px; }
    .lg-input {
      width: 100%;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(139,92,246,0.2);
      border-radius: 12px;
      padding: 13px 46px 13px 16px;
      color: #e2e8f0;
      font-family: 'Space Mono', monospace;
      font-size: 15px;
      letter-spacing: 3px;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .lg-input:focus {
      border-color: #8b5cf6;
      box-shadow: 0 0 0 3px rgba(139,92,246,0.2);
    }
    .lg-input.err {
      border-color: #f43f5e;
      box-shadow: 0 0 0 3px rgba(244,63,94,0.15);
      animation: shake 0.35s ease;
    }
    .lg-eye {
      position: absolute; right: 13px; top: 50%;
      transform: translateY(-50%);
      background: none; border: none; cursor: pointer;
      color: #475569; transition: color 0.2s; padding: 4px; line-height: 0;
    }
    .lg-eye:hover { color: #8b5cf6; }
    .lg-btn {
      width: 100%;
      background: linear-gradient(135deg, #8b5cf6, #06b6d4);
      color: #fff;
      border: none;
      border-radius: 12px;
      padding: 14px;
      font-family: 'Syne', sans-serif;
      font-size: 15px;
      font-weight: 800;
      cursor: pointer;
      letter-spacing: 0.5px;
      transition: all 0.2s;
      margin-top: 4px;
      position: relative;
      overflow: hidden;
    }
    .lg-btn:hover { opacity: 0.88; transform: translateY(-1px); box-shadow: 0 12px 28px rgba(139,92,246,0.35); }
    .lg-btn:active { transform: translateY(0); }
    .lg-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
    .lg-btn-inner { display: flex; align-items: center; justify-content: center; gap: 8px; }
    .lg-err-msg {
      display: flex; align-items: center; gap: 8px;
      background: rgba(244,63,94,0.1);
      border: 1px solid rgba(244,63,94,0.25);
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 13px; font-weight: 600; color: #f43f5e;
      margin-top: 14px;
      animation: fadeIn 0.2s ease;
    }
    .lg-attempts {
      text-align: center; margin-top: 16px;
      font-size: 11px; color: #475569;
      font-family: 'Space Mono', monospace;
    }
    .lg-footer {
      margin-top: 32px;
      padding-top: 20px;
      border-top: 1px solid rgba(139,92,246,0.1);
      display: flex; justify-content: space-between; align-items: center;
    }
    .lg-footer-badge {
      font-size: 10px; color: #334155;
      font-family: 'Space Mono', monospace; letter-spacing: 0.5px;
    }
    .lg-secure { display: flex; align-items: center; gap: 5px; font-size: 10px; color: #334155; }
    .lg-dot { width: 6px; height: 6px; border-radius: 50%; background: #10b981; display: inline-block; animation: pulse 2s ease-in-out infinite; }
    .lg-locked-banner {
      background: rgba(244,63,94,0.08);
      border: 1px solid rgba(244,63,94,0.2);
      border-radius: 12px; padding: 16px;
      text-align: center; margin-bottom: 20px;
    }
    .lg-locked-banner .icon { font-size: 28px; margin-bottom: 8px; }
    .lg-locked-banner .title { font-size: 14px; font-weight: 700; color: #f43f5e; margin-bottom: 4px; }
    .lg-locked-banner .sub { font-size: 12px; color: #94a3b8; font-family: 'Space Mono', monospace; }
    @keyframes shake {
      0%,100%{transform:translateX(0)}
      20%{transform:translateX(-8px)}
      40%{transform:translateX(8px)}
      60%{transform:translateX(-5px)}
      80%{transform:translateX(5px)}
    }
    @keyframes fadeIn { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
    @keyframes spin { from{transform:rotate(0)} to{transform:rotate(360deg)} }
    .lg-spinner { animation: spin 0.8s linear infinite; display: inline-block; }
  `;
  document.head.appendChild(el);
};

// ─── COMPONENT ────────────────────────────────────────────────────────────────
export default function LoginGate({ children }) {
  const [authed,    setAuthed]    = useState(false);
  const [checked,   setChecked]   = useState(false);
  const [password,  setPassword]  = useState("");
  const [showPass,  setShowPass]  = useState(false);
  const [error,     setError]     = useState("");
  const [attempts,  setAttempts]  = useState(0);
  const [loading,   setLoading]   = useState(false);
  const [locked,    setLocked]    = useState(false);
  const [lockTimer, setLockTimer] = useState(0);

  const MAX_ATTEMPTS  = 5;
  const LOCKOUT_SECS  = 60;

  useEffect(() => {
    injectLoginStyles();
    // Check if session already valid (e.g. user just refreshed)
    if (isSessionValid()) {
      setAuthed(true);
    }
    setChecked(true);
  }, []);

  // Lockout countdown
  useEffect(() => {
    if (!locked) return;
    if (lockTimer <= 0) { setLocked(false); setAttempts(0); return; }
    const t = setTimeout(() => setLockTimer(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [locked, lockTimer]);

  const handleSubmit = useCallback(async (e) => {
    e?.preventDefault();
    if (locked || loading) return;
    if (!password.trim()) { setError("Please enter the access password."); return; }

    setLoading(true);
    setError("");

    // Artificial 600ms delay (mimics server round-trip, prevents brute-force timing)
    await new Promise(r => setTimeout(r, 600));

    if (simpleHash(password) === CORRECT_HASH) {
      saveSession();
      setAuthed(true);
    } else {
      const next = attempts + 1;
      setAttempts(next);
      setPassword("");
      if (next >= MAX_ATTEMPTS) {
        setLocked(true);
        setLockTimer(LOCKOUT_SECS);
        setError("");
      } else {
        setError(`Incorrect password. ${MAX_ATTEMPTS - next} attempt${MAX_ATTEMPTS - next === 1 ? "" : "s"} remaining.`);
      }
    }
    setLoading(false);
  }, [password, attempts, locked, loading]);

  const handleKeyDown = (e) => { if (e.key === "Enter") handleSubmit(); };

  // Wait until we've checked session
  if (!checked) return (
    <div style={{ minHeight:"100vh", background:"#0a0a0f", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ fontSize:32, color:"#8b5cf6", animation:"spin 1s linear infinite" }}>⬡</div>
      <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (authed) return children;

  return (
    <div className="lg-root">
      <div className="lg-bg"/>
      <div className="lg-grid"/>

      <div className="lg-card">
        {/* Logo */}
        <div className="lg-logo">
          <div className="lg-logo-hex">⬡</div>
          <div className="lg-logo-text">
            <div className="lg-logo-title">Airdrop Hunter</div>
            <div className="lg-logo-sub">DASHBOARD v2.0</div>
          </div>
        </div>

        <div className="lg-heading">🔐 Enter Access Password</div>

        {/* Lockout banner */}
        {locked && (
          <div className="lg-locked-banner">
            <div className="icon">🔒</div>
            <div className="title">Access Temporarily Locked</div>
            <div className="sub">Too many failed attempts.<br/>Retry in {lockTimer}s</div>
          </div>
        )}

        {/* Form */}
        {!locked && (
          <form onSubmit={handleSubmit} noValidate>
            <label className="lg-label" htmlFor="lg-pw">Password</label>
            <div className="lg-input-wrap">
              <input
                id="lg-pw"
                className={`lg-input ${error ? "err" : ""}`}
                type={showPass ? "text" : "password"}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(""); }}
                onKeyDown={handleKeyDown}
                placeholder="••••••••••"
                autoComplete="current-password"
                autoFocus
                disabled={loading}
              />
              <button
                type="button"
                className="lg-eye"
                onClick={() => setShowPass(s => !s)}
                aria-label={showPass ? "Hide password" : "Show password"}
              >
                {showPass ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                    <line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>

            <button className="lg-btn" type="submit" disabled={loading || !password.trim()}>
              <div className="lg-btn-inner">
                {loading ? (
                  <><span className="lg-spinner">⬡</span> Verifying…</>
                ) : (
                  <><span>⚡</span> Access Dashboard</>
                )}
              </div>
            </button>

            {error && (
              <div className="lg-err-msg">
                <span>⚠</span> {error}
              </div>
            )}

            {attempts > 0 && !error && !locked && (
              <div className="lg-attempts">
                {MAX_ATTEMPTS - attempts} attempt{MAX_ATTEMPTS - attempts === 1 ? "" : "s"} remaining
              </div>
            )}
          </form>
        )}

        {/* Footer */}
        <div className="lg-footer">
          <span className="lg-footer-badge">AH-DASHBOARD · v2.0</span>
          <span className="lg-secure">
            <span className="lg-dot"/>
            Session Protected
          </span>
        </div>
      </div>
    </div>
  );
}

// Export logout helper so the dashboard can add a logout button
export function logout() {
  clearSession();
  window.location.reload();
}
