
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const jobRoutes = require("./routes/jobRoutes");
const resumeRoutes = require("./routes/resumeRoutes");
const profileRoutes = require("./routes/profileRoutes");
const skillAnalysisRoutes = require("./routes/skillAnalysisRoutes");
const learningProgressRoutes = require("./routes/learningProgressRoutes");
const savedJobsRoutes = require("./routes/savedJobsRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const resumeAnalyzerRoutes = require("./routes/resumeAnalyzerRoutes");
const recruiterProfileRoutes = require("./routes/recruiterProfileRoutes");
const interestRoutes = require("./routes/interestRoutes");

const app = express();
app.set("trust proxy", 1);

const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests without an origin (such as Postman)
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    }
}));

app.use(express.json());

// Connect API routes
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/skill-analysis", skillAnalysisRoutes);
app.use("/api/learning-progress", learningProgressRoutes);
app.use("/api/saved-jobs", savedJobsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/resume-analyzer", resumeAnalyzerRoutes);
app.use("/api/recruiter-profile", recruiterProfileRoutes);
app.use("/api/interests", interestRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("HireSphere Backend is running!");
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "HireSphere API is working!"
    });
});

// MySQL connection test
app.get("/api/db-test", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT DATABASE() AS database_name"
        );

        res.json({
            success: true,
            message: "MySQL connected successfully!",
            database: rows[0].database_name
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`HireSphere server running on port ${PORT}`);
});
