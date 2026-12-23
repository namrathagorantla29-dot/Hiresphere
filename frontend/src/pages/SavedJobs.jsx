import API_BASE_URL from "../config/api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function SavedJobs() {
  const navigate = useNavigate();

  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingJobIds, setRemovingJobIds] = useState([]);

  // Fetch saved jobs
  useEffect(() => {
    async function fetchSavedJobs() {
      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          navigate("/job-seeker/login");
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/api/saved-jobs`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to fetch saved jobs."
          );
        }

        setSavedJobs(data.savedJobs || []);
      } catch (err) {
        setError(err.message || "Unable to load saved jobs.");
      } finally {
        setLoading(false);
      }
    }

    fetchSavedJobs();
  }, [navigate]);

  // Format salary
  function formatSalary(amount) {
    if (amount === null || amount === undefined) {
      return "Not specified";
    }

    return "₹" + Number(amount).toLocaleString("en-IN");
  }

  // Convert required skills into an array
  function getSkills(skills) {
    if (Array.isArray(skills)) {
      return skills;
    }

    try {
      const parsed = JSON.parse(skills || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  // Remove saved job
  async function handleRemoveJob(jobId) {
    const token = sessionStorage.getItem("token");

    if (!token || removingJobIds.includes(Number(jobId))) {
      return;
    }

    setRemovingJobIds((previous) => [
      ...previous,
      Number(jobId)
    ]);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/saved-jobs/${jobId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to remove saved job."
        );
      }

      setSavedJobs((previous) =>
        previous.filter((job) => Number(job.id) !== Number(jobId))
      );
    } catch (err) {
      alert(err.message || "Unable to remove saved job.");
    } finally {
      setRemovingJobIds((previous) =>
        previous.filter((id) => id !== Number(jobId))
      );
    }
  }

  return (
    <div className="saved-jobs-page">

      {/* Header */}
      <header className="saved-jobs-header">
        <div>
          <h2>Hire<span>Sphere</span></h2>
          <p>Your bookmarked opportunities</p>
        </div>

        <button
          className="saved-back-button"
          onClick={() => navigate("/job-seeker/dashboard")}
        >
          ← Dashboard
        </button>
      </header>

      <main className="saved-jobs-content">

        {/* Page Heading */}
        <section className="saved-jobs-heading">
          <span className="saved-eyebrow">
            YOUR CAREER SHORTLIST
          </span>

          <h1>Saved Jobs</h1>

          <p>
            All your bookmarked opportunities, together in one place.
            Revisit them whenever you're ready to take the next step.
          </p>
        </section>

        {/* Saved Jobs Count */}
        {!loading && !error && (
          <div className="saved-jobs-count">
            <span>♡</span>
            {savedJobs.length} Saved Opportunity
            {savedJobs.length !== 1 ? "ies" : ""}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="saved-jobs-message">
            Loading your saved jobs...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="saved-jobs-message saved-error">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && savedJobs.length === 0 && (
          <div className="saved-empty-state">
            <div className="saved-empty-icon">♡</div>

            <h2>No Saved Jobs Yet</h2>

            <p>
              You haven't bookmarked any opportunities.
              Explore available jobs and save the ones that interest you.
            </p>

            <button
              className="saved-explore-button"
              onClick={() => navigate("/job-seeker/jobs")}
            >
              Explore Jobs ↗
            </button>
          </div>
        )}

        {/* Saved Job Cards */}
        {!loading && !error && savedJobs.length > 0 && (
          <div className="saved-jobs-grid">
            {savedJobs.map((job) => {
              const isRemoving = removingJobIds.includes(
                Number(job.id)
              );

              return (
                <article
                  className="saved-job-card"
                  key={job.id}
                >
                  <div className="saved-job-top">
                    <div>
                      <span className="saved-job-label">
                        ♡ BOOKMARKED
                      </span>

                      <h2>{job.job_title}</h2>

                      <p className="saved-company">
                        {job.company_name}
                      </p>
                    </div>

                    <span className="saved-job-type">
                      {job.job_type}
                    </span>
                  </div>

                  <div className="saved-job-details">
                    <span>
                      📍 {job.location || "Location not specified"}
                    </span>

                    <span>
                      🏢 {job.industry || "Industry not specified"}
                    </span>

                    <span>
                      💼 {job.min_experience ?? 0}–
                      {job.max_experience ?? "Not specified"} years
                    </span>
                  </div>

                  <p className="saved-job-description">
                    {job.description}
                  </p>

                  <h4>Required Skills</h4>

                  <div className="saved-job-skills">
                    {getSkills(job.required_skills).length > 0 ? (
                      getSkills(job.required_skills).map(
                        (skill, index) => (
                          <span key={index}>{skill}</span>
                        )
                      )
                    ) : (
                      <span>No specific skills listed</span>
                    )}
                  </div>

                  <div className="saved-job-extra">
                    <p>
                      <strong>Qualifications:</strong>{" "}
                      {job.qualifications || "Not specified"}
                    </p>

                    <p>
                      <strong>Salary:</strong>{" "}
                      {formatSalary(job.salary_min)} –{" "}
                      {formatSalary(job.salary_max)}
                    </p>

                    <p>
                      <strong>Openings:</strong>{" "}
                      {job.vacancies ?? "Not specified"}
                    </p>

                    <p>
                      <strong>Last Date:</strong>{" "}
                      {job.expiry_date
                        ? new Date(job.expiry_date).toLocaleDateString(
                            "en-IN"
                          )
                        : "Not specified"}
                    </p>
                  </div>

                  <div className="saved-job-actions">
                    <a
                      className="saved-apply-button"
                      href={job.application_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Apply on Company Website ↗
                    </a>

                    <button
                      className="saved-remove-button"
                      onClick={() => handleRemoveJob(job.id)}
                      disabled={isRemoving}
                    >
                      {isRemoving
                        ? "Removing..."
                        : "Remove ♡"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

      </main>
    </div>
  );
}

export default SavedJobs;
