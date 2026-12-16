import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import "./AdminLogin.css";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    // Dummy auth: accept any credentials.
    localStorage.setItem("harevent_admin_auth", "1");
    localStorage.setItem(
      "harevent_admin_user",
      JSON.stringify({ email: email.trim() || "admin@harevent.in", name: "Admin" }),
    );
    navigate("/admin", { replace: true });
  }

  return (
    <div className="ad-login-page">
      <div className="ad-login-shell">
        <div className="ad-login-brand">
          <div className="ad-login-mark">H</div>
          <p className="ad-login-brand-name">HarEvent</p>
          <p className="ad-login-brand-sub">Admin Console</p>
        </div>

        <div className="ad-login-card">
          <div className="ad-login-card-head">
            <p className="ad-login-eyebrow">Secure Access</p>
            <h1 className="ad-login-title">Admin Login</h1>
            <p className="ad-login-desc">
              Sign in to manage vendors, customers, leads, and platform operations.
            </p>
          </div>

          <form className="ad-login-form" onSubmit={handleSubmit} noValidate>
            <label className="ad-login-field">
              <span className="ad-login-label">Email address</span>
              <div className="ad-login-input-wrap">
                <Mail size={16} className="ad-login-input-icon" />
                <input
                  type="email"
                  className="ad-login-input"
                  placeholder="admin@harevent.in"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  autoComplete="username"
                />
              </div>
            </label>

            <label className="ad-login-field">
              <span className="ad-login-label">Password</span>
              <div className="ad-login-input-wrap">
                <Lock size={16} className="ad-login-input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="ad-login-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="ad-login-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {error ? <p className="ad-login-error" role="alert">{error}</p> : null}

            <button type="submit" className="ad-login-submit">
              Login to Admin Panel
            </button>

            <p className="ad-login-note">
              Demo access: type any email and password to login.
            </p>
          </form>
        </div>

        <p className="ad-login-footer">© {new Date().getFullYear()} HarEvent. Admin access only.</p>
      </div>
    </div>
  );
}
