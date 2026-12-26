
import { Routes, Route, Navigate } from "react-router-dom";

import JobSeekerLogin from "./pages/JobSeekerLogin";
import RecruiterLogin from "./pages/RecruiterLogin";
import JobSeekerRegister from "./pages/JobSeekerRegister";
import RecruiterRegister from "./pages/RecruiterRegister";
import RecruiterDashboard from "./pages/RecruiterDashboard.jsx";
import JobSeekerDashboard from "./pages/JobSeekerDashboard.jsx";
import PostJob from "./pages/postJob.jsx";
import DiscoverJobs from "./pages/DiscoverJobs.jsx";
import UploadResume from "./UploadResume.jsx";
import Profile from "./Profile.jsx";
import SkillAnalysis from "./SkillAnalysis.jsx";
import SavedJobs from "./pages/SavedJobs.jsx";
import Notifications from "./pages/Notifications.jsx";
import ResumeAnalyzer from "./pages/ResumeAnalyzer.jsx";
import ManageJobs from "./pages/ManageJobs.jsx";
import FindCandidates from "./pages/FindCandidates.jsx";
import CompanyProfile from "./pages/CompanyProfile.jsx";
import InterestedCandidates from "./pages/InterestedCandidates.jsx";
import RecruiterInterests from "./pages/RecruiterInterests.jsx";

import "./App.css";


function HomePage() {
  return (
    <div className="app">

      {/* Navigation Bar */}
      <nav className="navbar">
        <a href="#home" className="logo">
          Hire<span>Sphere</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
        </div>

        <a href="#recruiter" className="nav-button">
          For Recruiters
        </a>
      </nav>

      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="hero-tag">
            YOUR CAREER, YOUR NEXT CHAPTER
          </p>

          <h1>
            Find Your Fit.
            <br />
            Build Your <span>Future.</span>
          </h1>

          <p className="hero-description">
            Discover opportunities that match your skills,
            understand your career gaps, and take the next
            step towards your dream career.
          </p>

          <div className="hero-buttons">
            <a href="/job-seeker/login" className="primary-button">
              Explore Opportunities →
            </a>

            <a href="/recruiter/login" className="secondary-button">
              I'm a Recruiter
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-card">
            <div className="visual-icon">✦</div>
            <h3>Your Next Opportunity</h3>
            <p>Discover jobs aligned with your skills.</p>
            <div className="visual-line"></div>
            <div className="visual-line short"></div>
            <div className="visual-footer">
              Discover. Understand. Improve.
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features" id="features">
        <div className="section-heading">
          <p>WHAT MAKES US DIFFERENT</p>
          <h2>Your career journey, made clearer.</h2>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">⌕</div>
            <h3>Discover</h3>
            <p>
              Find opportunities across industries that
              align with your profile and preferences.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">◎</div>
            <h3>Understand</h3>
            <p>
              Explore your job compatibility, matched skills,
              and skills not detected in your resume.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">↗</div>
            <h3>Improve</h3>
            <p>
              Get practical guidance and a roadmap to
              strengthen your career profile.
            </p>
          </div>
        </div>
      </section>

      {/* User Portals */}
      <section className="portals" id="how-it-works">
        <div className="section-heading">
          <p>GET STARTED WITH HIRESHPERE</p>
          <h2>Choose your journey.</h2>
        </div>

        <div className="portal-grid">
          <div className="portal-card" id="job-seeker">
            <h3>I'm a Job Seeker</h3>
            <p>
              Upload your resume, discover matching jobs,
              and understand how to improve your profile.
            </p>
            <a href="/job-seeker/login">
              Continue as Job Seeker →
            </a>
          </div>

          <div className="portal-card recruiter-card" id="recruiter">
            <h3>I'm a Recruiter</h3>
            <p>
              Create your company profile, publish job
              opportunities, and discover relevant talent.
            </p>
            <a href="/recruiter/login">
              Continue as Recruiter →
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <a href="#home" className="logo">
          Hire<span>Sphere</span>
        </a>

        <p>
          Upload once. Discover matching opportunities.
          Apply directly.
        </p>

        <p className="copyright">
          © 2026 HireSphere. All rights reserved.
        </p>
      </footer>

    </div>
  );
}


function App() {
  return (
    <Routes>

      <Route path="/" element={<HomePage />} />

      {/* Job Seeker Routes */}
      <Route
        path="/job-seeker/login"
        element={<JobSeekerLogin />}
      />

      <Route
        path="/job-seeker/register"
        element={<JobSeekerRegister />}
      />

      <Route
        path="/job-seeker/dashboard"
        element={<JobSeekerDashboard />}
      />

      <Route
        path="/job-seeker/jobs"
        element={<DiscoverJobs />}
      />

      <Route
        path="/job-seeker/upload-resume"
        element={<UploadResume />}
      />

      {/* Redirect old resume URL to the new URL */}
      <Route
        path="/job-seeker/resume"
        element={
          <Navigate
            to="/job-seeker/upload-resume"
            replace
          />
        }
      />

      {/* Recruiter Routes */}
      <Route
        path="/recruiter/login"
        element={<RecruiterLogin />}
      />

      <Route
        path="/recruiter/register"
        element={<RecruiterRegister />}
      />

      <Route
        path="/recruiter/dashboard"
        element={<RecruiterDashboard />}
      />

      <Route
        path="/recruiter/post-job"
        element={<PostJob />}
      />
      <Route
        path="/job-seeker/profile"
        element={<Profile />}
      />
      <Route
        path="/job-seeker/skill-analysis"
        element={<SkillAnalysis />}
      />
      <Route
        path="/job-seeker/saved-jobs"
        element={<SavedJobs />}
      />
      <Route
        path="/job-seeker/notifications"
        element={<Notifications />}
      />
      <Route
          path="/job-seeker/resume-analyzer"
          element={<ResumeAnalyzer />}
      />
      <Route
          path="/recruiter/manage-jobs"
          element={<ManageJobs />}
      />
      <Route
          path="/recruiter/candidates"
          element={<FindCandidates />}
      />
      <Route
          path="/recruiter/company-profile"
          element={<CompanyProfile />}
      />
      <Route
          path="/recruiter/interested-candidates"
          element={<InterestedCandidates />}
      />

      <Route
          path="/job-seeker/recruiter-interests"
          element={<RecruiterInterests />}
      />
    </Routes>
  );
}

export default App;
