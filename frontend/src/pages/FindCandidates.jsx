
import API_BASE_URL from "../config/api";
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

function FindCandidates() {
    const navigate = useNavigate();

    const [candidates, setCandidates] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedCandidate, setSelectedCandidate] = useState(null);

    const [sendingInterest, setSendingInterest] = useState(false);
    const [interestMessage, setInterestMessage] = useState("");
    const [interestSentIds, setInterestSentIds] = useState([]);

    const token = sessionStorage.getItem("recruiterToken");

    const fetchCandidates = useCallback(async (searchTerm = "") => {
        try {
            setLoading(true);
            setError("");

            const url = new URL(
                `${API_BASE_URL}/api/jobs/candidates`
            );

            if (searchTerm.trim()) {
                url.searchParams.set("search", searchTerm.trim());
            }

            const response = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to fetch candidates."
                );
            }

            setCandidates(data.candidates || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [token]);

    const fetchExistingInterests = useCallback(async () => {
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

            if (response.ok && data.success) {
                setInterestSentIds(
                    (data.interests || []).map(
                        (interest) => Number(interest.job_seeker_id)
                    )
                );
            }
        } catch (error) {
            console.error("Unable to load existing interests:", error);
        }
    }, [token]);

    useEffect(() => {
        if (!token) {
            navigate("/recruiter/login", { replace: true });
            return;
        }

        const loadData = async () => {
            await Promise.all([
                fetchCandidates(),
                fetchExistingInterests()
            ]);
        };

        loadData();
    }, [token, navigate, fetchCandidates, fetchExistingInterests]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchCandidates(search);
    };

    const getSkills = (skills) => {
        if (!skills) return [];

        if (Array.isArray(skills)) return skills;

        try {
            const parsed = JSON.parse(skills);
            if (Array.isArray(parsed)) return parsed;
        } catch {
            // Support comma-separated skill values.
        }

        return String(skills)
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean);
    };

    const handleSendInterest = async () => {
        if (!selectedCandidate || sendingInterest) return;

        if (interestSentIds.includes(selectedCandidate.id)) {
            setInterestMessage(
                "You have already expressed interest in this candidate."
            );
            return;
        }

        try {
            setSendingInterest(true);
            setInterestMessage("");

            const response = await fetch(
                `${API_BASE_URL}/api/interests`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        jobSeekerId: selectedCandidate.id
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to send interest."
                );
            }

            setInterestSentIds((previous) => [
                ...previous,
                selectedCandidate.id
            ]);

            setInterestMessage(
                "Interest sent successfully! The candidate has been notified by email."
            );

        } catch (err) {
            setInterestMessage(err.message);
        } finally {
            setSendingInterest(false);
        }
    };

    const cardStyle = {
        background: "#171d32",
        border: "1px solid #29334f",
        borderRadius: "15px",
        padding: "23px",
        boxShadow: "0 8px 25px rgba(0,0,0,0.18)"
    };

    const buttonStyle = {
        padding: "10px 17px",
        border: "none",
        borderRadius: "8px",
        background: "#635bdb",
        color: "#ffffff",
        cursor: "pointer",
        fontWeight: "600"
    };

    return (
        <div style={{
            minHeight: "100vh",
            padding: "40px 6%",
            background: "linear-gradient(135deg, #090d1c, #11182c)",
            color: "#ffffff"
        }}>

            {/* Page Header */}
            <div style={{ marginBottom: "30px" }}>
                <h1 style={{
                    fontSize: "30px",
                    marginBottom: "8px"
                }}>
                    Find Candidates
                </h1>

                <p style={{ color: "#9ca9c5" }}>
                    Discover talented job seekers and explore their profiles.
                </p>
            </div>

            {/* Search Section */}
            <form
                onSubmit={handleSearch}
                style={{
                    display: "flex",
                    gap: "12px",
                    marginBottom: "30px",
                    flexWrap: "wrap"
                }}
            >
                <input
                    type="text"
                    placeholder="Search by name, skills or location..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        flex: "1",
                        minWidth: "220px",
                        padding: "14px",
                        borderRadius: "9px",
                        border: "1px solid #343b58",
                        background: "#171d30",
                        color: "#ffffff",
                        fontSize: "14px"
                    }}
                />

                <button type="submit" style={buttonStyle}>
                    Search Candidates
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setSearch("");
                        fetchCandidates("");
                    }}
                    style={{
                        ...buttonStyle,
                        background: "#30394f"
                    }}
                >
                    Clear
                </button>
            </form>

            {/* Error */}
            {error && (
                <div style={{
                    background: "#3b1722",
                    color: "#ffb4c0",
                    padding: "14px",
                    borderRadius: "8px",
                    marginBottom: "20px"
                }}>
                    {error}
                </div>
            )}

            {/* Candidate Results */}
            {loading ? (
                <p style={{ color: "#aab5cc" }}>
                    Loading candidates...
                </p>
            ) : candidates.length === 0 ? (
                <div style={{
                    ...cardStyle,
                    textAlign: "center",
                    padding: "40px"
                }}>
                    <h3>No Candidates Found</h3>
                    <p style={{ color: "#9ca9c5" }}>
                        Try another search term or check again later.
                    </p>
                </div>
            ) : (
                <>
                    <p style={{
                        color: "#aab5cc",
                        marginBottom: "20px"
                    }}>
                        Found {candidates.length} candidate(s)
                    </p>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(280px, 1fr))",
                        gap: "22px"
                    }}>
                        {candidates.map((candidate) => {
                            const skills = getSkills(candidate.skills);

                            return (
                                <div
                                    key={candidate.id}
                                    style={cardStyle}
                                >
                                    <div style={{
                                        width: "52px",
                                        height: "52px",
                                        borderRadius: "50%",
                                        background: "linear-gradient(135deg, #635bdb, #a855f7)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: "22px",
                                        fontWeight: "700",
                                        marginBottom: "17px"
                                    }}>
                                        {candidate.full_name
                                            ? candidate.full_name.charAt(0).toUpperCase()
                                            : "C"}
                                    </div>

                                    <h2 style={{
                                        fontSize: "20px",
                                        marginBottom: "6px"
                                    }}>
                                        {candidate.full_name || "Unnamed Candidate"}
                                    </h2>

                                    <p style={{
                                        color: "#a78bfa",
                                        fontSize: "14px"
                                    }}>
                                        {candidate.headline || "Job Seeker"}
                                    </p>

                                    <div style={{
                                        color: "#b9c4dc",
                                        fontSize: "14px",
                                        lineHeight: "1.9",
                                        marginTop: "16px"
                                    }}>
                                        <p>📍 {candidate.location || "Location not provided"}</p>
                                        <p>✉️ {candidate.email}</p>
                                        <p>💼 {candidate.experience || "Experience not provided"}</p>
                                    </div>

                                    <div style={{ marginTop: "16px" }}>
                                        <p style={{
                                            fontSize: "13px",
                                            color: "#9ca9c5",
                                            marginBottom: "10px"
                                        }}>
                                            SKILLS
                                        </p>

                                        <div style={{
                                            display: "flex",
                                            flexWrap: "wrap",
                                            gap: "7px"
                                        }}>
                                            {skills.length > 0 ? (
                                                skills.slice(0, 6).map((skill, index) => (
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
                                            ) : (
                                                <span style={{
                                                    color: "#8995af",
                                                    fontSize: "13px"
                                                }}>
                                                    No skills added
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => {
                                            setSelectedCandidate(candidate);
                                            setInterestMessage("");
                                        }}
                                        style={{
                                            ...buttonStyle,
                                            width: "100%",
                                            marginTop: "22px"
                                        }}
                                    >
                                        View Full Profile
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {/* Candidate Details Modal */}
            {selectedCandidate && (
                <div style={{
                    position: "fixed",
                    inset: 0,
                    zIndex: 1000,
                    background: "rgba(0,0,0,0.8)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    padding: "20px"
                }}>
                    <div style={{
                        ...cardStyle,
                        width: "100%",
                        maxWidth: "650px",
                        maxHeight: "85vh",
                        overflowY: "auto"
                    }}>
                        <h2 style={{ marginTop: 0 }}>
                            {selectedCandidate.full_name}
                        </h2>

                        <p style={{ color: "#a78bfa" }}>
                            {selectedCandidate.headline || "Job Seeker"}
                        </p>

                        <hr style={{
                            border: "none",
                            borderTop: "1px solid #343b58",
                            margin: "20px 0"
                        }} />

                        <h3>Contact Information</h3>
                        <p>Email: {selectedCandidate.email || "Not provided"}</p>
                        <p>Phone: {selectedCandidate.phone || "Not provided"}</p>
                        <p>Location: {selectedCandidate.location || "Not provided"}</p>

                        <h3>About</h3>
                        <p style={{
                            color: "#c2cbe0",
                            lineHeight: "1.7",
                            whiteSpace: "pre-wrap"
                        }}>
                            {selectedCandidate.about || "No information provided."}
                        </p>

                        <h3>Education</h3>
                        <p style={{
                            color: "#c2cbe0",
                            whiteSpace: "pre-wrap"
                        }}>
                            {selectedCandidate.education || "Not provided"}
                        </p>

                        <h3>Experience</h3>
                        <p style={{
                            color: "#c2cbe0",
                            whiteSpace: "pre-wrap"
                        }}>
                            {selectedCandidate.experience || "Not provided"}
                        </p>

                        <h3>Skills</h3>
                        <div style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "8px"
                        }}>
                            {getSkills(selectedCandidate.skills).map(
                                (skill, index) => (
                                    <span
                                        key={index}
                                        style={{
                                            background: "#282447",
                                            color: "#c4b5fd",
                                            padding: "7px 12px",
                                            borderRadius: "20px",
                                            fontSize: "13px"
                                        }}
                                    >
                                        {skill}
                                    </span>
                                )
                            )}
                        </div>

                        {/* Interest Status Message */}
                        {interestMessage && (
                            <p style={{
                                marginTop: "18px",
                                padding: "12px",
                                borderRadius: "8px",
                                background: "#202944",
                                color: "#c4b5fd",
                                fontSize: "14px",
                                lineHeight: "1.5"
                            }}>
                                {interestMessage}
                            </p>
                        )}

                        {/* Modal Actions */}
                        <div style={{
                            display: "flex",
                            gap: "12px",
                            flexWrap: "wrap",
                            marginTop: "25px"
                        }}>
                            <button
                                onClick={handleSendInterest}
                                disabled={
                                    sendingInterest ||
                                    interestSentIds.includes(selectedCandidate.id)
                                }
                                style={{
                                    ...buttonStyle,
                                    flex: 1,
                                    background: interestSentIds.includes(selectedCandidate.id)
                                        ? "#286447"
                                        : "#635bdb",
                                    opacity: sendingInterest ? 0.7 : 1,
                                    cursor: sendingInterest ? "wait" : "pointer"
                                }}
                            >
                                {sendingInterest
                                    ? "Sending..."
                                    : interestSentIds.includes(selectedCandidate.id)
                                        ? "✓ Interest Sent"
                                        : "✦ Interested"}
                            </button>

                            <button
                                onClick={() => {
                                    setSelectedCandidate(null);
                                    setInterestMessage("");
                                }}
                                style={{
                                    ...buttonStyle,
                                    background: "#30394f",
                                    flex: 1
                                }}
                            >
                                Close Profile
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default FindCandidates;
