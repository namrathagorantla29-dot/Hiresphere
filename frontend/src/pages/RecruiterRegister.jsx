
import API_BASE_URL from "../config/api";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

function EyeIcon({ visible }) {
  return visible ? (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A11 11 0 0 1 12 5c5 0 9 4 10 7-0.4 1.2-1.3 2.4-2.5 3.4" />
      <path d="M6.2 6.2C3.9 7.5 2.5 9.4 2 12c1 3 5 7 10 7 1.2 0 2.3-.2 3.3-.6" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function RecruiterRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    recruiterName: "",
    email: "",
    companyName: "",
    otp: "",
    password: "",
    confirmPassword: ""
  });

  const [stage, setStage] = useState(1);
  const [verificationToken, setVerificationToken] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  // OTP resend countdown
  useEffect(() => {
    if (stage !== 2 || resendTimer <= 0) return;

    const timer = setTimeout(() => {
      setResendTimer((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [stage, resendTimer]);

  // Handle input changes
  function handleChange(e) {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  }

  // Stage 1: Send OTP
  async function handleSendOtp(e) {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/send-otp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: formData.email,
            role: "recruiter"
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send OTP.");
      }

      setStage(2);
      setResendTimer(60);
      setMessage(
        data.message || "Verification code sent to your email."
      );

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  // Stage 2: Verify OTP
  async function handleVerifyOtp(e) {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/verify-otp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: formData.email,
            role: "recruiter",
            otp: formData.otp
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed.");
      }

      setVerificationToken(data.verificationToken);
      setStage(3);
      setMessage("Email verified successfully! Create your password.");

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  // Resend OTP
  async function handleResendOtp() {
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/send-otp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: formData.email,
            role: "recruiter"
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to resend OTP.");
      }

      setFormData((previous) => ({
        ...previous,
        otp: ""
      }));

      setResendTimer(60);
      setMessage("A new verification code has been sent.");

    } catch (err) {
      setError(err.message || "Unable to resend OTP.");
    } finally {
      setLoading(false);
    }
  }

  // Stage 3: Create recruiter account
  async function handleRegister(e) {
    e.preventDefault();

    setError("");
    setMessage("");

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!verificationToken) {
      setError("Please verify your email before creating your account.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/recruiter/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            recruiterName: formData.recruiterName,
            email: formData.email,
            companyName: formData.companyName,
            password: formData.password,
            verificationToken
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Account creation failed.");
      }

      navigate("/recruiter/login", {
        state: {
          registrationSuccess: true,
          message:
            "Your recruiter account has been created successfully! Please sign in."
        }
      });

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <h1>Create Your Account</h1>

        <p>Create your recruiter account and connect with talent.</p>

        {/* Registration progress */}
        <div className="registration-progress">
          <span className={stage === 1 ? "active" : ""}>
            1. Details
          </span>

          <span className={stage === 2 ? "active" : ""}>
            2. Verify Email
          </span>

          <span className={stage === 3 ? "active" : ""}>
            3. Password
          </span>
        </div>

        {/* STAGE 1: Recruiter Details */}
        {stage === 1 && (
          <form onSubmit={handleSendOtp}>

            <label>Recruiter Name</label>
            <input
              type="text"
              name="recruiterName"
              placeholder="Enter your full name"
              value={formData.recruiterName}
              onChange={handleChange}
              required
            />

            <label>Work Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your work email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Company Name</label>
            <input
              type="text"
              name="companyName"
              placeholder="Enter your company name"
              value={formData.companyName}
              onChange={handleChange}
              required
            />

            {error && <p className="form-error">{error}</p>}
            {message && <p className="form-success">{message}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Sending OTP..." : "Send Verification Code"}
            </button>

          </form>
        )}

        
        {/* STAGE 2: Email Verification */}
        {stage === 2 && (
          <form onSubmit={handleVerifyOtp}>

            <p className="otp-instruction">
              We sent a six-digit verification code to:
            </p>

            <strong className="otp-email">
              {formData.email}
            </strong>

            <label>Email Verification Code</label>

            <input
              type="text"
              name="otp"
              placeholder="Enter 6-digit OTP"
              value={formData.otp}
              onChange={(e) => {
                const value = e.target.value
                  .replace(/\D/g, "")
                  .slice(0, 6);

                setFormData((previous) => ({
                  ...previous,
                  otp: value
                }));
              }}
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
            />

            {error && <p className="form-error">{error}</p>}
            {message && <p className="form-success">{message}</p>}

            <button
              type="submit"
              className="otp-verify-button"
              disabled={loading || formData.otp.length !== 6}
            >
              {loading ? "Verifying..." : "Verify Email"}
            </button>

            <p className="otp-resend-text">
              Didn't receive the code?
            </p>

            <button
              type="button"
              className="otp-resend-button"
              onClick={handleResendOtp}
              disabled={loading || resendTimer > 0}
            >
              {resendTimer > 0
                ? `Resend OTP in ${resendTimer}s`
                : "Resend OTP"}
            </button>

            <button
              type="button"
              className="otp-change-email-button"
              onClick={() => {
                setStage(1);
                setError("");
                setMessage("");

                setFormData((previous) => ({
                  ...previous,
                  otp: ""
                }));
              }}
              disabled={loading}
            >
              Change Email / Details
            </button>

          </form>
        )}


        {/* STAGE 3: Create Password */}
        {stage === 3 && (
          <form onSubmit={handleRegister}>

            <p className="form-success">
              Email verified successfully!
            </p>

            <label>Password</label>

            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password (minimum 8 characters)"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                required
              />

              <button
                type="button"
                className="password-visibility-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
              >
                <EyeIcon visible={showPassword} />
              </button>
            </div>

            <label>Confirm Password</label>

            <div className="password-input-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="password-visibility-toggle"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                onClick={() =>
                  setShowConfirmPassword((previous) => !previous)
                }
              >
                <EyeIcon visible={showConfirmPassword} />
              </button>
            </div>

            {error && <p className="form-error">{error}</p>}
            {message && <p className="form-success">{message}</p>}

            <button type="submit" disabled={loading}>
              {loading ? "Creating Account..." : "Create Recruiter Account"}
            </button>

          </form>
        )}

        <p className="register-text">
          Already have an account?{" "}
          <Link to="/recruiter/login">Sign In</Link>
        </p>

        <Link to="/">← Back to Home</Link>

      </div>
    </div>
  );
}

export default RecruiterRegister;
