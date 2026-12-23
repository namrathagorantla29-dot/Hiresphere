import API_BASE_URL from "../config/api";
import { useState } from "react";
import { Link } from "react-router-dom";

function RecruiterRegister() {
  const [formData, setFormData] = useState({
    recruiterName: "",
    email: "",
    companyName: "",
    password: "",
    confirmPassword: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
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
            password: formData.password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setMessage(data.message);

      setFormData({
        recruiterName: "",
        email: "",
        companyName: "",
        password: "",
        confirmPassword: ""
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

        <h1>Join HireSphere</h1>

        <p>Create your recruiter account and connect with talent.</p>

        <form onSubmit={handleSubmit}>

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

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Create a password (minimum 8 characters)"
            value={formData.password}
            onChange={handleChange}
            minLength={8}
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />

          {error && <p className="form-error">{error}</p>}

          {message && <p className="form-success">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Creating Account..." : "Create Recruiter Account"}
          </button>

        </form>

        <p className="register-text">
          Already registered?{" "}
          <Link to="/recruiter/login">Sign In</Link>
        </p>

        <Link to="/">← Back to Home</Link>

      </div>
    </div>
  );
}

export default RecruiterRegister;
