import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck, Store, Layers, Users, Check } from "lucide-react";
import "./AdminLogin.css";
import { authenticateDemoStaff } from "../services/demoStaffAuth";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function enterConsole(user) {
    localStorage.setItem("harevent_admin_auth", "1");
    localStorage.setItem("harevent_admin_user", JSON.stringify(user));
    navigate("/admin", { replace: true });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const user = await authenticateDemoStaff(email, password);
      if (!user) { setError("Email or password is incorrect."); return; }
      enterConsole(user);
    } catch {
      setError("Sign in is unavailable in this browser.");
    } finally { setBusy(false); }
  }

  return (
    <main className="ad-login-page">
      <div className="ad-login-shell">
        <section className="ad-login-story" aria-label="HarEvent Admin Console">
          <div className="ad-login-brand">
            <span className="ad-login-mark">H</span>
            <div><p className="ad-login-brand-name">HarEvent</p><p className="ad-login-brand-sub">Admin Console</p></div>
          </div>
          <div className="ad-login-story-copy">
            <span className="ad-login-kicker"><span /> Operations workspace</span>
            <h2>Every event starts<br />with a great team.</h2>
            <p>Manage your marketplace, review vendors and support customers from one workspace.</p>
          </div>
          <div className="ad-login-illustration" aria-hidden="true">
            <div className="ad-login-preview-head"><span>Marketplace workspace</span><span className="ad-preview-dots">•••</span></div>
            <div className="ad-login-preview-row"><span><Store size={17} /> Vendor reviews</span><Check size={16} /></div>
            <div className="ad-login-preview-row"><span><Users size={17} /> Customer activity</span><Check size={16} /></div>
            <div className="ad-login-preview-row"><span><Layers size={17} /> Categories</span><Check size={16} /></div>
          </div>
          <p className="ad-login-story-foot">HarEvent · Marketplace operations</p>
        </section>
        <section className="ad-login-form-side">
          <div className="ad-login-card">
            <div className="ad-login-card-head">
              <span className="ad-login-security"><ShieldCheck size={17} /> Admin workspace</span>
              <h1 className="ad-login-title">Welcome back</h1>
              <p className="ad-login-desc">Sign in to your HarEvent admin console.</p>
            </div>
            <form className="ad-login-form" onSubmit={handleSubmit}>
              <label className="ad-login-field">
                <span className="ad-login-label">Email address</span>
                <div className="ad-login-input-wrap">
                  <Mail size={17} className="ad-login-input-icon" />
                  <input type="email" className="ad-login-input" placeholder="you@harevent.in" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} autoComplete="username" required />
                </div>
              </label>
              <label className="ad-login-field">
                <span className="ad-login-label">Password</span>
                <div className="ad-login-input-wrap">
                  <Lock size={17} className="ad-login-input-icon" />
                  <input type={showPassword ? "text" : "password"} className="ad-login-input" placeholder="Enter your password" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} autoComplete="current-password" required />
                  <button type="button" className="ad-login-toggle" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                </div>
              </label>
              {error && <p className="ad-login-error" role="alert">{error}</p>}
              <button type="submit" className="ad-login-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in to console"} <ArrowRight size={17} /></button>
              <p className="ad-login-note">Staff accounts created in this browser can sign in here.</p>
              <button type="button" className="ad-demo-login" onClick={() => enterConsole({ id: "owner-demo", name: "Workspace owner", roleId: "owner" })}>Open demo workspace</button>
            </form>
          </div>
          <p className="ad-login-footer">© {new Date().getFullYear()} HarEvent</p>
        </section>
      </div>
    </main>
  );
}
