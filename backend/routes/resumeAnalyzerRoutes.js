
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/resumeAnalyzerUpload");

const { analyzeResume } = require("../controllers/resumeAnalyzerController");

// Secure resume analysis endpoint
router.post(
    "/analyze",
    authMiddleware,
    (req, res, next) => {
        upload.single("resume")(req, res, (error) => {
            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            next();
        });
    },
    analyzeResume
);

module.exports = router;
