
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Brain,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Network
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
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
      await register(
        form.name,
        form.email,
        form.password
      );

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">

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

        <div className="auth-visual">
          <div className="auth-visual-glow" />

          <span className="auth-eyebrow">
            <Sparkles size={15} />
            BUILD YOUR KNOWLEDGE SPACE
          </span>

          <h1>
            Create your
            <br />
            <span>memory universe.</span>
          </h1>

          <p>
            Start collecting valuable knowledge from
            your AI conversations. Organize your ideas
            and build a reusable context library.
          </p>

          <div className="auth-feature">
            <Brain size={20} />
            <span>Personal AI memory management</span>
          </div>

          <div className="auth-feature">
            <Network size={20} />
            <span>Visualize connected knowledge</span>
          </div>

          <div className="auth-decoration">
            <div className="auth-orbit orbit-one" />
            <div className="auth-orbit orbit-two" />
            <Brain size={65} />
          </div>
        </div>

        <div className="auth-form-panel">

          <div className="auth-form-heading">
            <span className="auth-eyebrow">
              GET STARTED
            </span>

            <h2>Create Account</h2>

            <p>
              Fill in your details to create your vault.
            </p>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <label htmlFor="name">
              Full Name
            </label>

            <div className="auth-input-wrapper">
              <User size={19} />

              <input
                id="name"
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                required
                maxLength={100}
              />
            </div>

            <label htmlFor="register-email">
              Email Address
            </label>

            <div className="auth-input-wrapper">
              <Mail size={19} />

              <input
                id="register-email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <label htmlFor="register-password">
              Password
            </label>

            <div className="auth-input-wrapper">
              <Lock size={19} />

              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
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
                "Creating account..."
              ) : (
                <>
                  Create Account
                  <ArrowRight size={19} />
                </>
              )}
            </button>

          </form>

          <div className="auth-switch">
            Already have an account?
            <Link to="/login">Sign In</Link>
          </div>

          <div className="auth-security">
            <ShieldCheck size={15} />
            Your personal knowledge space
          </div>

        </div>
      </section>

      <footer className="auth-footer">
        © 2026 MemoryVault. Your knowledge, connected.
      </footer>

    </main>
  );
}
