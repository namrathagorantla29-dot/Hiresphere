
const express = require("express");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// SAVE A JOB
router.post("/:jobId", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { jobId } = req.params;

        // Check whether the job exists
        const [jobs] = await db.query(
            "SELECT id FROM jobs WHERE id = ?",
            [jobId]
        );

        if (jobs.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Job not found."
            });
        }

        // Save job (ignore duplicate bookmarks)
        await db.query(
            `INSERT INTO saved_jobs (job_seeker_id, job_id)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE saved_at = saved_at`,
            [userId, jobId]
        );

        res.status(201).json({
            success: true,
            message: "Job saved successfully."
        });

    } catch (error) {
        console.error("Save job error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to save job."
        });
    }
});

// GET ALL SAVED JOBS
router.get("/", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        const [savedJobs] = await db.query(
            `SELECT
                jobs.*,
                saved_jobs.saved_at
             FROM saved_jobs
             INNER JOIN jobs
                ON saved_jobs.job_id = jobs.id
             WHERE saved_jobs.job_seeker_id = ?
             ORDER BY saved_jobs.saved_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            totalSavedJobs: savedJobs.length,
            savedJobs
        });

    } catch (error) {
        console.error("Fetch saved jobs error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch saved jobs."
        });
    }
});

// REMOVE A SAVED JOB
router.delete("/:jobId", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { jobId } = req.params;

        const [result] = await db.query(
            `DELETE FROM saved_jobs
             WHERE job_seeker_id = ?
             AND job_id = ?`,
            [userId, jobId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Saved job not found."
            });
        }

        res.json({
            success: true,
            message: "Job removed from saved jobs."
        });

    } catch (error) {
        console.error("Remove saved job error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to remove saved job."
        });
    }
});

module.exports = router;
