
const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { calculateSkillMatch } = require("../utils/skillMatcher");

const router = express.Router();

// Recruiter authentication middleware
function verifyRecruiter(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication required."
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can post jobs."
      });
    }

    req.recruiterId = decoded.userId;
    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token."
    });
  }
}

// Get all available jobs for job seekers
router.get("/", async (req, res) => {
  try {
    const [jobs] = await db.query(`
      SELECT
        j.id,
        j.job_title,
        j.industry,
        j.description,
        j.required_skills,
        j.qualifications,
        j.min_experience,
        j.max_experience,
        j.location,
        j.job_type,
        j.salary_min,
        j.salary_max,
        j.vacancies,
        j.expiry_date,
        j.application_url,
        r.company_name
      FROM jobs j
      JOIN recruiters r
        ON j.recruiter_id = r.id
      WHERE j.status = 'open'
        AND j.expiry_date >= CURDATE()
      ORDER BY j.created_at DESC
    `);

    res.status(200).json({
      success: true,
      jobs: jobs
    });

  } catch (error) {
    console.error("Fetch jobs error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve jobs."
    });
  }
});

// Create a new job
router.post("/", verifyRecruiter, async (req, res) => {
  try {
    const {
      jobTitle,
      industry,
      description,
      requiredSkills,
      qualifications,
      minExperience,
      maxExperience,
      location,
      jobType,
      salaryMin,
      salaryMax,
      vacancies,
      expiryDate,
      applicationUrl
    } = req.body;

    // Required field validation
    if (
      !jobTitle ||
      !industry ||
      !description ||
      !Array.isArray(requiredSkills) ||
      requiredSkills.length === 0 ||
      !expiryDate ||
      !applicationUrl
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required job details."
      });
    }

    const parsedExpiry = new Date(expiryDate);

    if (Number.isNaN(parsedExpiry.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid expiry date."
      });
    }

    if (
      typeof applicationUrl !== "string" ||
      !/^https?:\/\/\S+$/i.test(applicationUrl)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid application URL."
      });
    }

    const [result] = await db.query(
      `INSERT INTO jobs (
        recruiter_id,
        job_title,
        industry,
        description,
        required_skills,
        qualifications,
        min_experience,
        max_experience,
        location,
        job_type,
        salary_min,
        salary_max,
        vacancies,
        expiry_date,
        application_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.recruiterId,
        jobTitle,
        industry,
        description,
        JSON.stringify(requiredSkills),
        qualifications || null,
        minExperience ?? 0,
        maxExperience ?? null,
        location || null,
        jobType || null,
        salaryMin ?? null,
        salaryMax ?? null,
        vacancies ?? 1,
        expiryDate,
        applicationUrl
      ]
    );
    // Automatically notify all registered job seekers
    try {
      await db.query(
        `INSERT INTO notifications (
          job_seeker_id,
          job_id,
          notification_type,
          title,
          message
        )
        SELECT
          id,
          ?,
          'new_job',
          ?,
          ?
        FROM job_seekers`,
        [
          result.insertId,
          `New Job: ${jobTitle}`,
          `A new ${jobTitle} opportunity has been posted. Explore the job on HireSphere!`
        ]
      );

    } catch (notificationError) {
      console.error(
        "Job notification error:",
        notificationError.message
      );
    }


    // Send smart job match alerts to highly matching candidates
    try {
      // Get all job seekers and their saved skills
      const [jobSeekers] = await db.query(
        `SELECT id, skills FROM job_seekers`
      );

      for (const seeker of jobSeekers) {
        // Convert saved skills into an array
        const candidateSkills = seeker.skills
          ? seeker.skills.split(",").map(skill => skill.trim()).filter(Boolean)
          : [];

        // Calculate match using the shared skill matcher
        const matchResult = calculateSkillMatch(
          candidateSkills,
          requiredSkills
        );

        // Notify candidates with at least 80% match
        if (matchResult.matchPercentage >= 80) {
          await db.query(
            `INSERT INTO notifications (
              job_seeker_id,
              job_id,
              notification_type,
              title,
              message
            ) VALUES (?, ?, ?, ?, ?)`,
            [
              seeker.id,
              result.insertId,
              "job_match",
              `Great Match! ${jobTitle}`,
              `Your skills match ${matchResult.matchPercentage}% of the requirements for ${jobTitle}. Explore this opportunity on HireSphere!`
            ]
          );
        }
      }

    } catch (matchError) {
      console.error(
        "Smart job match notification error:",
        matchError.message
      );
    }

    
    res.status(201).json({
      success: true,
      message: "Job posted successfully!",
      jobId: result.insertId
    });

  } catch (error) {
    console.error("Job posting error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to post job."
    });
  }
});


// ==========================================
// GET JOBS POSTED BY LOGGED-IN RECRUITER
// ==========================================

router.get("/my-jobs", verifyRecruiter, async (req, res) => {
  try {
    const [jobs] = await db.query(
      `SELECT *
       FROM jobs
       WHERE recruiter_id = ?
       ORDER BY created_at DESC`,
      [req.recruiterId]
    );

    res.status(200).json({
      success: true,
      jobs
    });

  } catch (error) {
    console.error("Fetch recruiter jobs error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve your job postings."
    });
  }
});


// ==========================================
// UPDATE AN EXISTING JOB
// ==========================================

router.put("/:id", verifyRecruiter, async (req, res) => {
  try {
    const jobId = Number(req.params.id);

    if (!Number.isInteger(jobId) || jobId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID."
      });
    }

    const {
      jobTitle,
      industry,
      description,
      requiredSkills,
      qualifications,
      minExperience,
      maxExperience,
      location,
      jobType,
      salaryMin,
      salaryMax,
      vacancies,
      expiryDate,
      applicationUrl
    } = req.body;

    if (
      !jobTitle ||
      !industry ||
      !description ||
      !Array.isArray(requiredSkills) ||
      requiredSkills.length === 0 ||
      !expiryDate ||
      !applicationUrl
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required job details."
      });
    }

    const parsedExpiry = new Date(expiryDate);

    if (Number.isNaN(parsedExpiry.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid expiry date."
      });
    }

    if (
      typeof applicationUrl !== "string" ||
      !/^https?:\/\/\S+$/i.test(applicationUrl)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid application URL."
      });
    }

    const [result] = await db.query(
      `UPDATE jobs
       SET
         job_title = ?,
         industry = ?,
         description = ?,
         required_skills = ?,
         qualifications = ?,
         min_experience = ?,
         max_experience = ?,
         location = ?,
         job_type = ?,
         salary_min = ?,
         salary_max = ?,
         vacancies = ?,
         expiry_date = ?,
         application_url = ?
       WHERE id = ? AND recruiter_id = ?`,
      [
        jobTitle,
        industry,
        description,
        JSON.stringify(requiredSkills),
        qualifications || null,
        minExperience ?? 0,
        maxExperience ?? null,
        location || null,
        jobType || null,
        salaryMin ?? null,
        salaryMax ?? null,
        vacancies ?? 1,
        expiryDate,
        applicationUrl,
        jobId,
        req.recruiterId
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you do not own this job."
      });
    }

    res.status(200).json({
      success: true,
      message: "Job updated successfully!"
    });

  } catch (error) {
    console.error("Update job error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update job."
    });
  }
});


// ==========================================
// CLOSE A JOB POSTING
// ==========================================

router.delete("/:id", verifyRecruiter, async (req, res) => {
  try {
    const jobId = Number(req.params.id);

    if (!Number.isInteger(jobId) || jobId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID."
      });
    }

    const [result] = await db.query(
      `UPDATE jobs
       SET status = 'closed'
       WHERE id = ? AND recruiter_id = ?`,
      [jobId, req.recruiterId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found or already closed."
      });
    }

    res.status(200).json({
      success: true,
      message: "Job posting closed successfully!"
    });

  } catch (error) {
    console.error("Close job error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to close job posting."
    });
  }
});


// ======================================
// FIND CANDIDATES (RECRUITER)
// ======================================

router.get("/candidates", verifyRecruiter, async (req, res) => {
    try {
        const { search } = req.query;

        let query = `
            SELECT
                id,
                full_name,
                email,
                phone,
                location,
                headline,
                about,
                education,
                skills,
                experience,
                created_at
            FROM job_seekers
        `;

        const values = [];

        if (search && search.trim()) {
            query += `
                WHERE
                    full_name LIKE ?
                    OR skills LIKE ?
                    OR headline LIKE ?
                    OR location LIKE ?
            `;

            const searchTerm = `%${search.trim()}%`;

            values.push(
                searchTerm,
                searchTerm,
                searchTerm,
                searchTerm
            );
        }

        query += " ORDER BY created_at DESC";

        const [candidates] = await db.query(query, values);

        res.json({
            success: true,
            candidates
        });

    } catch (error) {
        console.error("Fetch candidates error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch candidates."
        });
    }
});

module.exports = router;
