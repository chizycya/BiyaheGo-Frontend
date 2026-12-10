
import {
  BusFront,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
  UserPlus,
} from "lucide-react";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api.js";

function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    mobile_number: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    const fullName = form.full_name.trim();
    const email = form.email.trim().toLowerCase();
    const mobileNumber = form.mobile_number.trim();

    if (!fullName || fullName.length > 100) {
      setError("Enter a valid full name.");
      return;
    }

    if (
      !/^\S+@\S+\.\S+$/.test(email) ||
      email.length > 191
    ) {
      setError("Enter a valid email address.");
      return;
    }

    if (
      mobileNumber &&
      !/^[0-9+\-\s]{7,20}$/.test(mobileNumber)
    ) {
      setError("Enter a valid mobile number.");
      return;
    }

    if (form.password.length < 6) {
      setError(
        "Password must contain at least 6 characters."
      );
      return;
    }

    if (
      new TextEncoder().encode(form.password).length > 72
    ) {
      setError("Password must not exceed 72 bytes.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const payload = {
      full_name: fullName,
      email,
      password: form.password,
    };

    if (mobileNumber) {
      payload.mobile_number = mobileNumber;
    }

    try {
      setLoading(true);

      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      navigate("/login", {
        replace: true,
        state: {
          message:
            "Account created successfully. You can now sign in.",
        },
      });
    } catch (err) {
      const message = err.message || "";

      if (message.includes("user_email_key")) {
        setError(
          "This email address is already registered. Please sign in or use a different email address."
        );
      } else {
        setError(
          message || "Unable to create your account. Please try again."
        );
      }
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
            Start your local journey
          </p>

          <h1>Your next journey starts here.</h1>

          <p>
            Create your BIYAHEGO account to explore routes,
            reserve seats, and manage your travel bookings
            around Butuan City.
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
          Convenient local transportation for every passenger.
        </p>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div>
            <p className="eyebrow">Join BIYAHEGO</p>

            <h2>Create your account</h2>

            <p className="login-subtitle">
              Enter your information to get started.
            </p>
          </div>

          <form
            className="login-form"
            onSubmit={handleSubmit}
            noValidate
          >
            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}

            <label>
              Full name

              <span className="input-with-icon">
                <UserRound size={18} aria-hidden="true" />

                <input
                  type="text"
                  value={form.full_name}
                  onChange={(event) =>
                    updateField("full_name", event.target.value)
                  }
                  placeholder="Enter your full name"
                  autoComplete="name"
                  maxLength={100}
                  required
                />
              </span>
            </label>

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
                  maxLength={191}
                  required
                />
              </span>
            </label>

            <label>
              Mobile number (optional)

              <span className="input-with-icon">
                <Phone size={18} aria-hidden="true" />

                <input
                  type="tel"
                  value={form.mobile_number}
                  onChange={(event) =>
                    updateField(
                      "mobile_number",
                      event.target.value
                    )
                  }
                  placeholder="09XXXXXXXXX"
                  autoComplete="tel"
                  maxLength={20}
                />
              </span>
            </label>

            <label>
              Password

              <span className="input-with-icon password-input">
                <LockKeyhole
                  size={18}
                  aria-hidden="true"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(event) =>
                    updateField("password", event.target.value)
                  }
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  maxLength={72}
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
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </span>
            </label>

            <label>
              Confirm password

              <span className="input-with-icon password-input">
                <LockKeyhole
                  size={18}
                  aria-hidden="true"
                />

                <input
                  type={
                    showConfirmPassword ? "text" : "password"
                  }
                  value={form.confirmPassword}
                  onChange={(event) =>
                    updateField(
                      "confirmPassword",
                      event.target.value
                    )
                  }
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  maxLength={72}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(
                      (current) => !current
                    )
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </span>
            </label>

            <button
              className="primary-button login-submit"
              type="submit"
              disabled={loading}
            >
              <UserPlus size={18} aria-hidden="true" />

              {loading
                ? "Creating account..."
                : "Create account"}
            </button>
          </form>

          <p className="login-footer">
            Already have an account?{" "}
            <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default RegisterPage;
