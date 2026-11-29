
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";


const learningResources = {
  python: {
    title: "Python Programming",
    platform: "Official Python Tutorial",
    description: "Learn Python fundamentals, functions, classes and practical programming.",
    url: "https://docs.python.org/3/tutorial/"
  },

  sql: {
    title: "SQL",
    platform: "SQLBolt",
    description: "Practice SQL queries, database operations and joins through interactive lessons.",
    url: "https://sqlbolt.com/"
  },

  "machine learning": {
    title: "Machine Learning",
    platform: "Google Machine Learning Crash Course",
    description: "Understand machine learning concepts, models and practical applications.",
    url: "https://developers.google.com/machine-learning/crash-course"
  },

  javascript: {
    title: "JavaScript",
    platform: "MDN Web Docs",
    description: "Improve your JavaScript programming and web development skills.",
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"
  },

  mysql: {
    title: "MySQL",
    platform: "MySQL Official Documentation",
    description: "Learn database creation, queries, joins and database management.",
    url: "https://dev.mysql.com/doc/"
  },

  java: {
    title: "Java Programming",
    platform: "Oracle Java Tutorials",
    description: "Study Java fundamentals, object-oriented programming and collections.",
    url: "https://docs.oracle.com/javase/tutorial/"
  }
};

function SkillAnalysis() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [learningProgress, setLearningProgress] = useState([]);

  useEffect(() => {
    async function fetchAnalysis() {
      const token = sessionStorage.getItem("token");

      if (!token) {
        navigate("/job-seeker/login", { replace: true });
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/api/skill-analysis",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load skill analysis."
          );
        }

        setData(result);
        // Fetch saved learning progress
        try {
          const progressResponse = await fetch(
            "http://localhost:5000/api/learning-progress",
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          const progressResult = await progressResponse.json();

          if (progressResponse.ok && progressResult.success) {
            setLearningProgress(progressResult.progress);
          }
        } catch (progressError) {
          console.error("Unable to load learning progress:", progressError);
        }

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalysis();
  }, [navigate]);


  // Update and save learning progress
  async function updateLearningProgress(skillName, status) {
    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/learning-progress",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            skillName,
            status
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to update learning progress."
        );
      }

      setLearningProgress(previousProgress => {
        const existingProgress = previousProgress.filter(
          item => item.skill_name.toLowerCase() !== skillName.toLowerCase()
        );

        return [
          ...existingProgress,
          {
            skill_name: skillName,
            status,
            updated_at: new Date().toISOString()
          }
        ];
      });

    } catch (error) {
      alert(error.message);
    }
  }

  if (loading) {
    return (
      <div className="skill-loading">
        <div className="skill-loader"></div>
        <p>Analysing your professional skills...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="skill-loading">
        <p>{error}</p>
        <button onClick={() => navigate("/job-seeker/dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  const totalRequired = data.analyses.reduce(
    (total, job) => total + job.requiredSkills.length,
    0
  );

  const totalPartialMatches = data.analyses.reduce(
    (total, job) =>
      total + (job.partiallyMatchedSkills || []).length,
    0
  );

  const totalMatchScore = data.analyses.reduce(
    (total, job) =>
      total +
      job.matchedSkills.length +
      (job.partiallyMatchedSkills || []).length * 0.5,
    0
  );

  const overallMatch = totalRequired > 0
    ? Math.round((totalMatchScore / totalRequired) * 100)
    : 0;

  const missingSkills = [
    ...new Set(
      data.analyses.flatMap(job => job.missingSkills)
    )
  ];


  // Calculate learning dashboard statistics
  const trackedSkills = missingSkills.map(skill => {
    const saved = learningProgress.find(
      item =>
        item.skill_name.toLowerCase() === skill.toLowerCase()
    );

    return {
      skill,
      status: saved?.status || "not_started"
    };
  });

  const skillsLearning = trackedSkills.filter(
    item => item.status === "learning"
  ).length;

  const skillsCompleted = trackedSkills.filter(
    item => item.status === "completed"
  ).length;

  const totalLearningSkills = trackedSkills.length;

  const learningPercentage = totalLearningSkills > 0
    ? Math.round(
        (skillsCompleted / totalLearningSkills) * 100
      )
    : 0;

  const matchedSkills = [
    ...new Set(
      data.analyses.flatMap(job => job.matchedSkills)
    )
  ];

  const partiallyMatchedSkills = [
    ...new Set(
      data.analyses.flatMap(
        job => job.partiallyMatchedSkills || []
      )
    )
  ];

  return (
    <div className="skill-analysis-page">

      <header className="skill-header">
        <div>
          <h2>Hire<span>Sphere</span></h2>
          <p>Understand your professional potential</p>
        </div>

        <button
          onClick={() => navigate("/job-seeker/dashboard")}
        >
          ← Dashboard
        </button>
      </header>

      <main className="skill-content">

        <section className="skill-heading">
          <span>INTELLIGENT CAREER INSIGHTS</span>
          <h1>Skill Gap Analysis</h1>
          <p>
            Discover how your current skills align with job
            requirements and identify what you can improve.
          </p>
        </section>

        <section className="skill-summary">

          <div className="skill-summary-main">
            <div className="skill-eyebrow">
              OVERALL SKILL COMPATIBILITY
            </div>

            <div className="skill-percentage">
              {overallMatch}%
            </div>

            <p>
              Your skills match {overallMatch}% of the required
              skills across {data.totalJobs} available jobs.
            </p>

            <div className="skill-progress">
              <div
                style={{ width: `${overallMatch}%` }}
              ></div>
            </div>
          </div>

          <div className="skill-summary-stats">
            <div className="skill-stat">
              <span className="stat-dot green"></span>
              <div>
                <strong>{matchedSkills.length}</strong>
                <p>Matching Skills</p>
              </div>
            </div>

            <div className="skill-stat">
              <span className="stat-dot red"></span>
              <div>
                <strong>{missingSkills.length}</strong>
                <p>Skills to Improve</p>
              </div>
            </div>

            <div className="skill-stat">
              <span className="stat-dot purple"></span>
              <div>
                <strong>{data.totalJobs}</strong>
                <p>Jobs Analysed</p>
              </div>
            </div>
          </div>

        </section>


        {/* LEARNING DASHBOARD */}

        <section className="learning-dashboard">

          <div className="learning-dashboard-heading">
            <div>
              <span>YOUR PERSONAL GROWTH</span>
              <h2>Learning Dashboard</h2>
              <p>Track your progress as you develop new skills.</p>
            </div>

            <div className="learning-dashboard-icon">
              ✦
            </div>
          </div>

          <div className="learning-dashboard-stats">

            <div className="learning-stat-card">
              <span className="learning-stat-icon">◎</span>
              <strong>{totalLearningSkills}</strong>
              <p>Identified Skills</p>
            </div>

            <div className="learning-stat-card">
              <span className="learning-stat-icon">◷</span>
              <strong>{skillsLearning}</strong>
              <p>Currently Learning</p>
            </div>

            <div className="learning-stat-card">
              <span className="learning-stat-icon">✓</span>
              <strong>{skillsCompleted}</strong>
              <p>Skills Completed</p>
            </div>

          </div>

          <div className="learning-overview">

            <div className="learning-overview-top">
              <div>
                <span>OVERALL LEARNING PROGRESS</span>
                <h3>Your Growth Journey</h3>
              </div>

              <strong>{learningPercentage}%</strong>
            </div>

            <div className="learning-overview-bar">
              <div
                style={{ width: `${learningPercentage}%` }}
              ></div>
            </div>

            <div className="learning-overview-footer">
              <span>
                {skillsCompleted} of {totalLearningSkills} skills completed
              </span>

              <span>
                {totalLearningSkills - skillsCompleted} remaining
              </span>
            </div>

          </div>

          {totalLearningSkills === 0 && (
            <p className="learning-empty">
              No skill gaps identified. Keep building your expertise!
            </p>
          )}

        </section>

        
        {/* MATCHING SKILLS */}

        <section className="skill-section">
          <div className="skill-section-heading">
            <div>
              <span>YOUR CURRENT STRENGTHS</span>
              <h2>Matching Skills</h2>
            </div>
          </div>

          <div className="skill-tags">
            {matchedSkills.length > 0 ? (
              matchedSkills.map(skill => (
                <span className="skill-tag matched" key={skill}>
                  ✓ {skill}
                </span>
              ))
            ) : (
              <p>No matching skills found yet.</p>
            )}
          </div>
        </section>


        {/* PARTIALLY MATCHED SKILLS */}

        <section className="skill-section">
          <div className="skill-section-heading">
            <div>
              <span>RELATED TECHNICAL EXPERTISE</span>
              <h2>Partially Matched Skills</h2>
            </div>
          </div>

          <div className="skill-tags">
            {partiallyMatchedSkills.length > 0 ? (
              partiallyMatchedSkills.map(skill => (
                <span className="skill-tag partial" key={skill}>
                  ◉ {skill}
                </span>
              ))
            ) : (
              <p>No partially matched skills identified.</p>
            )}
          </div>

          <p className="skill-recommendation">
            These skills are related to job requirements and
            contribute partial credit to your compatibility score.
          </p>
        </section>


        {/* SKILLS TO IMPROVE */}

        <section className="skill-section">
          <div className="skill-section-heading">
            <div>
              <span>YOUR GROWTH OPPORTUNITIES</span>
              <h2>Skills to Improve</h2>
            </div>
          </div>

          <div className="skill-tags">
            {missingSkills.length > 0 ? (
              missingSkills.map(skill => (
                <span className="skill-tag missing" key={skill}>
                  + {skill}
                </span>
              ))
            ) : (
              <p>No missing skills identified.</p>
            )}
          </div>

          {missingSkills.length > 0 && (
            <p className="skill-recommendation">
              Focus on developing these skills to improve
              your compatibility with available jobs.
            </p>
          )}
        </section>


        <section className="skill-section">
          <div className="skill-section-heading">
            <div>
              <span>JOB-WISE COMPARISON</span>
              <h2>Your Job Compatibility</h2>
            </div>
          </div>

          <div className="job-analysis-list">

            {data.analyses.map(job => (
              <article className="job-analysis-card" key={job.jobId}>

                <div className="job-analysis-top">
                  <div>
                    <span className="job-industry">
                      {job.industry}
                    </span>
                    <h3>{job.jobTitle}</h3>
                    <p>
                      {job.location || "Location not specified"}
                      {job.jobType ? ` • ${job.jobType}` : ""}
                    </p>
                  </div>

                  <div className="job-match">
                  <strong>{job.matchPercentage}%</strong>
                  <span>Match</span>

                  <span
                    className={`match-category ${
                      job.matchPercentage >= 80
                        ? "excellent"
                        : job.matchPercentage >= 60
                        ? "good"
                        : "needs-improvement"
                    }`}
                  >
                    {job.matchPercentage >= 80
                      ? "Excellent Match"
                      : job.matchPercentage >= 60
                      ? "Good Match"
                      : "Needs Improvement"}
                  </span>
                </div>

                <p className="job-match-explanation">
                  {job.matchExplanation}
                </p>

                </div>

                <div className="job-progress">
                  <div
                    style={{ width: `${job.matchPercentage}%` }}
                  ></div>
                </div>

                <div className="job-skill-groups">

                  <div>
                    <h4>✓ Matching Skills</h4>

                    {job.matchedSkills.length > 0 ? (
                      job.matchedSkills.map(skill => (
                        <span className="job-skill matched" key={skill}>
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p>No matching skills</p>
                    )}
                  </div>
                  
                  
                  <div>
                    <h4>◉ Partially Matched Skills</h4>

                    {(job.partiallyMatchedSkills || []).length > 0 ? (
                      job.partiallyMatchedSkills.map(skill => (
                        <span className="job-skill partial" key={skill}>
                          {skill}
                          <small className="partial-score">50% Partial</small>
                        </span>
                      ))
                    ) : (
                      <p>No partial matches</p>
                    )}
                  </div>

                  <div>
                    <h4>＋ Missing Skills</h4>

                    {job.missingSkills.length > 0 ? (
                      job.missingSkills.map(skill => (
                        <span className="job-skill missing" key={skill}>
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p>No missing skills</p>
                    )}
                  </div>

                </div>

                <button
                  className="skill-job-button"
                  onClick={() => navigate("/job-seeker/jobs")}
                >
                  Explore This Opportunity →
                </button>

              </article>
            ))}

            {data.analyses.length === 0 && (
              <p>No open jobs are currently available for analysis.</p>
            )}

          </div>
        </section>
        
        <section className="skill-section learning-section">
          <div className="skill-section-heading">
            <div>
              <span>PERSONALIZED LEARNING PATH</span>
              <h2>Recommended Learning Resources</h2>
            </div>
          </div>

          <p className="learning-intro">
            Explore these resources to develop the skills you're
            currently missing and improve your job compatibility.
          </p>

          <div className="learning-grid">
            {missingSkills.map(skill => {
              const resource = learningResources[skill.toLowerCase()];

              if (!resource) return null;

              return (
                <article className="learning-card" key={skill}>
                  <div className="learning-card-icon">
                    <span>✦</span>
                  </div>

                  <span className="learning-label">
                    SKILL DEVELOPMENT
                  </span>

                  <h3>{resource.title}</h3>

                  <p>{resource.description}</p>

                  <div className="learning-platform">
                    <span>Recommended Platform</span>
                    <strong>{resource.platform}</strong>
                  </div>

                  
                {(() => {
                  const savedProgress = learningProgress.find(
                    item => item.skill_name.toLowerCase() === skill.toLowerCase()
                  );

                  const currentStatus = savedProgress?.status || "not_started";

                  return (
                    <div className="learning-actions">

                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="learning-button"
                      >
                        Open Course →
                      </a>

                      <div className="learning-status">
                        <span>Progress Status:</span>

                        <strong>
                          {currentStatus === "completed"
                            ? "✓ Completed"
                            : currentStatus === "learning"
                            ? "● Learning"
                            : "Not Started"}
                        </strong>
                      </div>

                      <div className="learning-progress-buttons">
                        <button
                          className="learning-start-btn"
                          onClick={() => updateLearningProgress(skill, "learning")}
                          disabled={currentStatus === "learning"}
                        >
                          Start Learning
                        </button>

                        <button
                          className="learning-complete-btn"
                          onClick={() => updateLearningProgress(skill, "completed")}
                          disabled={currentStatus === "completed"}
                        >
                          Mark Completed
                        </button>
                      </div>

                    </div>
                  );
                })()}

                </article>
              );
            })}
          </div>

          {!missingSkills.some(
            skill => learningResources[skill.toLowerCase()]
          ) && (
            <p>No learning resources are available for the identified skills yet.</p>
          )}
        </section>

        <section className="skill-bottom-banner">
          <div>
            <span>YOUR NEXT STEP</span>
            <h2>Keep Learning. Keep Growing.</h2>
            <p>
              Update your profile skills as you learn new technologies
              and track how your job compatibility improves.
            </p>
          </div>

          <button
            onClick={() => navigate("/job-seeker/profile")}
          >
            Update My Skills →
          </button>
        </section>

      </main>
    </div>
  );
}

export default SkillAnalysis;
