
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Brain,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShieldCheck
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">

      {/* Branding */}
      <div className="auth-brand">
        <div className="auth-brand-icon">
          <Brain size={26} />
        </div>

        <div>
          <h2>MemoryVault</h2>
          <span>Portable AI Knowledge</span>
        </div>
      </div>

      <section className="auth-container">

        {/* Left Panel */}
        <div className="auth-visual">
          <div className="auth-visual-glow" />

          <span className="auth-eyebrow">
            <Sparkles size={15} />
            YOUR KNOWLEDGE. YOUR CONTROL.
          </span>

          <h1>
            Your AI memory,
            <br />
            <span>all in one place.</span>
          </h1>

          <p>
            Bring your AI conversations together,
            extract valuable knowledge and build
            your personal context universe.
          </p>

          <div className="auth-feature">
            <Brain size={20} />
            <span>Organize your AI memories</span>
          </div>

          <div className="auth-feature">
            <ShieldCheck size={20} />
            <span>Your personal knowledge space</span>
          </div>

          <div className="auth-decoration">
            <div className="auth-orbit orbit-one" />
            <div className="auth-orbit orbit-two" />
            <Brain size={65} />
          </div>
        </div>

        {/* Login Form */}
        <div className="auth-form-panel">

          <div className="auth-form-heading">
            <span className="auth-eyebrow">
              WELCOME BACK
            </span>

            <h2>Sign in</h2>

            <p>
              Enter your credentials to access your vault.
            </p>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <label htmlFor="email">
              Email Address
            </label>

            <div className="auth-input-wrapper">
              <Mail size={19} />

              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <label htmlFor="password">
              Password
            </label>

            <div className="auth-input-wrapper">
              <Lock size={19} />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>
            </div>

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                "Signing in..."
              ) : (
                <>
                  Sign In
                  <ArrowRight size={19} />
                </>
              )}
            </button>

          </form>

          <div className="auth-switch">
            Don't have an account?
            <Link to="/register">Create Account</Link>
          </div>

          <div className="auth-security">
            <ShieldCheck size={15} />
            Secure access to your MemoryVault
          </div>

        </div>
      </section>

      <footer className="auth-footer">
        © 2026 MemoryVault. Your knowledge, connected.
      </footer>

    </main>
  );
}
