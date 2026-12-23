
import React, { useEffect, useState } from "react";

function ManageJobs() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [editingJob, setEditingJob] = useState(null);
    const [saving, setSaving] = useState(false);

    const token =
        sessionStorage.getItem("recruiterToken") ||
        sessionStorage.getItem("token");

    const emptyForm = {
        jobTitle: "",
        industry: "",
        description: "",
        requiredSkills: "",
        qualifications: "",
        minExperience: 0,
        maxExperience: 0,
        location: "",
        jobType: "Full-time",
        salaryMin: "",
        salaryMax: "",
        vacancies: 1,
        expiryDate: "",
        applicationUrl: ""
    };

    const [form, setForm] = useState(emptyForm);

    // Fetch recruiter's jobs
    const fetchJobs = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:5000/api/jobs/my-jobs",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to fetch jobs.");
            }

            setJobs(data.jobs || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            setError("Recruiter login session not found. Please log in again.");
            setLoading(false);
            return;
        }

        fetchJobs();
    }, []);

    // Convert database job details into editable form
    const handleEdit = (job) => {
        let skills = [];

        try {
            skills = Array.isArray(job.required_skills)
                ? job.required_skills
                : JSON.parse(job.required_skills || "[]");
        } catch {
            skills = [];
        }

        setForm({
            jobTitle: job.job_title || "",
            industry: job.industry || "",
            description: job.description || "",
            requiredSkills: skills.join(", "),
            qualifications: job.qualifications || "",
            minExperience: job.min_experience ?? 0,
            maxExperience: job.max_experience ?? 0,
            location: job.location || "",
            jobType: job.job_type || "Full-time",
            salaryMin: job.salary_min ?? "",
            salaryMax: job.salary_max ?? "",
            vacancies: job.vacancies ?? 1,
            expiryDate: job.expiry_date
                ? String(job.expiry_date).slice(0, 10)
                : "",
            applicationUrl: job.application_url || ""
        });

        setEditingJob(job.id);
        setError("");
        setSuccess("");
    };

    // Handle form changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Save edited job
    const handleUpdate = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const requiredSkills = form.requiredSkills
                .split(",")
                .map((skill) => skill.trim())
                .filter(Boolean);

            const updatedJob = {
                ...form,
                requiredSkills,
                minExperience: Number(form.minExperience),
                maxExperience: Number(form.maxExperience),
                salaryMin: form.salaryMin === "" ? null : Number(form.salaryMin),
                salaryMax: form.salaryMax === "" ? null : Number(form.salaryMax),
                vacancies: Number(form.vacancies)
            };

            const response = await fetch(
                `http://localhost:5000/api/jobs/${editingJob}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(updatedJob)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update job.");
            }

            setSuccess("Job updated successfully!");
            setEditingJob(null);
            setForm(emptyForm);

            await fetchJobs();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // Close a job posting
    const handleCloseJob = async (jobId) => {
        const confirmClose = window.confirm(
            "Are you sure you want to close this job posting?"
        );

        if (!confirmClose) return;

        try {
            setError("");
            setSuccess("");

            const response = await fetch(
                `http://localhost:5000/api/jobs/${jobId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to close job.");
            }

            setSuccess("Job posting closed successfully!");
            await fetchJobs();
        } catch (err) {
            setError(err.message);
        }
    };

    const inputStyle = {
        width: "100%",
        padding: "12px",
        marginTop: "7px",
        marginBottom: "15px",
        borderRadius: "8px",
        border: "1px solid #343b58",
        background: "#171c30",
        color: "#ffffff",
        boxSizing: "border-box",
        fontSize: "14px"
    };

    const labelStyle = {
        color: "#cbd5e1",
        fontSize: "14px",
        fontWeight: "600"
    };

    const buttonStyle = {
        padding: "10px 18px",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: "600",
        fontSize: "14px"
    };

    return (
        <div style={{
            minHeight: "100vh",
            padding: "40px 6%",
            background: "linear-gradient(135deg, #090d1c, #11182c)",
            color: "#ffffff"
        }}>

            <div style={{ marginBottom: "30px" }}>
                <h1 style={{ fontSize: "30px", marginBottom: "8px" }}>
                    Manage Jobs
                </h1>

                <p style={{ color: "#9ca9c5" }}>
                    View, update and manage your job postings.
                </p>
            </div>

            {error && (
                <div style={{
                    background: "#3b1722",
                    color: "#ffb4c0",
                    padding: "13px",
                    borderRadius: "8px",
                    marginBottom: "18px"
                }}>
                    {error}
                </div>
            )}

            {success && (
                <div style={{
                    background: "#12372d",
                    color: "#9af0c9",
                    padding: "13px",
                    borderRadius: "8px",
                    marginBottom: "18px"
                }}>
                    {success}
                </div>
            )}

            {loading ? (
                <p style={{ color: "#aab5cc" }}>Loading your job postings...</p>
            ) : jobs.length === 0 ? (
                <div style={{
                    background: "#171d32",
                    padding: "35px",
                    borderRadius: "14px",
                    textAlign: "center",
                    border: "1px solid #29334f"
                }}>
                    <h3>No Job Postings Yet</h3>
                    <p style={{ color: "#9ca9c5" }}>
                        Your posted jobs will appear here.
                    </p>
                </div>
            ) : (
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                    gap: "22px"
                }}>
                    {jobs.map((job) => {
                        const isOpen =
                            String(job.status || "open").toLowerCase() === "open";

                        return (
                            <div
                                key={job.id}
                                style={{
                                    background: "#171d32",
                                    border: "1px solid #29334f",
                                    borderRadius: "14px",
                                    padding: "23px",
                                    boxShadow: "0 8px 25px rgba(0,0,0,0.2)"
                                }}
                            >
                                <div style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    gap: "10px",
                                    alignItems: "center"
                                }}>
                                    <span style={{
                                        background: isOpen ? "#123b30" : "#3b2730",
                                        color: isOpen ? "#79e8b5" : "#ffabb8",
                                        padding: "5px 11px",
                                        borderRadius: "20px",
                                        fontSize: "12px"
                                    }}>
                                        {job.status || "open"}
                                    </span>

                                    <span style={{
                                        color: "#8e9ab6",
                                        fontSize: "12px"
                                    }}>
                                        Job ID: {job.id}
                                    </span>
                                </div>

                                <h2 style={{
                                    fontSize: "20px",
                                    marginTop: "18px",
                                    marginBottom: "8px"
                                }}>
                                    {job.job_title}
                                </h2>

                                <p style={{ color: "#aab5cc", fontSize: "14px" }}>
                                    {job.industry}
                                </p>

                                <div style={{
                                    color: "#c2cbe0",
                                    fontSize: "14px",
                                    lineHeight: "1.9",
                                    marginTop: "18px"
                                }}>
                                    <p>📍 {job.location || "Not specified"}</p>
                                    <p>💼 {job.job_type || "Not specified"}</p>
                                    <p>👥 Vacancies: {job.vacancies ?? "Not specified"}</p>
                                    <p>
                                        ⭐ Experience: {job.min_experience ?? 0} -{" "}
                                        {job.max_experience ?? 0} years
                                    </p>
                                </div>

                                <div style={{
                                    display: "flex",
                                    gap: "10px",
                                    marginTop: "22px",
                                    flexWrap: "wrap"
                                }}>
                                    <button
                                        onClick={() => handleEdit(job)}
                                        disabled={!isOpen}
                                        style={{
                                            ...buttonStyle,
                                            background: "#635bdb",
                                            color: "#fff",
                                            opacity: isOpen ? 1 : 0.5
                                        }}
                                    >
                                        Edit Job
                                    </button>

                                    <button
                                        onClick={() => handleCloseJob(job.id)}
                                        disabled={!isOpen}
                                        style={{
                                            ...buttonStyle,
                                            background: "#542433",
                                            color: "#ffb5c2",
                                            opacity: isOpen ? 1 : 0.5
                                        }}
                                    >
                                        Close Job
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Edit Job Form */}
            {editingJob !== null && (
                <div style={{
                    position: "fixed",
                    inset: 0,
                    zIndex: 1000,
                    background: "rgba(0,0,0,0.78)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    padding: "20px"
                }}>
                    <div style={{
                        background: "#11182c",
                        border: "1px solid #343e5d",
                        borderRadius: "15px",
                        padding: "25px",
                        width: "100%",
                        maxWidth: "700px",
                        maxHeight: "90vh",
                        overflowY: "auto"
                    }}>
                        <h2 style={{ marginTop: 0 }}>Edit Job Posting</h2>

                        <form onSubmit={handleUpdate}>
                            <label style={labelStyle}>Job Title</label>
                            <input
                                style={inputStyle}
                                name="jobTitle"
                                value={form.jobTitle}
                                onChange={handleChange}
                                required
                            />

                            <label style={labelStyle}>Industry</label>
                            <input
                                style={inputStyle}
                                name="industry"
                                value={form.industry}
                                onChange={handleChange}
                                required
                            />

                            <label style={labelStyle}>Job Description</label>
                            <textarea
                                style={{ ...inputStyle, minHeight: "110px" }}
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                required
                            />

                            <label style={labelStyle}>
                                Required Skills (comma-separated)
                            </label>
                            <input
                                style={inputStyle}
                                name="requiredSkills"
                                value={form.requiredSkills}
                                onChange={handleChange}
                                required
                            />

                            <label style={labelStyle}>Qualifications</label>
                            <textarea
                                style={{ ...inputStyle, minHeight: "70px" }}
                                name="qualifications"
                                value={form.qualifications}
                                onChange={handleChange}
                            />

                            <div style={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: "15px"
                            }}>
                                <div>
                                    <label style={labelStyle}>Minimum Experience</label>
                                    <input
                                        style={inputStyle}
                                        type="number"
                                        min="0"
                                        name="minExperience"
                                        value={form.minExperience}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label style={labelStyle}>Maximum Experience</label>
                                    <input
                                        style={inputStyle}
                                        type="number"
                                        min="0"
                                        name="maxExperience"
                                        value={form.maxExperience}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label style={labelStyle}>Minimum Salary</label>
                                    <input
                                        style={inputStyle}
                                        type="number"
                                        min="0"
                                        name="salaryMin"
                                        value={form.salaryMin}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label style={labelStyle}>Maximum Salary</label>
                                    <input
                                        style={inputStyle}
                                        type="number"
                                        min="0"
                                        name="salaryMax"
                                        value={form.salaryMax}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label style={labelStyle}>Vacancies</label>
                                    <input
                                        style={inputStyle}
                                        type="number"
                                        min="1"
                                        name="vacancies"
                                        value={form.vacancies}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label style={labelStyle}>Job Type</label>
                                    <select
                                        style={inputStyle}
                                        name="jobType"
                                        value={form.jobType}
                                        onChange={handleChange}
                                    >
                                        <option>Full-time</option>
                                        <option>Part-time</option>
                                        <option>Internship</option>
                                        <option>Contract</option>
                                        <option>Remote</option>
                                    </select>
                                </div>
                            </div>

                            <label style={labelStyle}>Location</label>
                            <input
                                style={inputStyle}
                                name="location"
                                value={form.location}
                                onChange={handleChange}
                            />

                            <label style={labelStyle}>Application Deadline</label>
                            <input
                                style={inputStyle}
                                type="date"
                                name="expiryDate"
                                value={form.expiryDate}
                                onChange={handleChange}
                                required
                            />

                            <label style={labelStyle}>Official Application URL</label>
                            <input
                                style={inputStyle}
                                type="url"
                                name="applicationUrl"
                                value={form.applicationUrl}
                                onChange={handleChange}
                                required
                            />

                            <div style={{
                                display: "flex",
                                gap: "12px",
                                marginTop: "10px"
                            }}>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    style={{
                                        ...buttonStyle,
                                        background: "#635bdb",
                                        color: "#fff"
                                    }}
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingJob(null);
                                        setForm(emptyForm);
                                    }}
                                    style={{
                                        ...buttonStyle,
                                        background: "#30394f",
                                        color: "#fff"
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManageJobs;
