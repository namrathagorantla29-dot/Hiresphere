
const express = require("express");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET: Fetch the logged-in user's learning progress
router.get("/", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        const [progress] = await db.query(
            `SELECT skill_name, status, updated_at
             FROM learning_progress
             WHERE user_id = ?
             ORDER BY updated_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            progress
        });

    } catch (error) {
        console.error("Fetch learning progress error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch learning progress."
        });
    }
});

// POST: Save or update learning progress
router.post("/", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { skillName, status } = req.body;

        if (
            typeof skillName !== "string" ||
            !skillName.trim() ||
            skillName.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid skill name."
            });
        }

        if (!["learning", "completed"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid learning status."
            });
        }

        await db.query(
            `INSERT INTO learning_progress
                (user_id, skill_name, status)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE
                status = VALUES(status)`,
            [userId, skillName.trim(), status]
        );

        res.json({
            success: true,
            message: "Learning progress updated successfully."
        });

    } catch (error) {
        console.error("Update learning progress error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update learning progress."
        });
    }
});

module.exports = router;
