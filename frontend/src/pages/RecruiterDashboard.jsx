import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function RecruiterDashboard() {
  const navigate = useNavigate();

  const recruiterData = sessionStorage.getItem("recruiterUser");
  const recruiter = recruiterData
    ? JSON.parse(recruiterData)
    : null;

  useEffect(() => {
    if (!recruiter) {
        navigate("/recruiter/login");
    }
}, [recruiter, navigate]);

if (!recruiter) return null;

  function handleLogout() {
    sessionStorage.removeItem("recruiterToken");
    sessionStorage.removeItem("recruiterUser");
    navigate("/recruiter/login");
  }

  const features = [
    {
      icon: "＋",
      number: "01",
      title: "Post a Job",
      description: "Publish new opportunities with role details, required skills and application information.",
      action: "Create Job Posting",
      path: "/recruiter/post-job",
      color: "violet"
    },
    {
      icon: "▤",
      number: "02",
      title: "Manage Jobs",
      description: "Review your published vacancies and manage your recruitment listings.",
      action: "Manage Vacancies",
      path: "/recruiter/manage-jobs",
      color: "blue"
    },
    {
      icon: "◎",
      number: "03",
      title: "Find Candidates",
      description: "Discover relevant talent and explore candidate profiles for your opportunities.",
      action: "Explore Candidates",
      path: "/recruiter/candidates",
      color: "cyan"
    },
    {
      icon: "◇",
      number: "04",
      title: "Company Profile",
      description: "Present your organisation and maintain your company information.",
      action: "View Company",
      path: "/recruiter/company-profile",
      color: "orange"
    },
    {
        icon: "✉",
        number: "05",
        title: "Interested Candidates",
        description: "View candidate profiles you have expressed interest in and contact them directly through email.",
        action: "View Interested Candidates",
        path: "/recruiter/interested-candidates",
        color: "orange"
    }
  ];

  return (
    <div className="premium-dashboard">

      <aside className="premium-sidebar">
        <div className="premium-brand">
          <div className="brand-symbol">H</div>
          <div>Hire<span>Sphere</span></div>
        </div>

        <div className="sidebar-caption">RECRUITER WORKSPACE</div>

        <button className="premium-nav active">
          <span>⌂</span> Overview
        </button>

        <button className="premium-nav"
          onClick={() => navigate("/recruiter/post-job")}>
          <span>＋</span> Post a Job
        </button>

        <button className="premium-nav"
          onClick={() => navigate("/recruiter/manage-jobs")}>
          <span>▤</span> Manage Jobs
        </button>

        <button className="premium-nav"
          onClick={() => navigate("/recruiter/candidates")}>
          <span>◎</span> Find Candidates
        </button>

        <button className="premium-nav"
          onClick={() => navigate("/recruiter/company-profile")}>
          <span>◇</span> Company Profile
        </button>

        <button
            className="premium-nav"
            onClick={() => navigate("/recruiter/interested-candidates")}>
            <span>✉</span> Interested Candidates
        </button>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="premium-avatar">
              {recruiter.recruiterName?.charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-user-details">
              <strong>{recruiter.recruiterName}</strong>
              <span>Recruiter</span>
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
            <div className="premium-eyebrow">YOUR HIRING WORKSPACE</div>
            <h2>Recruiter Dashboard</h2>
          </div>

          <div className="topbar-status">
            <span className="status-dot"></span>
            Recruiter workspace
          </div>
        </header>

        <section className="premium-hero recruiter-hero">
          <div className="hero-glow"></div>
          <div className="hero-content">
            <div className="hero-tag">
              <span>✦</span> BUILD YOUR TEAM WITH CONFIDENCE
            </div>

            <h1>
              Welcome back,<br />
              <span>{recruiter.recruiterName}.</span>
            </h1>

            <p>
              {recruiter.companyName} — discover relevant talent,
              publish opportunities and make your hiring process clearer.
            </p>

            <button
              className="premium-primary-button"
              onClick={() => navigate("/recruiter/post-job")}
            >
              Publish a Job <span>↗</span>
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
              <div className="premium-eyebrow">RECRUITMENT TOOLS</div>
              <h2>Your Hiring Workspace</h2>
              <p>Manage your recruitment activities in one place.</p>
            </div>
            <span className="section-count">05 SERVICES</span>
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
            <div className="premium-eyebrow">GROW YOUR TEAM</div>
            <h2>Find the right fit for every role.</h2>
            <p>
              Create a detailed job listing and help suitable
              candidates discover your opportunity.
            </p>
          </div>
          <button
            className="premium-secondary-button"
            onClick={() => navigate("/recruiter/post-job")}
          >
            Post a Job <span>↗</span>
          </button>
        </section>

        <footer className="premium-footer">
          <span>© 2026 HireSphere</span>
          <span>Discover. Understand. Improve.</span>
        </footer>

      </main>
    </div>
  );
}

export default RecruiterDashboard;
