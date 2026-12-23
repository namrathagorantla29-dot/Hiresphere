import { useState } from "react";
import API_BASE_URL from "../config/api";

function ResumeAnalyzer() {
    const [resume, setResume] = useState(null);
    const [jobDescription, setJobDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [results, setResults] = useState(null);

    const handleFileChange = (event) => {
        const file = event.target.files[0];

        setError("");
        setResults(null);

        if (!file) {
            setResume(null);
            return;
        }

        const allowedTypes = [
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Please upload a PDF or DOCX file.");
            setResume(null);
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Resume size must be below 5 MB.");
            setResume(null);
            event.target.value = "";
            return;
        }

        setResume(file);
    };

    const handleAnalyze = async (event) => {
        event.preventDefault();

        setError("");
        setResults(null);

        if (!resume) {
            setError("Please upload your resume first.");
            return;
        }

        if (!jobDescription.trim()) {
            setError("Please enter the job description.");
            return;
        }

        const token = sessionStorage.getItem("token");

        if (!token) {
            setError("Your session has expired. Please log in again.");
            return;
        }

        const formData = new FormData();
        formData.append("resume", resume);
        formData.append("jobDescription", jobDescription);

        try {
            setLoading(true);

            const response = await fetch(
                `${API_BASE_URL}/api/resume-analyzer/analyze`,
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
                throw new Error(
                    data.message || "Resume analysis failed."
                );
            }

            setResults(data.analysis);

        } catch (err) {
            setError(
                err.message || "Unable to connect to the server."
            );
        } finally {
            setLoading(false);
        }
    };

    const getScoreClass = (score) => {
        if (score >= 80) return "score-high";
        if (score >= 60) return "score-medium";
        return "score-low";
    };

    const atsBreakdown = results?.atsAnalysis?.breakdown;
    const atsAvailability = results?.atsAnalysis?.availability;

    return (
        <div className="resume-analyzer-page">

            {/* HEADER */}

            <header className="analyzer-header">
                <div>
                    <p className="analyzer-eyebrow">
                        HIRESPHERE INTELLIGENCE
                    </p>

                    <h1>AI Resume Analyzer</h1>

                    <p className="analyzer-subtitle">
                        Understand your resume strength, identify
                        missing keywords and improve your job readiness.
                    </p>
                </div>
            </header>

            {/* INPUT FORM */}

            <form
                className="analyzer-form"
                onSubmit={handleAnalyze}
            >
                <div className="analyzer-input-grid">

                    {/* RESUME UPLOAD */}

                    <section className="analyzer-card upload-card">

                        <div className="section-heading">
                            <span className="section-icon">📄</span>

                            <div>
                                <h2>Upload Your Resume</h2>
                                <p>Choose your latest resume</p>
                            </div>
                        </div>

                        <label
                            htmlFor="resume-upload"
                            className="upload-area"
                        >
                            <span className="upload-icon">↑</span>

                            <strong>
                                {resume
                                    ? resume.name
                                    : "Click to upload your resume"}
                            </strong>

                            <span>
                                PDF or DOCX · Maximum 5 MB
                            </span>
                        </label>

                        <input
                            id="resume-upload"
                            type="file"
                            accept=".pdf,.docx"
                            onChange={handleFileChange}
                            hidden
                        />

                        {resume && (
                            <p className="file-success">
                                ✓ Resume selected successfully
                            </p>
                        )}

                    </section>

                    {/* JOB DESCRIPTION */}

                    <section className="analyzer-card description-card">

                        <div className="section-heading">
                            <span className="section-icon">💼</span>

                            <div>
                                <h2>Job Description</h2>
                                <p>Paste the job description below</p>
                            </div>
                        </div>

                        <textarea
                            className="job-description-input"
                            placeholder="Paste the complete job description here..."
                            value={jobDescription}
                            onChange={(event) => {
                                setJobDescription(event.target.value);
                                setResults(null);
                            }}
                            maxLength={20000}
                            rows={8}
                        />

                        <span className="character-count">
                            {jobDescription.length}/20000 characters
                        </span>

                    </section>

                </div>

                {/* ERROR MESSAGE */}

                {error && (
                    <div className="analyzer-error">
                        {error}
                    </div>
                )}

                {/* ANALYZE BUTTON */}

                <button
                    type="submit"
                    className="analyze-button"
                    disabled={loading}
                >
                    {loading
                        ? "Analyzing your resume..."
                        : "Analyze My Resume →"}
                </button>

                <p className="privacy-note">
                    🔒 This analyzer uses in-memory file processing and
                    does not intentionally store your uploaded resume.
                </p>

            </form>

            {/* ANALYSIS RESULTS */}

            {results && (
                <section className="analysis-results">

                    <div className="results-heading">

                        <p className="analyzer-eyebrow">
                            YOUR ANALYSIS REPORT
                        </p>

                        <h2>Resume Analysis Results</h2>

                        <p>
                            Review your strengths and areas that
                            need improvement.
                        </p>

                    </div>

                    {/* SCORE CARDS */}

                    <div className="score-grid">

                        <div className="result-card score-card">

                            <span>Job Match Score</span>

                            <strong
                                className={
                                    results.skillAnalysisAvailable
                                        ? getScoreClass(results.score)
                                        : ""
                                }
                            >
                                {results.skillAnalysisAvailable
                                    ? `${results.score}%`
                                    : "N/A"}
                            </strong>

                            <p>
                                {results.skillAnalysisAvailable
                                    ? "Based on detected technical skills"
                                    : "Technical skill requirements could not be identified"}
                            </p>

                        </div>

                        <div className="result-card score-card">

                            <span>ATS Readiness Estimate</span>

                            <strong
                                className={getScoreClass(
                                    results.atsAnalysis.totalScore
                                )}
                            >
                                {results.atsAnalysis.totalScore}/100
                            </strong>

                            <p>
                                Rule-based resume assessment
                            </p>

                        </div>

                    </div>

                    {/* ATS BREAKDOWN */}

                    <div className="result-card">

                        <h3>ATS Readiness Estimate Breakdown</h3>

                        {atsBreakdown && (
                            <div className="breakdown-grid">

                                {Object.entries(atsBreakdown).map(
                                    ([key, value]) => (

                                        <div
                                            className="breakdown-item"
                                            key={key}
                                        >

                                            <span>
                                                {key.replace(
                                                    /([A-Z])/g,
                                                    " $1"
                                                ).replace(
                                                    /^./,
                                                    char => char.toUpperCase()
                                                )}
                                            </span>

                                            <strong>
                                                {atsAvailability?.[key] === false
                                                    ? "Not evaluated"
                                                    : `${value} points`}
                                            </strong>

                                        </div>

                                    )
                                )}

                            </div>
                        )}

                    </div>

                    {/* TECHNICAL SKILLS ANALYSIS */}

                    <div className="result-card">

                        <h3>Technical Skills Analysis</h3>

                        {results.skillAnalysisAvailable ? (

                            <>

                                <p className="skill-match-summary">
                                    Matched {results.matchedSkills.length} out of{" "}
                                    {results.requiredSkills.length} required skills.
                                </p>

                                <div className="skill-result-grid">

                                    {/* MATCHED SKILLS */}

                                    <div>

                                        <h4 className="success-heading">
                                            ✓ Matched Skills
                                        </h4>

                                        <div className="result-tags">

                                            {results.matchedSkills.length > 0
                                                ? results.matchedSkills.map(skill => (
                                                    <span
                                                        className="result-tag matched-tag"
                                                        key={skill}
                                                    >
                                                        {skill}
                                                    </span>
                                                ))
                                                : <p>No matched skills found.</p>
                                            }

                                        </div>

                                    </div>

                                    {/* MISSING SKILLS */}

                                    <div>

                                        <h4 className="missing-heading">
                                            ✕ Missing Skills
                                        </h4>

                                        <div className="result-tags">

                                            {results.missingSkills.length > 0
                                                ? results.missingSkills.map(skill => (
                                                    <span
                                                        className="result-tag missing-tag"
                                                        key={skill}
                                                    >
                                                        {skill}
                                                    </span>
                                                ))
                                                : <p>No missing skills found.</p>
                                            }

                                        </div>

                                    </div>

                                </div>

                            </>

                        ) : (

                            <p className="analyzer-info">
                                {results.skillAnalysisMessage ||
                                    "Technical skill requirements could not be identified from the job description."}
                            </p>

                        )}

                    </div>

                    {/* KEYWORD ANALYSIS */}

                    <div className="result-card">

                        <h3>ATS Keyword Analysis</h3>

                        {results.keywordAnalysisAvailable === false ? (

                            <p className="analyzer-info">
                                Relevant job description keywords could not
                                be identified for comparison.
                            </p>

                        ) : (

                            <div className="skill-result-grid">

                                {/* MATCHED KEYWORDS */}

                                <div>

                                    <h4 className="success-heading">
                                        ✓ Keywords Found
                                    </h4>

                                    <div className="result-tags">

                                        {results.matchedKeywords?.length > 0
                                            ? results.matchedKeywords.map(keyword => (
                                                <span
                                                    className="result-tag matched-tag"
                                                    key={keyword}
                                                >
                                                    {keyword}
                                                </span>
                                            ))
                                            : <p>No matching keywords found.</p>
                                        }

                                    </div>

                                </div>

                                {/* MISSING KEYWORDS */}

                                <div>

                                    <h4 className="missing-heading">
                                        ✕ Missing Keywords
                                    </h4>

                                    <div className="result-tags">

                                        {results.missingKeywords?.length > 0
                                            ? results.missingKeywords.map(keyword => (
                                                <span
                                                    className="result-tag missing-tag"
                                                    key={keyword}
                                                >
                                                    {keyword}
                                                </span>
                                            ))
                                            : <p>No missing keywords found.</p>
                                        }

                                    </div>

                                </div>

                            </div>

                        )}

                    </div>

                    {/* BULLET POINT SUGGESTIONS */}

                    <div className="result-card">

                        <h3>Bullet Point Improvement Suggestions</h3>

                        {results.bulletSuggestions?.length > 0 ? (

                            <div className="suggestion-list">

                                {results.bulletSuggestions.map(
                                    (item, index) => (

                                        <div
                                            className="suggestion-item"
                                            key={index}
                                        >

                                            <span className="suggestion-number">
                                                {index + 1}
                                            </span>

                                            <div>

                                                <p className="original-text">
                                                    <strong>Original:</strong>
                                                    {" "}{item.original}
                                                </p>

                                                <p className="improved-text">
                                                    <strong>Suggestion:</strong>
                                                    {" "}{item.suggestion}
                                                </p>

                                                <p className="suggestion-reason">
                                                    <strong>Why:</strong>{" "}
                                                    {item.reason ||
                                                        "This wording may help make your contribution clearer."}
                                                </p>

                                                <p className="suggestion-verification">
                                                    Please verify that this
                                                    suggestion accurately describes
                                                    your actual contribution before
                                                    using it.
                                                </p>

                                            </div>

                                        </div>

                                    )
                                )}

                            </div>

                        ) : (

                            <p>
                                No weak phrases were detected in the
                                extracted resume text. This does not
                                necessarily mean that every bullet point
                                is already strong.
                            </p>

                        )}

                    </div>

                    {/* DISCLAIMER */}

                    <p className="analysis-disclaimer">

                        Note: The ATS readiness score and keyword suggestions
                        are rule-based estimates, not scores from a
                        commercial ATS platform. Review all suggestions
                        and include only information that accurately
                        represents your experience.

                    </p>

                </section>
            )}

        </div>
    );
}

export default ResumeAnalyzer;
