
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";

function InterestedCandidates() {
    const navigate = useNavigate();
    const [interests, setInterests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const token = sessionStorage.getItem("recruiterToken");

        if (!token) {
            navigate("/recruiter/login", { replace: true });
            return;
        }

        const fetchInterests = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/interests/recruiter`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to load interested candidates."
                    );
                }

                setInterests(data.interests || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchInterests();
    }, [navigate]);

    const getSkills = (skills) => {
        if (!skills) return [];

        if (Array.isArray(skills)) return skills;

        try {
            const parsed = JSON.parse(skills);
            if (Array.isArray(parsed)) return parsed;
        } catch {
            // Handle comma-separated skills.
        }

        return String(skills)
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean);
    };

    const cardStyle = {
        background: "#171d32",
        border: "1px solid #29334f",
        borderRadius: "15px",
        padding: "24px",
        boxShadow: "0 8px 25px rgba(0,0,0,0.18)"
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div style={{
            minHeight: "100vh",
            padding: "40px 6%",
            background: "linear-gradient(135deg, #090d1c, #11182c)",
            color: "#ffffff"
        }}>
            <button
                onClick={() => navigate("/recruiter/dashboard")}
                style={{
                    border: "1px solid #343b58",
                    background: "#202944",
                    color: "#ffffff",
                    padding: "10px 17px",
                    borderRadius: "8px",
                    cursor: "pointer",
                    marginBottom: "28px"
                }}
            >
                ← Back to Dashboard
            </button>

            <div style={{ marginBottom: "30px" }}>
                <p style={{
                    color: "#a78bfa",
                    fontSize: "12px",
                    letterSpacing: "2px",
                    fontWeight: "700"
                }}>
                    YOUR RECRUITMENT ACTIVITY
                </p>

                <h1 style={{ fontSize: "30px", margin: "8px 0" }}>
                    Interested Candidates
                </h1>

                <p style={{ color: "#9ca9c5" }}>
                    Review the candidates whose profiles you have expressed interest in.
                </p>
            </div>

            {loading ? (
                <p style={{ color: "#aab5cc" }}>
                    Loading interested candidates...
                </p>
            ) : error ? (
                <div style={{
                    ...cardStyle,
                    color: "#ffb4c0",
                    background: "#3b1722"
                }}>
                    {error}
                </div>
            ) : interests.length === 0 ? (
                <div style={{
                    ...cardStyle,
                    textAlign: "center",
                    padding: "45px 25px"
                }}>
                    <h2>No Interested Candidates Yet</h2>
                    <p style={{ color: "#9ca9c5", lineHeight: "1.7" }}>
                        When you express interest in a job seeker's profile,
                        that candidate will appear here.
                    </p>

                    <button
                        onClick={() => navigate("/recruiter/candidates")}
                        style={{
                            marginTop: "15px",
                            background: "#635bdb",
                            color: "#ffffff",
                            border: "none",
                            padding: "12px 20px",
                            borderRadius: "8px",
                            cursor: "pointer",
                            fontWeight: "600"
                        }}
                    >
                        Explore Candidates
                    </button>
                </div>
            ) : (
                <>
                    <p style={{
                        color: "#aab5cc",
                        marginBottom: "20px"
                    }}>
                        {interests.length} candidate(s) contacted
                    </p>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                        gap: "22px"
                    }}>
                        {interests.map((candidate) => (
                            <article
                                key={candidate.id}
                                style={cardStyle}
                            >
                                <div style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "14px",
                                    marginBottom: "18px"
                                }}>
                                    <div style={{
                                        width: "52px",
                                        height: "52px",
                                        flexShrink: 0,
                                        borderRadius: "50%",
                                        background: "linear-gradient(135deg, #635bdb, #a855f7)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: "22px",
                                        fontWeight: "700"
                                    }}>
                                        {candidate.full_name?.charAt(0).toUpperCase() || "C"}
                                    </div>

                                    <div>
                                        <h2 style={{
                                            fontSize: "19px",
                                            margin: "0 0 5px"
                                        }}>
                                            {candidate.full_name}
                                        </h2>
                                        <p style={{
                                            color: "#a78bfa",
                                            fontSize: "13px",
                                            margin: 0
                                        }}>
                                            {candidate.headline || "Job Seeker"}
                                        </p>
                                    </div>
                                </div>

                                <div style={{
                                    color: "#c2cbe0",
                                    fontSize: "14px",
                                    lineHeight: "1.9"
                                }}>
                                    <p>✉️ {candidate.candidate_email || "Email unavailable"}</p>
                                    <p>☎️ {candidate.phone || "Phone not provided"}</p>
                                    <p>📍 {candidate.location || "Location not provided"}</p>
                                    <p>💼 {candidate.job_title || "General profile interest"}</p>
                                    <p>📅 Contacted: {formatDate(candidate.created_at)}</p>
                                </div>

                                <div style={{
                                    borderTop: "1px solid #343b58",
                                    margin: "18px 0",
                                    paddingTop: "16px"
                                }}>
                                    <h3 style={{ fontSize: "15px" }}>About</h3>
                                    <p style={{
                                        color: "#aab5cc",
                                        fontSize: "14px",
                                        lineHeight: "1.7",
                                        whiteSpace: "pre-wrap"
                                    }}>
                                        {candidate.about || "No information provided."}
                                    </p>

                                    <h3 style={{ fontSize: "15px" }}>Education</h3>
                                    <p style={{
                                        color: "#aab5cc",
                                        fontSize: "14px",
                                        whiteSpace: "pre-wrap"
                                    }}>
                                        {candidate.education || "Not provided"}
                                    </p>

                                    <h3 style={{ fontSize: "15px" }}>Experience</h3>
                                    <p style={{
                                        color: "#aab5cc",
                                        fontSize: "14px",
                                        whiteSpace: "pre-wrap"
                                    }}>
                                        {candidate.experience || "Not provided"}
                                    </p>

                                    <h3 style={{ fontSize: "15px" }}>Skills</h3>
                                    <div style={{
                                        display: "flex",
                                        flexWrap: "wrap",
                                        gap: "7px"
                                    }}>
                                        {getSkills(candidate.skills).length > 0
                                            ? getSkills(candidate.skills).map((skill, index) => (
                                                <span
                                                    key={index}
                                                    style={{
                                                        background: "#282447",
                                                        color: "#c4b5fd",
                                                        padding: "6px 10px",
                                                        borderRadius: "20px",
                                                        fontSize: "12px"
                                                    }}
                                                >
                                                    {skill}
                                                </span>
                                            ))
                                            : <span style={{ color: "#8995af" }}>No skills added</span>
                                        }
                                    </div>
                                </div>

                                {candidate.candidate_email && (
                                    <a
                                        href={`mailto:${candidate.candidate_email}`}
                                        style={{
                                            display: "block",
                                            textAlign: "center",
                                            marginTop: "20px",
                                            background: "#635bdb",
                                            color: "#ffffff",
                                            padding: "12px",
                                            borderRadius: "8px",
                                            textDecoration: "none",
                                            fontWeight: "600"
                                        }}
                                    >
                                        Email Candidate ↗
                                    </a>
                                )}
                            </article>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

export default InterestedCandidates;
