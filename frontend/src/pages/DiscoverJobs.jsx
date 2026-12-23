import API_BASE_URL from "../config/api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function DiscoverJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [analyses, setAnalyses] = useState([]);
  const [filter, setFilter] = useState("all");
  // Job sorting
const [sortBy, setSortBy] = useState("best-match");
  // Advanced job filters
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");
  const [jobTypeFilter, setJobTypeFilter] = useState("");
  const [minExperienceFilter, setMinExperienceFilter] = useState("");
  const [maxExperienceFilter, setMaxExperienceFilter] = useState("");
  const [minSalaryFilter, setMinSalaryFilter] = useState("");
  const [maxSalaryFilter, setMaxSalaryFilter] = useState("");

  // Saved jobs state
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [savingJobIds, setSavingJobIds] = useState([]);

  // Fetch available jobs
  useEffect(() => {
    async function fetchJobs() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/jobs`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to fetch available jobs."
          );
        }

        setJobs(data.jobs || []);
      } catch (err) {
        setError(err.message || "Unable to connect to the server.");
      } finally {
        setLoading(false);
      }
    }

    fetchJobs();
  }, []);

  // Fetch personalized skill analysis
  useEffect(() => {
    async function fetchSkillAnalysis() {
      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/api/skill-analysis`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to fetch skill analysis."
          );
        }

        setAnalyses(data.analyses || []);
      } catch (err) {
        console.error("Skill analysis fetch error:", err);
      }
    }

    fetchSkillAnalysis();
  }, []);

  // Fetch saved jobs
  useEffect(() => {
    async function fetchSavedJobs() {
      try {
        const token = sessionStorage.getItem("token");

        if (!token) {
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

        setSavedJobIds(
          (data.savedJobs || []).map((job) => Number(job.id))
        );
      } catch (err) {
        console.error("Fetch saved jobs error:", err);
      }
    }

    fetchSavedJobs();
  }, []);

  // Save or remove a job
  async function handleSaveJob(jobId) {
    const token = sessionStorage.getItem("token");

    if (!token) {
      alert("Please log in to save jobs.");
      return;
    }

    if (savingJobIds.includes(jobId)) {
      return;
    }

    setSavingJobIds((previous) => [...previous, jobId]);

    const isSaved = savedJobIds.includes(Number(jobId));

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/saved-jobs/${jobId}`,
        {
          method: isSaved ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to update saved job."
        );
      }

      if (isSaved) {
        setSavedJobIds((previous) =>
          previous.filter((id) => id !== Number(jobId))
        );
      } else {
        setSavedJobIds((previous) => [
          ...previous,
          Number(jobId)
        ]);
      }
    } catch (err) {
      alert(err.message || "Unable to update saved job.");
    } finally {
      setSavingJobIds((previous) =>
        previous.filter((id) => id !== jobId)
      );
    }
  }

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
      return JSON.parse(skills || "[]");
    } catch {
      return [];
    }
  }

  // Find skill analysis for a particular job
  function getJobAnalysis(jobId) {
    return analyses.find(
      (analysis) =>
        String(analysis.jobId) === String(jobId)
    );
  }

  // Sort jobs by match percentage and apply all filters
const displayedJobs = [...jobs]
  .sort((a, b) => {
    const matchA =
      getJobAnalysis(a.id)?.matchPercentage ?? 0;

    const matchB =
      getJobAnalysis(b.id)?.matchPercentage ?? 0;

    // Best Match
    if (sortBy === "best-match") {
      return matchB - matchA;
    }

    // Newest Jobs
    if (sortBy === "newest") {
      return new Date(b.created_at) - new Date(a.created_at);
    }

    // Highest Salary
    if (sortBy === "highest-salary") {
      const salaryA =
        a.salary_max == null ? -Infinity : Number(a.salary_max);

      const salaryB =
        b.salary_max == null ? -Infinity : Number(b.salary_max);

      return salaryB - salaryA;
    }

    // Lowest Salary
    if (sortBy === "lowest-salary") {
      const salaryA =
        a.salary_min == null ? Infinity : Number(a.salary_min);

      const salaryB =
        b.salary_min == null ? Infinity : Number(b.salary_min);

      return salaryA - salaryB;
    }

    // Lowest Experience Required
    if (sortBy === "lowest-experience") {
      const experienceA =
        a.min_experience == null
          ? Infinity
          : Number(a.min_experience);

      const experienceB =
        b.min_experience == null
          ? Infinity
          : Number(b.min_experience);

      return experienceA - experienceB;
    }

  // Closing Soon
  if (sortBy === "closing-soon") {
    return new Date(a.expiry_date) - new Date(b.expiry_date);
  }

  return matchB - matchA;
})
  .filter((job) => {
    const percentage =
      getJobAnalysis(job.id)?.matchPercentage ?? 0;

    // Existing match percentage filter
    if (filter === "excellent" && percentage < 80) {
      return false;
    }

    if (
      filter === "good" &&
      (percentage < 60 || percentage >= 80)
    ) {
      return false;
    }

    if (
      filter === "needs-improvement" &&
      percentage >= 60
    ) {
      return false;
    }

    // Job title / keyword search
    const search = searchTerm.trim().toLowerCase();

    if (search) {
      const searchableText = [
        job.job_title,
        job.company_name,
        job.description,
        job.industry,
        ...getSkills(job.required_skills)
      ]
        .join(" ")
        .toLowerCase();

      if (!searchableText.includes(search)) {
        return false;
      }
    }

    // Location filter
    if (
      locationFilter &&
      !String(job.location || "")
        .toLowerCase()
        .includes(locationFilter.toLowerCase())
    ) {
      return false;
    }

    // Industry filter
    if (
      industryFilter &&
      String(job.industry || "").toLowerCase() !==
        industryFilter.toLowerCase()
    ) {
      return false;
    }

    // Job type filter
    if (
      jobTypeFilter &&
      String(job.job_type || "").toLowerCase() !==
        jobTypeFilter.toLowerCase()
    ) {
      return false;
    }

    // Experience range filter
    const jobMinExperience = Number(job.min_experience);
    const jobMaxExperience = Number(
      job.max_experience ?? job.min_experience
    );

    if (minExperienceFilter !== "") {
      if (
        job.max_experience === null ||
        job.max_experience === undefined ||
        !Number.isFinite(jobMaxExperience) ||
        jobMaxExperience < Number(minExperienceFilter)
      ) {
        return false;
      }
    }

    if (maxExperienceFilter !== "") {
      if (
        !Number.isFinite(jobMinExperience) ||
        jobMinExperience > Number(maxExperienceFilter)
      ) {
        return false;
      }
    }

    // Salary range filter
    const jobMinSalary = Number(job.salary_min);
    const jobMaxSalary = Number(job.salary_max);

    if (minSalaryFilter !== "") {
      if (
        job.salary_max === null ||
        job.salary_max === undefined ||
        !Number.isFinite(jobMaxSalary) ||
        jobMaxSalary < Number(minSalaryFilter)
      ) {
        return false;
      }
    }

    if (maxSalaryFilter !== "") {
      if (
        job.salary_min === null ||
        job.salary_min === undefined ||
        !Number.isFinite(jobMinSalary) ||
        jobMinSalary > Number(maxSalaryFilter)
      ) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className="discover-page">
      <header className="discover-header">
        <div>
          <h2>HireSphere</h2>
          <p>Discover your next opportunity</p>
        </div>

        <button
          onClick={() => navigate("/job-seeker/dashboard")}
        >
          Back to Dashboard
        </button>
      </header>

      <main className="discover-content">
        <section className="discover-heading">
          <p className="discover-tag">CAREER OPPORTUNITIES</p>

          <h1>Discover Jobs</h1>

          <p>
            Explore opportunities from recruiters and find roles
            that match your skills and interests.
          </p>
        </section>

        <div className="jobs-count">
          {loading
            ? "Loading opportunities..."
            : `${jobs.length} job(s) available`}
        </div>

        {loading && (
          <div className="jobs-message">
            Loading available jobs...
          </div>
        )}

        {!loading && error && (
          <div className="jobs-message error-message">
            {error}
          </div>
        )}

        {!loading && !error && jobs.length === 0 && (
          <div className="jobs-message">
            <h3>No jobs available right now</h3>
            <p>
              Please check again later for new opportunities.
            </p>
          </div>
        )}

        {!loading && !error && jobs.length > 0 && (
          <>
          {/* Advanced Job Filters */}
            <div className="advanced-filters">
              <h3>Find Your Ideal Job</h3>

              <div className="job-sort-control">
                <label htmlFor="job-sort">Sort Jobs By</label>

                <select
                  id="job-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="best-match">Best Match</option>
                  <option value="newest">Newest Jobs</option>
                  <option value="highest-salary">Highest Salary</option>
                  <option value="lowest-salary">Lowest Salary</option>
                  <option value="lowest-experience">
                    Lowest Experience Required
                  </option>
                  <option value="closing-soon">Closing Soon</option>
                </select>
              </div>

              <div className="advanced-filter-grid">
                <input
                  type="text"
                  placeholder="Search job title, company, or skill"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                >
                  <option value="">All Locations</option>
                  {[...new Set(jobs.map((job) => job.location).filter(Boolean))]
                    .sort()
                    .map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                </select>

                <select
                  value={industryFilter}
                  onChange={(e) => setIndustryFilter(e.target.value)}
                >
                  <option value="">All Industries</option>
                  {[...new Set(jobs.map((job) => job.industry).filter(Boolean))]
                    .sort()
                    .map((industry) => (
                      <option key={industry} value={industry}>
                        {industry}
                      </option>
                    ))}
                </select>

                <select
                  value={jobTypeFilter}
                  onChange={(e) => setJobTypeFilter(e.target.value)}
                >
                  <option value="">All Job Types</option>
                  {[...new Set(jobs.map((job) => job.job_type).filter(Boolean))]
                    .sort()
                    .map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                </select>

                <input
                  type="number"
                  min="0"
                  placeholder="Minimum experience (years)"
                  value={minExperienceFilter}
                  onChange={(e) => setMinExperienceFilter(e.target.value)}
                />

                <input
                  type="number"
                  min="0"
                  placeholder="Maximum experience (years)"
                  value={maxExperienceFilter}
                  onChange={(e) => setMaxExperienceFilter(e.target.value)}
                />

                <input
                  type="number"
                  min="0"
                  placeholder="Minimum salary (₹)"
                  value={minSalaryFilter}
                  onChange={(e) => setMinSalaryFilter(e.target.value)}
                />

                <input
                  type="number"
                  min="0"
                  placeholder="Maximum salary (₹)"
                  value={maxSalaryFilter}
                  onChange={(e) => setMaxSalaryFilter(e.target.value)}
                />
              </div>

              <div className="advanced-filter-footer">
                <span>
                  {displayedJobs.length} matching job(s)
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setLocationFilter("");
                    setIndustryFilter("");
                    setJobTypeFilter("");
                    setMinExperienceFilter("");
                    setMaxExperienceFilter("");
                    setMinSalaryFilter("");
                    setMaxSalaryFilter("");
                    setFilter("all");
                  }}
                >
                  Clear All Filters
                </button>
              </div>
            </div>
            {/* Job Match Filters */}
            <div className="job-filters">
              <button
                className={filter === "all" ? "active" : ""}
                onClick={() => setFilter("all")}
              >
                All Jobs
              </button>

              <button
                className={filter === "excellent" ? "active" : ""}
                onClick={() => setFilter("excellent")}
              >
                Excellent Match (80%+)
              </button>

              <button
                className={filter === "good" ? "active" : ""}
                onClick={() => setFilter("good")}
              >
                Good Match (60–79%)
              </button>

              <button
                className={
                  filter === "needs-improvement" ? "active" : ""
                }
                onClick={() => setFilter("needs-improvement")}
              >
                Below 60%
              </button>
            </div>

            {/* Job Cards */}
            <div className="jobs-grid">
              {displayedJobs.length === 0 ? (
                <div className="jobs-message">
                  <h3>No jobs in this category</h3>
                  <p>
                    Try selecting another match filter.
                  </p>
                </div>
              ) : (
                displayedJobs.map((job) => {
                  const analysis = getJobAnalysis(job.id);

                  const matchedSkills =
                    analysis?.matchedSkills || [];

                  const partiallyMatchedSkills =
                    analysis?.partiallyMatchedSkills || [];

                  const missingSkills =
                    analysis?.missingSkills || [];

                  const matchPercentage =
                    analysis?.matchPercentage ?? 0;

                  const isSaved = savedJobIds.includes(
                    Number(job.id)
                  );

                  const isSaving = savingJobIds.includes(
                    Number(job.id)
                  );

                  return (
                    <article
                      className="job-card"
                      key={job.id}
                    >
                      {/* Personalized Match Recommendation */}
                      <div className="job-recommendation">
                        {analysis ? (
                          <>
                            <span className="match-percentage">
                              {matchPercentage}% Match
                            </span>

                            <span className="recommendation-label">
                              {matchPercentage >= 80
                                ? "Excellent Match"
                                : matchPercentage >= 60
                                ? "Good Match"
                                : "Needs Improvement"}
                            </span>
                          </>
                        ) : (
                          <span className="recommendation-label">
                            Match analysis unavailable
                          </span>
                        )}
                      </div>

                      {/* Skill Match Breakdown */}
                      <div className="job-match-breakdown">
                        <h4>Why This Job Matches You</h4>

                        {analysis ? (
                          <>
                            {/* Exact Matches */}
                            <div className="breakdown-group">
                              <span className="breakdown-title matching-title">
                                Matching Skills
                              </span>

                              <div className="breakdown-skills">
                                {matchedSkills.length > 0 ? (
                                  matchedSkills.map((skill) => (
                                    <span
                                      className="breakdown-skill matching-skill"
                                      key={skill}
                                    >
                                      {skill}
                                    </span>
                                  ))
                                ) : (
                                  <span className="no-skills">
                                    No exact matches
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Partial Matches */}
                            <div className="breakdown-group">
                              <span className="breakdown-title partial-title">
                                Partially Matched Skills
                              </span>

                              <div className="breakdown-skills">
                                {partiallyMatchedSkills.length > 0 ? (
                                  partiallyMatchedSkills.map((skill) => (
                                    <span
                                      className="breakdown-skill partial-skill"
                                      key={skill}
                                    >
                                      {skill} · 50%
                                    </span>
                                  ))
                                ) : (
                                  <span className="no-skills">
                                    No partial matches
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Missing Skills */}
                            <div className="breakdown-group">
                              <span className="breakdown-title missing-title">
                                Skills to Improve
                              </span>

                              <div className="breakdown-skills">
                                {missingSkills.length > 0 ? (
                                  missingSkills.map((skill) => (
                                    <span
                                      className="breakdown-skill missing-skill"
                                      key={skill}
                                    >
                                      {skill}
                                    </span>
                                  ))
                                ) : (
                                  <span className="no-skills">
                                    No missing skills
                                  </span>
                                )}
                              </div>
                            </div>
                          </>
                        ) : (
                          <p className="no-skills">
                            Skill analysis is currently unavailable.
                          </p>
                        )}
                      </div>

                      {/* Job Information */}
                      <div className="job-card-top">
                        <div>
                          <h2>{job.job_title}</h2>
                          <p className="job-company">
                            {job.company_name}
                          </p>
                        </div>

                        <span className="job-type">
                          {job.job_type}
                        </span>
                      </div>

                      {/* Save Job Button */}
                      <button
                        type="button"
                        className={`save-job-button ${
                          isSaved ? "saved" : ""
                        }`}
                        onClick={() => handleSaveJob(job.id)}
                        disabled={isSaving}
                      >
                        {isSaving
                          ? "Please wait..."
                          : isSaved
                          ? "✓ Saved"
                          : "♡ Save Job"}
                      </button>

                      <div className="job-details">
                        <span>
                          📍 {job.location || "Location not specified"}
                        </span>

                        <span>🏢 {job.industry}</span>

                        <span>
                          💼 {job.min_experience}–
                          {job.max_experience ?? "Not specified"} years
                        </span>
                      </div>

                      <p className="job-description">
                        {job.description}
                      </p>

                      <h4>Required Skills</h4>

                      <div className="job-skills">
                        {getSkills(job.required_skills).map(
                          (skill, index) => (
                            <span key={index}>{skill}</span>
                          )
                        )}
                      </div>

                      <div className="job-extra">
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
                          <strong>Openings:</strong> {job.vacancies}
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

                      {/* External Application Link */}
                      <a
                        className="apply-button"
                        href={job.application_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Apply on Company Website ↗
                      </a>
                    </article>
                  );
                })
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default DiscoverJobs;
