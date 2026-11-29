
const express = require("express");

const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const { calculateSkillMatch } = require("../utils/skillMatcher");

const router = express.Router();

// GET SKILL GAP ANALYSIS
router.get("/", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        // Get job seeker's saved skills
        const [users] = await db.query(
            `SELECT skills
             FROM job_seekers
             WHERE id = ?`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Job seeker profile not found."
            });
        }

        // Extract candidate skills
        const candidateSkills = users[0].skills
            ? users[0].skills
                .split(",")
                .map(skill => skill.trim())
                .filter(Boolean)
            : [];

        // Get currently open and non-expired jobs
        const [jobs] = await db.query(
            `SELECT
                id,
                job_title,
                industry,
                required_skills,
                description,
                location,
                job_type
             FROM jobs
             WHERE status = 'open'
             AND expiry_date >= CURDATE()
             ORDER BY created_at DESC`
        );

        // Compare candidate skills with job requirements
        const analyses = jobs.map(job => {
            let requiredSkills = job.required_skills;

            if (typeof requiredSkills === "string") {
                requiredSkills = JSON.parse(requiredSkills);
            }

            if (!Array.isArray(requiredSkills)) {
                requiredSkills = [];
            }

            const {
                matchedSkills,
                partiallyMatchedSkills,
                missingSkills,
                matchPercentage
            } = calculateSkillMatch(candidateSkills, requiredSkills);

            // Generate skill match explanation
            const matchExplanation = requiredSkills.length > 0
                ? `${matchedSkills.length} exact matches, ${
                    partiallyMatchedSkills.length
                } partial matches (50% credit each), and ${
                    missingSkills.length
                } missing skills out of ${requiredSkills.length} required skills.`
                : "No required skills were provided for this job.";

            return {
                jobId: job.id,
                jobTitle: job.job_title,
                industry: job.industry,
                location: job.location,
                jobType: job.job_type,
                requiredSkills,
                matchedSkills,
                partiallyMatchedSkills,
                missingSkills,
                matchPercentage,
                matchExplanation
            };
        });

        // Sort jobs by highest match percentage
        analyses.sort(
            (a, b) => b.matchPercentage - a.matchPercentage
        );
        console.log("SKILL ANALYSIS ROUTE EXECUTED");
        console.log("ANALYSES DATA:", analyses);
        // Send skill analysis response
        res.json({
            success: true,
            candidateSkills,
            totalJobs: analyses.length,
            analyses
        });

    } catch (error) {
        console.error("Skill analysis error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to generate skill gap analysis."
        });
    }
});

module.exports = router;
