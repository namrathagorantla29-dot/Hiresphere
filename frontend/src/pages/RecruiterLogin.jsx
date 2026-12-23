import API_BASE_URL from "../config/api";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function RecruiterLogin() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    email: "",
    password: ""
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
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/recruiter/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      sessionStorage.setItem("recruiterToken", data.token);
      sessionStorage.setItem(
        "recruiterUser",
        JSON.stringify(data.user)
      );

      setMessage(
        "Login successful! Welcome back, " +
        data.user.recruiterName + "!"
      );

      setFormData({
        email: "",
        password: ""
      });

      navigate("/recruiter/dashboard");

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Welcome Back, Recruiter!</h1>
        <p>Sign in to manage your hiring activities.</p>

        <form onSubmit={handleSubmit}>
          <label>Work Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your work email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-success">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="register-text">
          Don't have a recruiter account?{" "}
          <Link to="/recruiter/register">Create Account</Link>
        </p>

        <Link to="/">← Back to Home</Link>
      </div>
    </div>
  );
}

export default RecruiterLogin;
