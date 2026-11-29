const jwt = require("jsonwebtoken");
const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../config/db");

const router = express.Router();

// JOB SEEKER REGISTRATION
router.post("/job-seeker/register", async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(
            `INSERT INTO job_seekers
            (full_name, email, password_hash)
            VALUES (?, ?, ?)`,
            [fullName.trim(), normalizedEmail, hashedPassword]
        );

        res.status(201).json({
            success: true,
            message: "Job seeker registered successfully!"
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        console.error("Job seeker registration error:", error.message);

        res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
});


// RECRUITER REGISTRATION
router.post("/recruiter/register", async (req, res) => {
    try {
        const { recruiterName, email, companyName, password } = req.body;

        if (!recruiterName || !email || !companyName || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(
            `INSERT INTO recruiters
            (recruiter_name, work_email, company_name, password_hash)
            VALUES (?, ?, ?, ?)`,
            [
                recruiterName.trim(),
                normalizedEmail,
                companyName.trim(),
                hashedPassword
            ]
        );

        res.status(201).json({
            success: true,
            message: "Recruiter registered successfully!"
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "This email is already registered."
            });
        }

        console.error("Recruiter registration error:", error.message);

        res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
});

// JOB SEEKER LOGIN
router.post("/job-seeker/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [users] = await db.query(
            "SELECT * FROM job_seekers WHERE email = ?",
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                userId: user.id,
                role: "job_seeker"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            success: true,
            message: "Job seeker login successful!",
            token,
            user: {
                id: user.id,
                fullName: user.full_name,
                email: user.email,
                role: "job_seeker"
            }
        });

    } catch (error) {
        console.error("Job seeker login error:", error.message);

        res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});


// RECRUITER LOGIN
router.post("/recruiter/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [users] = await db.query(
            "SELECT * FROM recruiters WHERE work_email = ?",
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                userId: user.id,
                role: "recruiter"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            success: true,
            message: "Recruiter login successful!",
            token,
            user: {
                id: user.id,
                recruiterName: user.recruiter_name,
                email: user.work_email,
                companyName: user.company_name,
                role: "recruiter"
            }
        });

    } catch (error) {
        console.error("Recruiter login error:", error.message);

        res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});

module.exports = router;
