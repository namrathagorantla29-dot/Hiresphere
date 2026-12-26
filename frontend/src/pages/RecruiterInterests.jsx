
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";

function RecruiterInterests() {
    const navigate = useNavigate();

    const [interests, setInterests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const token = sessionStorage.getItem("token");

        if (!token) {
            navigate("/job-seeker/login", { replace: true });
            return;
        }

        const fetchInterests = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/interests/job-seeker`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to load recruiter interests."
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

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const cardStyle = {
        background: "#171d32",
        border: "1px solid #29334f",
        borderRadius: "15px",
        padding: "24px",
        boxShadow: "0 8px 25px rgba(0,0,0,0.18)"
    };

    return (
        <div style={{
            minHeight: "100vh",
            padding: "40px 6%",
            background: "linear-gradient(135deg, #090d1c, #11182c)",
            color: "#ffffff"
        }}>
            <button
                onClick={() => navigate("/job-seeker/dashboard")}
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
                    color: "#7dd3fc",
                    fontSize: "12px",
                    letterSpacing: "2px",
                    fontWeight: "700"
                }}>
                    YOUR CAREER CONNECTIONS
                </p>

                <h1 style={{ fontSize: "30px", margin: "8px 0" }}>
                    Recruiter Interests
                </h1>

                <p style={{ color: "#9ca9c5" }}>
                    Discover recruiters and companies that have expressed interest in your profile.
                </p>
            </div>

            {loading ? (
                <p style={{ color: "#aab5cc" }}>
                    Loading recruiter interests...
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
                    <h2>No Recruiter Interests Yet</h2>
                    <p style={{
                        color: "#9ca9c5",
                        lineHeight: "1.7"
                    }}>
                        When a recruiter expresses interest in your profile,
                        their details will appear here. You will also receive
                        an email notification.
                    </p>

                    <button
                        onClick={() => navigate("/job-seeker/profile")}
                        style={{
                            marginTop: "15px",
                            background: "#2879a5",
                            color: "#ffffff",
                            border: "none",
                            padding: "12px 20px",
                            borderRadius: "8px",
                            cursor: "pointer",
                            fontWeight: "600"
                        }}
                    >
                        Review My Profile
                    </button>
                </div>
            ) : (
                <>
                    <p style={{
                        color: "#aab5cc",
                        marginBottom: "20px"
                    }}>
                        {interests.length} recruiter(s) interested in your profile
                    </p>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                        gap: "22px"
                    }}>
                        {interests.map((interest) => (
                            <article
                                key={interest.id}
                                style={cardStyle}
                            >
                                <div style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "14px",
                                    marginBottom: "20px"
                                }}>
                                    <div style={{
                                        width: "52px",
                                        height: "52px",
                                        flexShrink: 0,
                                        borderRadius: "14px",
                                        background: "linear-gradient(135deg, #2879a5, #635bdb)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: "22px",
                                        fontWeight: "700"
                                    }}>
                                        {interest.company_name?.charAt(0).toUpperCase() || "C"}
                                    </div>

                                    <div>
                                        <h2 style={{
                                            fontSize: "19px",
                                            margin: "0 0 5px"
                                        }}>
                                            {interest.company_name}
                                        </h2>
                                        <p style={{
                                            color: "#7dd3fc",
                                            fontSize: "13px",
                                            margin: 0
                                        }}>
                                            {interest.recruiter_name}
                                        </p>
                                    </div>
                                </div>

                                <div style={{
                                    color: "#c2cbe0",
                                    fontSize: "14px",
                                    lineHeight: "1.9"
                                }}>
                                    <p>✉️ {interest.recruiter_email}</p>
                                    <p>🏢 {interest.industry || "Industry not provided"}</p>
                                    <p>📍 {interest.company_location || "Location not provided"}</p>
                                    <p>💼 {interest.job_title || "General profile interest"}</p>
                                    <p>📅 Received: {formatDate(interest.created_at)}</p>
                                </div>

                                <div style={{
                                    borderTop: "1px solid #343b58",
                                    margin: "18px 0",
                                    paddingTop: "16px"
                                }}>
                                    <h3 style={{ fontSize: "15px" }}>
                                        About the Company
                                    </h3>

                                    <p style={{
                                        color: "#aab5cc",
                                        fontSize: "14px",
                                        lineHeight: "1.7",
                                        whiteSpace: "pre-wrap"
                                    }}>
                                        {interest.company_description || "No company description provided."}
                                    </p>

                                    {interest.company_website && (
                                        <p style={{ marginTop: "12px" }}>
                                            <a
                                                href={interest.company_website}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{
                                                    color: "#7dd3fc",
                                                    textDecoration: "none"
                                                }}
                                            >
                                                Visit Company Website ↗
                                            </a>
                                        </p>
                                    )}
                                </div>

                                <a
                                    href={`mailto:${interest.recruiter_email}`}
                                    style={{
                                        display: "block",
                                        textAlign: "center",
                                        marginTop: "20px",
                                        background: "#2879a5",
                                        color: "#ffffff",
                                        padding: "12px",
                                        borderRadius: "8px",
                                        textDecoration: "none",
                                        fontWeight: "600"
                                    }}
                                >
                                    Contact Recruiter ↗
                                </a>
                            </article>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

export default RecruiterInterests;
