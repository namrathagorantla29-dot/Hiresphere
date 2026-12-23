import API_BASE_URL from "./config/api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
    location: "",
    headline: "",
    about: "",
    education: "",
    skills: "",
    experience: "",
    resume_filename: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      const token = sessionStorage.getItem("token");

      if (!token) {
        navigate("/job-seeker/login", { replace: true });
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load profile.");
        }

        setProfile((previous) => ({
          ...previous,
          ...data.profile
        }));

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [navigate]);

  function handleChange(e) {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/job-seeker/login", { replace: true });
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(profile)
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update profile.");
      }

      setMessage(data.message);

      const userData = sessionStorage.getItem("user");

      if (userData) {
        const user = JSON.parse(userData);
        user.fullName = profile.full_name;

        sessionStorage.setItem("user", JSON.stringify(user));
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="profile-loading">Loading your profile...</div>;
  }

  return (
    <div className="profile-page">

      <header className="profile-header">
        <div>
          <h2>Hire<span>Sphere</span></h2>
          <p>Your professional identity</p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/job-seeker/dashboard")}
        >
          ← Back to Dashboard
        </button>
      </header>

      <main className="profile-content">

        <section className="profile-heading">
          <span>YOUR CAREER IDENTITY</span>
          <h1>My Profile</h1>
          <p>
            Build your professional identity and help employers
            understand your skills, experience and ambitions.
          </p>
        </section>

        <form className="profile-form" onSubmit={handleSubmit}>

          <div className="profile-overview">
            <div className="profile-avatar">
              {profile.full_name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div>
              <h2>{profile.full_name || "Your Name"}</h2>
              <p>{profile.headline || "Add your professional headline"}</p>
              <span>{profile.email}</span>
            </div>
          </div>

          <section className="profile-section">
            <div className="profile-section-title">
              <span>01</span>
              <div>
                <h2>Personal Information</h2>
                <p>Your basic contact and professional details.</p>
              </div>
            </div>

            <div className="profile-fields">

              <div className="profile-field">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="full_name"
                  value={profile.full_name || ""}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={profile.email || ""}
                  disabled
                />
              </div>

              <div className="profile-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone || ""}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="profile-field">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={profile.location || ""}
                  onChange={handleChange}
                  placeholder="City, State"
                />
              </div>

              <div className="profile-field full-width">
                <label>Professional Headline</label>
                <input
                  type="text"
                  name="headline"
                  value={profile.headline || ""}
                  onChange={handleChange}
                  placeholder="Example: Computer Science Student | Python Developer"
                />
              </div>

            </div>
          </section>

          <section className="profile-section">
            <div className="profile-section-title">
              <span>02</span>
              <div>
                <h2>About Me</h2>
                <p>Introduce yourself professionally.</p>
              </div>
            </div>

            <div className="profile-field full-width">
              <textarea
                name="about"
                value={profile.about || ""}
                onChange={handleChange}
                placeholder="Write a short professional summary..."
                rows="5"
              />
            </div>
          </section>

          <section className="profile-section">
            <div className="profile-section-title">
              <span>03</span>
              <div>
                <h2>Education</h2>
                <p>Add your academic qualifications.</p>
              </div>
            </div>

            <div className="profile-field full-width">
              <textarea
                name="education"
                value={profile.education || ""}
                onChange={handleChange}
                placeholder="Example: B.Tech in Computer Science, University, Graduation Year..."
                rows="4"
              />
            </div>
          </section>

          <section className="profile-section">
            <div className="profile-section-title">
              <span>04</span>
              <div>
                <h2>Skills</h2>
                <p>Highlight your technical and professional skills.</p>
              </div>
            </div>

            <div className="profile-field full-width">
              <textarea
                name="skills"
                value={profile.skills || ""}
                onChange={handleChange}
                placeholder="Example: Java, Python, React, MySQL, Communication..."
                rows="4"
              />
            </div>
          </section>

          <section className="profile-section">
            <div className="profile-section-title">
              <span>05</span>
              <div>
                <h2>Experience</h2>
                <p>Add internships, projects or work experience.</p>
              </div>
            </div>

            <div className="profile-field full-width">
              <textarea
                name="experience"
                value={profile.experience || ""}
                onChange={handleChange}
                placeholder="Describe your internships, projects or professional experience..."
                rows="5"
              />
            </div>
          </section>

          <section className="profile-section">
            <div className="profile-section-title">
              <span>06</span>
              <div>
                <h2>Resume</h2>
                <p>Your currently uploaded resume.</p>
              </div>
            </div>

            <div className="profile-resume">
              <span>📄</span>

              <div>
                <strong>
                  {profile.resume_filename || "No resume uploaded yet"}
                </strong>
                <p>
                  {profile.resume_filename
                    ? "Resume saved in your HireSphere account."
                    : "Upload your resume to get started."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate("/job-seeker/upload-resume")}
              >
                {profile.resume_filename ? "Update Resume" : "Upload Resume"}
              </button>
            </div>
          </section>

          {error && <p className="profile-error">{error}</p>}
          {message && <p className="profile-success">{message}</p>}

          <div className="profile-actions">
            <button
              type="button"
              className="profile-cancel"
              onClick={() => navigate("/job-seeker/dashboard")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="profile-save"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Profile →"}
            </button>
          </div>

        </form>

      </main>
    </div>
  );
}

export default Profile;
