
const express = require("express");

const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET JOB SEEKER PROFILE
router.get("/", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        const [rows] = await db.query(
            `SELECT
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
                resume_filename,
                created_at
             FROM job_seekers
             WHERE id = ?`,
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Job seeker profile not found."
            });
        }

        res.json({
            success: true,
            profile: rows[0]
        });

    } catch (error) {
        console.error("Fetch profile error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch profile."
        });
    }
});


// UPDATE JOB SEEKER PROFILE
router.put("/", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        const {
            full_name,
            phone,
            location,
            headline,
            about,
            education,
            skills,
            experience
        } = req.body;

        if (!full_name || !full_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Full name is required."
            });
        }

        const [result] = await db.query(
            `UPDATE job_seekers
             SET
                full_name = ?,
                phone = ?,
                location = ?,
                headline = ?,
                about = ?,
                education = ?,
                skills = ?,
                experience = ?
             WHERE id = ?`,
            [
                full_name.trim(),
                phone || null,
                location || null,
                headline || null,
                about || null,
                education || null,
                skills || null,
                experience || null,
                userId
            ]
        );

        if (result.affectedRows === 0) {
            const [rows] = await db.query(
                "SELECT id FROM job_seekers WHERE id = ?",
                [userId]
            );

            if (rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Job seeker profile not found."
                });
            }
        }

        res.json({
            success: true,
            message: "Profile updated successfully!"
        });

    } catch (error) {
        console.error("Update profile error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update profile."
        });
    }
});

module.exports = router;
