import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config/api";

function JobSeekerDashboard() {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const token = sessionStorage.getItem("token");

    if (!token) return;

    const fetchUnreadCount = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/notifications`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (data.success) {
          setUnreadCount(data.unreadCount);
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      }
    };

    fetchUnreadCount();
  }, []);

  const userData = sessionStorage.getItem("user");
  const user = userData ? JSON.parse(userData) : null;

  useEffect(() => {
    if (!user) {
      navigate("/job-seeker/login", { replace: true });
    }
  }, [user, navigate]);

  if (!user) return null;

  function handleLogout() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/job-seeker/login");
  }

  const features = [
    {
      icon: "📄",
      number: "01",
      title: "Upload Resume",
      description: "Build your professional identity. Upload your resume and let HireSphere understand your experience.",
      action: "Upload Resume",
      path: "/job-seeker/upload-resume",
      color: "violet"
    },
    {
      icon: "⌕",
      number: "02",
      title: "Discover Jobs",
      description: "Explore opportunities across industries that align with your skills and career interests.",
      action: "Explore Opportunities",
      path: "/job-seeker/jobs",
      color: "blue"
    },
    {
      icon: "◎",
      number: "03",
      title: "My Profile",
      description: "Keep your professional information, education and experience organised in one place.",
      action: "View Profile",
      path: "/job-seeker/profile",
      color: "cyan"
    },
    {
      icon: "↗",
      number: "04",
      title: "Skill Gap Analysis",
      description: "Understand your job compatibility, identify skills to strengthen and plan your next steps.",
      action: "Analyse Skills",
      path: "/job-seeker/skill-analysis",
      color: "orange"
    },
    {
      icon: "✧",
      number: "05",
      title: "AI Resume Analyzer",
      description: "Evaluate your resume against job descriptions, identify missing keywords and get actionable improvement suggestions.",
      action: "Analyze Resume",
      path: "/job-seeker/resume-analyzer",
      color: "cyan"
    },
    {
      icon: "♡",
      number: "06",
      title: "Saved Jobs",
      description: "Keep track of interesting opportunities and revisit your bookmarked jobs whenever you are ready.",
      action: "View Saved Jobs",
      path: "/job-seeker/saved-jobs",
      color: "violet"
    },
    {
        icon: "✉",
        number: "07",
        title: "Recruiter Interests",
        description: "Discover recruiters and companies that have expressed interest in your profile and connect with them directly.",
        action: "View Recruiter Interests",
        path: "/job-seeker/recruiter-interests",
        color: "blue"
    }
  ];

  return (
    <div className="premium-dashboard">

      <aside className="premium-sidebar">
        <div className="premium-brand">
          <div className="brand-symbol">H</div>
          <div>Hire<span>Sphere</span></div>
        </div>

        <div className="sidebar-caption">WORKSPACE</div>

        <button className="premium-nav active">
          <span>⌂</span> Overview
        </button>

        <button className="premium-nav"
          onClick={() => navigate("/job-seeker/jobs")}>
          <span>⌕</span> Discover Jobs
        </button>

        <button className="premium-nav"
          onClick={() => navigate("/job-seeker/upload-resume")}>
          <span>▤</span> My Resume
        </button>

        <button className="premium-nav"
          onClick={() => navigate("/job-seeker/profile")}>
          <span>◎</span> My Profile
        </button>

        <button className="premium-nav"
          onClick={() => navigate("/job-seeker/skill-analysis")}>
          <span>◈</span> Skill Analysis
        </button>

        <button
          className="premium-nav"
          onClick={() => navigate("/job-seeker/resume-analyzer")}>
          <span>✧</span> AI Resume Analyzer
        </button>

        <button className="premium-nav"
          onClick={() => navigate("/job-seeker/saved-jobs")}>
          <span>♡</span> Saved Jobs
        </button>

        <button
            className="premium-nav"
            onClick={() => navigate("/job-seeker/recruiter-interests")}>
            <span>✉</span> Recruiter Interests
        </button>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="premium-avatar">
              {user.fullName?.charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-user-details">
              <strong>{user.fullName}</strong>
              <span>Job Seeker</span>
            </div>
          </div>

          <button className="premium-logout" onClick={handleLogout}>
            <span>↪</span> Sign Out
          </button>
        </div>
      </aside>

      <main className="premium-main">

        <header className="premium-topbar">
          <div>
            <div className="premium-eyebrow">YOUR PERSONAL WORKSPACE</div>
            <h2>Dashboard</h2>
          </div>

          <div className="topbar-actions">
          <button
            className="notification-bell"
            onClick={() => navigate("/job-seeker/notifications")}
            title="Notifications"
          >
            🔔

            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          <div className="topbar-status">
            <span className="status-dot"></span>
            Career workspace
          </div>
        </div>      
        </header>

        <section className="premium-hero seeker-hero">
          <div className="hero-glow"></div>
          <div className="hero-content">
            <div className="hero-tag">
              <span>✦</span> YOUR NEXT CHAPTER STARTS HERE
            </div>

            <h1>
              Welcome back,<br />
              <span>{user.fullName}.</span>
            </h1>

            <p>
              Your skills have a story to tell. Discover opportunities,
              understand your strengths and move your career forward.
            </p>

            <button
              className="premium-primary-button"
              onClick={() => navigate("/job-seeker/jobs")}
            >
              Explore Opportunities <span>↗</span>
            </button>
          </div>

          <div className="hero-decoration">
            <div className="hero-orbit orbit-one"></div>
            <div className="hero-orbit orbit-two"></div>
            <div className="hero-center-icon">✦</div>
          </div>
        </section>

        <section className="premium-section">
          <div className="premium-section-heading">
            <div>
              <div className="premium-eyebrow">DISCOVER YOUR POTENTIAL</div>
              <h2>Your Career Workspace</h2>
              <p>Everything you need to take your next step.</p>
            </div>
            <span className="section-count">07 SERVICES</span>
          </div>

          <div className="premium-feature-grid">
            {features.map((feature) => (
              <article
                className={`premium-feature-card ${feature.color}`}
                key={feature.number}
              >
                <div className="feature-card-top">
                  <div className="premium-feature-icon">
                    {feature.icon}
                  </div>
                  <span className="feature-number">{feature.number}</span>
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>

                <button
                  className="premium-card-action"
                  onClick={() => navigate(feature.path)}
                >
                  {feature.action} <span>→</span>
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="premium-bottom-banner">
          <div className="banner-icon">✧</div>
          <div className="banner-copy">
            <div className="premium-eyebrow">A SMARTER WAY TO GROW</div>
            <h2>Discover. Understand. Improve.</h2>
            <p>
              Start with your resume and turn your career goals
              into a practical improvement roadmap.
            </p>
          </div>
          <button
            className="premium-secondary-button"
            onClick={() => navigate("/job-seeker/upload-resume")}
          >
            Get Started <span>↗</span>
          </button>
        </section>

        <footer className="premium-footer">
          <span>© 2026 HireSphere</span>
          <span>Upload once. Discover matching opportunities. Apply directly.</span>
        </footer>

      </main>
    </div>
  );
}

export default JobSeekerDashboard;
