import { useState, useEffect, useCallback } from "react";
import API_BASE_URL from "../config/api";
import { useNavigate } from "react-router-dom";

function CompanyProfile() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        recruiter_name: "",
        work_email: "",
        company_name: "",
        company_description: "",
        industry: "",
        company_location: "",
        company_website: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token =
        sessionStorage.getItem("recruiterToken") ||
        sessionStorage.getItem("token");

    const fetchProfile = useCallback(async () => {
    try {
        setLoading(true);
        setError("");

        const response = await fetch(
            `${API_BASE_URL}/api/recruiter-profile`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load company profile."
            );
        }

        setProfile(data.profile);

    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
}, [token]);

    useEffect(() => {
    if (!token) {
        navigate("/recruiter/login", { replace: true });
        return;
    }

    const loadProfile = async () => {
        await fetchProfile();
    };

    loadProfile();
}, [token, navigate, fetchProfile]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSave = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const response = await fetch(
                `${API_BASE_URL}/api/recruiter-profile`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        recruiter_name: profile.recruiter_name,
                        company_name: profile.company_name,
                        company_description: profile.company_description,
                        industry: profile.industry,
                        company_location: profile.company_location,
                        company_website: profile.company_website
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update company profile."
                );
            }

            setSuccess("Company profile updated successfully!");
            setEditing(false);
            await fetchProfile();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const inputStyle = {
        width: "100%",
        padding: "13px",
        marginTop: "8px",
        marginBottom: "19px",
        borderRadius: "9px",
        border: "1px solid #343b58",
        background: "#171d30",
        color: "#ffffff",
        fontSize: "14px",
        boxSizing: "border-box",
        outline: "none"
    };

    const labelStyle = {
        color: "#cbd5e1",
        fontSize: "14px",
        fontWeight: "600"
    };

    const sectionStyle = {
        background: "#171d32",
        border: "1px solid #29334f",
        borderRadius: "15px",
        padding: "25px",
        marginBottom: "22px"
    };

    const buttonStyle = {
        padding: "12px 22px",
        border: "none",
        borderRadius: "9px",
        cursor: "pointer",
        fontWeight: "600",
        fontSize: "14px"
    };

    const renderField = (label, name, placeholder, type = "text") => (
        <div>
            <label style={labelStyle}>{label}</label>
            <input
                style={inputStyle}
                type={type}
                name={name}
                value={profile[name] || ""}
                onChange={handleChange}
                placeholder={placeholder}
                disabled={!editing || name === "work_email"}
                required={name === "recruiter_name" || name === "company_name"}
            />
        </div>
    );

    if (loading) {
        return (
            <div style={{
                minHeight: "100vh",
                background: "#090d1c",
                color: "#ffffff",
                padding: "50px"
            }}>
                Loading company profile...
            </div>
        );
    }

    return (
        <div style={{
            minHeight: "100vh",
            padding: "40px 6%",
            background: "linear-gradient(135deg, #090d1c, #11182c)",
            color: "#ffffff"
        }}>

            {/* Header */}
            <div style={{ marginBottom: "30px" }}>
                <h1 style={{
                    fontSize: "30px",
                    marginBottom: "8px"
                }}>
                    Company Profile
                </h1>

                <p style={{ color: "#9ca9c5" }}>
                    Manage your recruiter and company information.
                </p>
            </div>

            {/* Messages */}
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

            {/* Profile Heading */}
            <div style={{
                ...sectionStyle,
                display: "flex",
                alignItems: "center",
                gap: "20px",
                flexWrap: "wrap"
            }}>
                <div style={{
                    width: "70px",
                    height: "70px",
                    borderRadius: "18px",
                    background: "linear-gradient(135deg, #635bdb, #a855f7)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "30px",
                    fontWeight: "700"
                }}>
                    {(profile.company_name || "C").charAt(0).toUpperCase()}
                </div>

                <div>
                    <h2 style={{ margin: "0 0 7px" }}>
                        {profile.company_name}
                    </h2>
                    <p style={{
                        color: "#aab5cc",
                        margin: 0
                    }}>
                        {profile.industry || "Industry not specified"}
                    </p>
                </div>

                <div style={{ marginLeft: "auto" }}>
                    {!editing && (
                        <button
                            onClick={() => {
                                setEditing(true);
                                setError("");
                                setSuccess("");
                            }}
                            style={{
                                ...buttonStyle,
                                background: "#635bdb",
                                color: "#ffffff"
                            }}
                        >
                            Edit Profile
                        </button>
                    )}
                </div>
            </div>

            <form onSubmit={handleSave}>

                {/* Recruiter Information */}
                <div style={sectionStyle}>
                    <h2 style={{ marginTop: 0 }}>
                        Recruiter Information
                    </h2>

                    {renderField(
                        "Recruiter Name",
                        "recruiter_name",
                        "Enter recruiter name"
                    )}

                    {renderField(
                        "Work Email",
                        "work_email",
                        "Recruiter email",
                        "email"
                    )}
                </div>

                {/* Company Information */}
                <div style={sectionStyle}>
                    <h2 style={{ marginTop: 0 }}>
                        Company Information
                    </h2>

                    {renderField(
                        "Company Name",
                        "company_name",
                        "Enter company name"
                    )}

                    {renderField(
                        "Industry",
                        "industry",
                        "e.g. Information Technology"
                    )}

                    {renderField(
                        "Company Location",
                        "company_location",
                        "e.g. Hyderabad, India"
                    )}

                    {renderField(
                        "Company Website",
                        "company_website",
                        "https://www.example.com",
                        "url"
                    )}

                    <label style={labelStyle}>
                        Company Description
                    </label>

                    <textarea
                        style={{
                            ...inputStyle,
                            minHeight: "130px",
                            resize: "vertical"
                        }}
                        name="company_description"
                        value={profile.company_description || ""}
                        onChange={handleChange}
                        placeholder="Describe your company, its work and culture..."
                        disabled={!editing}
                    />
                </div>

                {/* Buttons */}
                {editing && (
                    <div style={{
                        display: "flex",
                        gap: "12px",
                        flexWrap: "wrap"
                    }}>
                        <button
                            type="submit"
                            disabled={saving}
                            style={{
                                ...buttonStyle,
                                background: "#635bdb",
                                color: "#ffffff"
                            }}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setEditing(false);
                                setError("");
                                fetchProfile();
                            }}
                            style={{
                                ...buttonStyle,
                                background: "#30394f",
                                color: "#ffffff"
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                )}
            </form>
        </div>
    );
}

export default CompanyProfile;
