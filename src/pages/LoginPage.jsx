
import {
  BusFront,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";

import { useState } from "react";
import {
  Link,
  useNavigate,
  useLocation
} from "react-router-dom";

import { apiRequest } from "../services/api.js";

function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: location.state?.email || "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [success, setSuccess] = useState(
    location.state?.successMessage ||
    location.state?.message ||
    (location.state?.registered || location.state?.success
      ? "Account created successfully! You may now sign in."
      : "")
  );

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setSuccess("");

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError("Enter a valid email address.");
      return;
    }

    if (!form.password) {
      setError("Enter your password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password
        })
      });

      onLogin(data);
      navigate("/", { replace: true });

    } catch (err) {
      setError(
        err.message === "Invalid credentials"
          ? "Incorrect email or password."
          : err.message || "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section
        className="login-intro"
        aria-label="BIYAHEGO introduction"
      >
        <div className="login-brand">
          <span className="brand-mark" aria-hidden="true">
            <BusFront size={27} />
          </span>

          <div>
            <strong>BIYAHEGO</strong>
            <span>Butuan City Transport Hub</span>
          </div>
        </div>

        <div className="login-intro-copy">
          <p className="eyebrow">
            Plan your local journey
          </p>

          <h1>
            Move through Butuan City with a clearer route.
          </h1>

          <p>
            Check routes, compare fares, reserve your seat,
            and keep your trip details in one place.
          </p>
        </div>

        <div
          className="login-route-preview"
          aria-label="Butuan route corridor"
        >
          <div className="login-route-line" />

          <span>Bancasi</span>
          <span>Libertad</span>
          <span>Langihan</span>
          <span>Baan</span>
          <span>CSU</span>
          <span>Ampayon</span>
        </div>

        <p className="login-assurance">
          <ShieldCheck size={18} aria-hidden="true" />
          Local route information for commuters,
          students, and visitors.
        </p>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div>
            <p className="eyebrow">Welcome back</p>

            <h2>Sign in to BIYAHEGO</h2>

            <p className="login-subtitle">
              Enter your registered email address and
              password to access your account.
            </p>
          </div>

          <form
            className="login-form"
            onSubmit={handleSubmit}
            noValidate
          >
            {success && (
              <div
                role="status"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "14px",
                  backgroundColor: "#e6f7ef",
                  color: "#087443",
                  border: "1px solid #b7e4cc",
                  borderRadius: "8px",
                  fontSize: "14px",
                  lineHeight: "1.5"
                }}
              >
                <CheckCircle2
                  size={20}
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                />

                <span>{success}</span>
              </div>
            )}

            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}

            <label>
              Email address

              <span className="input-with-icon">
                <Mail size={18} aria-hidden="true" />

                <input
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    updateField("email", event.target.value)
                  }
                  placeholder="Enter your email address"
                  autoComplete="email"
                  disabled={loading}
                  required
                />
              </span>
            </label>

            <label>
              Password

              <span className="input-with-icon password-input">
                <LockKeyhole size={18} aria-hidden="true" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(event) =>
                    updateField("password", event.target.value)
                  }
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={loading}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((current) => !current)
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
              </span>
            </label>

            <div className="login-options">
              <label className="remember-option">
                <input type="checkbox" disabled />
                Remember me
              </label>

              <button
                type="button"
                className="text-button"
                disabled
              >
                Forgot password?
              </button>
            </div>

            <button
              className="primary-button login-submit"
              type="submit"
              disabled={loading}
            >
              <MapPin size={18} aria-hidden="true" />

              {loading
                ? "Signing in..."
                : "Sign in and view routes"}
            </button>
          </form>

          <p className="login-footer">
            New passenger?{" "}
            <Link to="/register">
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
