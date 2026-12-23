import API_BASE_URL from "../config/api";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function PostJob() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    jobTitle: "",
    industry: "",
    description: "",
    requiredSkills: "",
    qualifications: "",
    minExperience: "0",
    maxExperience: "",
    location: "",
    jobType: "Full-time",
    salaryMin: "",
    salaryMax: "",
    vacancies: "1",
    expiryDate: "",
    applicationUrl: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const token = sessionStorage.getItem("recruiterToken");

    if (!token) {
      navigate("/recruiter/login");
      return;
    }

    const requiredSkills = formData.requiredSkills
      .split(",")
      .map(skill => skill.trim())
      .filter(skill => skill !== "");

    if (requiredSkills.length === 0) {
      setError("Please enter at least one required skill.");
      return;
    }

    if (
      Number(formData.minExperience) < 0 ||
      (formData.maxExperience !== "" &&
        Number(formData.maxExperience) < Number(formData.minExperience))
    ) {
      setError("Please enter valid experience values.");
      return;
    }

    if (
      formData.salaryMin !== "" &&
      formData.salaryMax !== "" &&
      Number(formData.salaryMax) < Number(formData.salaryMin)
    ) {
      setError("Maximum salary must be greater than minimum salary.");
      return;
    }

    if (Number(formData.vacancies) < 1) {
      setError("At least one vacancy is required.");
      return;
    }

    const jobData = {
      ...formData,
      requiredSkills,
      minExperience: Number(formData.minExperience),
      maxExperience:
        formData.maxExperience === ""
          ? null
          : Number(formData.maxExperience),
      salaryMin:
        formData.salaryMin === ""
          ? null
          : Number(formData.salaryMin),
      salaryMax:
        formData.salaryMax === ""
          ? null
          : Number(formData.salaryMax),
      vacancies: Number(formData.vacancies)
    };

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/jobs`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(jobData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to post job.");
      }

      setSuccess("Job posted successfully! Job ID: " + data.jobId);

      setFormData({
        jobTitle: "",
        industry: "",
        description: "",
        requiredSkills: "",
        qualifications: "",
        minExperience: "0",
        maxExperience: "",
        location: "",
        jobType: "Full-time",
        salaryMin: "",
        salaryMax: "",
        vacancies: "1",
        expiryDate: "",
        applicationUrl: ""
      });

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="post-job-page">
      <div className="post-job-container">

        <Link to="/recruiter/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        <h1>Post a New Job</h1>
        <p className="post-job-subtitle">
          Create a job opportunity and discover suitable candidates.
        </p>

        <form onSubmit={handleSubmit} className="post-job-form">

          <h3>Basic Job Information</h3>

          <label>Job Title *</label>
          <input
            type="text"
            name="jobTitle"
            value={formData.jobTitle}
            onChange={handleChange}
            placeholder="Example: Software Developer"
            required
          />

          <label>Industry *</label>
          <input
            type="text"
            name="industry"
            value={formData.industry}
            onChange={handleChange}
            placeholder="Example: Information Technology"
            required
          />

          <label>Job Description *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the job responsibilities..."
            rows="5"
            required
          />

          <label>Required Skills *</label>
          <input
            type="text"
            name="requiredSkills"
            value={formData.requiredSkills}
            onChange={handleChange}
            placeholder="Python, SQL, React, Java"
            required
          />
          <small>Separate skills using commas.</small>

          <label>Educational Qualifications</label>
          <textarea
            name="qualifications"
            value={formData.qualifications}
            onChange={handleChange}
            placeholder="Example: B.Tech, BCA, MCA"
            rows="3"
          />

          <h3>Experience and Job Details</h3>

          <div className="form-row">
            <div>
              <label>Minimum Experience (Years)</label>
              <input
                type="number"
                name="minExperience"
                min="0"
                step="0.5"
                value={formData.minExperience}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Maximum Experience (Years)</label>
              <input
                type="number"
                name="maxExperience"
                min="0"
                step="0.5"
                value={formData.maxExperience}
                onChange={handleChange}
              />
            </div>
          </div>

          <label>Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Example: Hyderabad"
          />

          <label>Job Type</label>
          <select
            name="jobType"
            value={formData.jobType}
            onChange={handleChange}
          >
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Internship">Internship</option>
            <option value="Contract">Contract</option>
            <option value="Remote">Remote</option>
          </select>

          <h3>Salary and Vacancies</h3>

          <div className="form-row">
            <div>
              <label>Minimum Salary (₹ per year)</label>
              <input
                type="number"
                name="salaryMin"
                min="0"
                value={formData.salaryMin}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Maximum Salary (₹ per year)</label>
              <input
                type="number"
                name="salaryMax"
                min="0"
                value={formData.salaryMax}
                onChange={handleChange}
              />
            </div>
          </div>

          <label>Number of Vacancies *</label>
          <input
            type="number"
            name="vacancies"
            min="1"
            value={formData.vacancies}
            onChange={handleChange}
            required
          />

          <h3>Application Details</h3>

          <label>Application Expiry Date *</label>
          <input
            type="date"
            name="expiryDate"
            min={new Date().toLocaleDateString("en-CA")}
            value={formData.expiryDate}
            onChange={handleChange}
            required
          />

          <label>Official Company Application URL *</label>
          <input
            type="url"
            name="applicationUrl"
            value={formData.applicationUrl}
            onChange={handleChange}
            placeholder="https://company.com/careers/apply"
            required
          />

          {error && <p className="form-error">{error}</p>}
          {success && <p className="form-success">{success}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Publishing Job..." : "Publish Job"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default PostJob;
