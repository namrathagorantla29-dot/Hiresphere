const express = require("express");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET ALL NOTIFICATIONS
router.get("/", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        const [notifications] = await db.query(
            `SELECT *
             FROM notifications
             WHERE job_seeker_id = ?
             ORDER BY created_at DESC`,
            [userId]
        );

        const [unreadResult] = await db.query(
            `SELECT COUNT(*) AS unreadCount
             FROM notifications
             WHERE job_seeker_id = ?
             AND is_read = FALSE`,
            [userId]
        );

        res.json({
            success: true,
            notifications,
            unreadCount: unreadResult[0].unreadCount
        });

    } catch (error) {
        console.error("Fetch notifications error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch notifications."
        });
    }
});

// MARK ONE NOTIFICATION AS READ
router.patch("/:id/read", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { id } = req.params;

        const [result] = await db.query(
            `UPDATE notifications
             SET is_read = TRUE
             WHERE id = ?
             AND job_seeker_id = ?`,
            [id, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        res.json({
            success: true,
            message: "Notification marked as read."
        });

    } catch (error) {
        console.error("Mark notification read error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update notification."
        });
    }
});

// MARK ALL NOTIFICATIONS AS READ
router.patch("/read-all", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        await db.query(
            `UPDATE notifications
             SET is_read = TRUE
             WHERE job_seeker_id = ?
             AND is_read = FALSE`,
            [userId]
        );

        res.json({
            success: true,
            message: "All notifications marked as read."
        });

    } catch (error) {
        console.error("Mark all notifications read error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update notifications."
        });
    }
});

module.exports = router;