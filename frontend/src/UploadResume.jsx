import API_BASE_URL from "./config/api";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function UploadResume() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [savingSkills, setSavingSkills] = useState(false);
  const [extractedSkills, setExtractedSkills] = useState([]);

  function handleFileChange(e) {
    const selectedFile = e.target.files[0];

    setMessage("");
    setError("");
    setExtractedSkills([]);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const allowedExtensions = ["pdf", "docx"];
    const extension = selectedFile.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setError("Only PDF and DOCX files are allowed.");
      setFile(null);
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must not exceed 5 MB.");
      setFile(null);
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
  }

  async function handleUpload(e) {
    e.preventDefault();

    setMessage("");
    setError("");
    setExtractedSkills([]);

    if (!file) {
      setError("Please select a resume first.");
      return;
    }

    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/job-seeker/login");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/resume/upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Resume upload failed.");
      }

      setMessage(data.message);

      const detectedSkills = data.extractedSkills || [];
      setExtractedSkills(detectedSkills);
      setSelectedSkills(detectedSkills);
      setFile(null);
      e.target.reset();

    } catch (err) {
      setError(err.message || "Unable to upload resume.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmSkills() {
    if (selectedSkills.length === 0) {
      setError("Please select at least one skill.");
      return;
    }

    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/job-seeker/login");
      return;
    }

    setSavingSkills(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/resume/confirm-skills`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            selectedSkills
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save skills.");
      }

      setMessage(data.message);

    } catch (err) {
      setError(err.message || "Unable to save skills.");
    } finally {
      setSavingSkills(false);
    }
  }

  return (
    <div className="upload-resume-page">

      <header className="upload-resume-header">
        <div>
          <h2>Hire<span>Sphere</span></h2>
          <p>Build your career with confidence</p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/job-seeker/dashboard")}
        >
          Back to Dashboard
        </button>
      </header>

      <main className="upload-resume-content">

        <section className="upload-resume-heading">
          <p>YOUR CAREER PROFILE</p>
          <h1>Upload Your Resume</h1>
          <span>
            Upload your latest resume to help us understand your
            skills and discover relevant job opportunities.
          </span>
        </section>

        <form
          className="upload-resume-card"
          onSubmit={handleUpload}
        >

          <div className="upload-icon">
            <span>📄</span>
          </div>

          <h2>Select Your Resume</h2>

          <p className="upload-description">
            Supported formats: PDF and DOCX
            <br />
            Maximum file size: 5 MB
          </p>

          <label
            htmlFor="resume-file"
            className="resume-file-label"
          >
            Choose Resume
          </label>

          <input
            id="resume-file"
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileChange}
            hidden
          />

          {file && (
            <div className="selected-resume">
              📎 {file.name}
            </div>
          )}

          {error && (
            <p className="upload-error">{error}</p>
          )}

          {message && (
            <p className="upload-success">{message}</p>
          )}

          <button
            type="submit"
            className="resume-submit-button"
            disabled={loading}
          >
            {loading ? "Uploading..." : "Upload Resume"}
          </button>

        </form>

        {message && (
          <section className="extracted-skills-section">
            <div className="extracted-skills-heading">
              <p>RESUME ANALYSIS</p>
              <h2>Your Detected Skills</h2>
              <span>
                We identified the following technical skills
                from your resume.
              </span>
            </div>

            <div className="extracted-skills-card">
              <div className="extracted-skills-count">
                <strong>{extractedSkills.length}</strong>
                <span>Skills Detected</span>
              </div>

              {extractedSkills.length > 0 ? (
                <div className="extracted-skills-list">
                  {extractedSkills.map((skill) => (
                    <label className="extracted-skill-tag" key={skill}>
                      <input
                        type="checkbox"
                        checked={selectedSkills.includes(skill)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedSkills(prev => [...prev, skill]);
                          } else {
                            setSelectedSkills(prev =>
                              prev.filter(item => item !== skill)
                            );
                          }
                        }}
                      />

                      {skill}
                    </label>
                  ))}
                </div>
              ) : (
                <p className="no-extracted-skills">
                  No technical skills were detected.
                  You can still update your skills manually
                  from your profile.
                </p>
              )}

              {extractedSkills.length > 0 && (
                <button
                  type="button"
                  className="resume-submit-button"
                  onClick={handleConfirmSkills}
                  disabled={savingSkills || selectedSkills.length === 0}
                >
                  {savingSkills ? "Saving Skills..." : "Confirm Skills"}
                </button>
              )}

              <p className="skills-review-note">
                Please review these detected skills.
                They will not be added to your profile
                until you confirm them.
              </p>
            </div>
          </section>
        )}

      </main>
    </div>
  );
}

export default UploadResume;
