
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const db = require("../config/db");

const {
    sendOtp,
    verifyOtp
} = require("../controllers/emailVerificationController");
const { rateLimit } = require("express-rate-limit");

const router = express.Router();

// --------------------------------------------------
// RATE LIMITING
// --------------------------------------------------

const sendOtpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many OTP requests. Please try again after 15 minutes."
    }
});

const verifyOtpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many verification attempts. Please try again later."
    }
});

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});

// --------------------------------------------------
// SHARED VALIDATION HELPERS
// --------------------------------------------------

function normalizeEmail(email) {
    if (typeof email !== "string") {
        return null;
    }

    const normalized = email.trim().toLowerCase();

    if (
        normalized.length > 255 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)
    ) {
        return null;
    }

    return normalized;
}

function validName(value, maxLength = 255) {
    return (
        typeof value === "string" &&
        value.trim().length > 0 &&
        value.trim().length <= maxLength
    );
}

function validPassword(password) {
    return (
        typeof password === "string" &&
        password.length >= 8 &&
        password.length <= 128
    );
}

function validVerificationToken(token) {
    return (
        typeof token === "string" &&
        /^[a-fA-F0-9]{64}$/.test(token)
    );
}

function hashVerificationToken(token) {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
}

function createJwt(userId, role) {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
    }

    return jwt.sign(
        { userId, role },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );
}

function isDuplicateEntry(error) {
    return error && error.code === "ER_DUP_ENTRY";
}

// --------------------------------------------------
// OTP ROUTES
// --------------------------------------------------

router.post("/send-otp", sendOtpLimiter, sendOtp);
router.post("/verify-otp", verifyOtpLimiter, verifyOtp);

// --------------------------------------------------
// JOB SEEKER REGISTRATION
// --------------------------------------------------

router.post("/job-seeker/register", async (req, res) => {
    const connection = await db.getConnection();

    try {
        const {
            fullName,
            email,
            password,
            verificationToken
        } = req.body || {};

        const normalizedEmail = normalizeEmail(email);

        if (!validName(fullName)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid full name."
            });
        }

        if (!normalizedEmail) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (!validPassword(password)) {
            return res.status(400).json({
                success: false,
                message: "Password must be between 8 and 128 characters."
            });
        }

        if (!validVerificationToken(verificationToken)) {
            return res.status(400).json({
                success: false,
                message: "Email verification is required before registration."
            });
        }

        const tokenHash = hashVerificationToken(verificationToken);

        await connection.beginTransaction();

        // Confirm that the email has been verified and the token
        // is valid, unused, and has not expired.
        const [verificationRows] = await connection.execute(
            `SELECT id
             FROM email_verifications
             WHERE email = ?
               AND role = 'job_seeker'
               AND verified_at IS NOT NULL
               AND verification_token_hash = ?
               AND verification_expires_at > NOW()
             FOR UPDATE`,
            [normalizedEmail, tokenHash]
        );

        if (verificationRows.length === 0) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Email verification is invalid or expired. Please verify your email again."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const [result] = await connection.execute(
            `INSERT INTO job_seekers
             (full_name, email, password_hash)
             VALUES (?, ?, ?)`,
            [
                fullName.trim(),
                normalizedEmail,
                hashedPassword
            ]
        );

        // Consume the verification record so the same token
        // cannot be used to register another account.
        await connection.execute(
            `DELETE FROM email_verifications
             WHERE id = ?
               AND verification_token_hash = ?`,
            [verificationRows[0].id, tokenHash]
        );

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: "Job seeker account created successfully!",
            user: {
                id: result.insertId,
                fullName: fullName.trim(),
                email: normalizedEmail
            }
        });

    } catch (error) {
        await connection.rollback();

        if (isDuplicateEntry(error)) {
            return res.status(409).json({
                success: false,
                message: "An account with this email address already exists."
            });
        }

        console.error("Job seeker registration error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to complete registration. Please try again."
        });

    } finally {
        connection.release();
    }
});


// --------------------------------------------------
// RECRUITER REGISTRATION
// --------------------------------------------------

router.post("/recruiter/register", async (req, res) => {
    const connection = await db.getConnection();

    try {
        const {
            recruiterName,
            email,
            companyName,
            password,
            verificationToken
        } = req.body || {};

        const normalizedEmail = normalizeEmail(email);

        if (!validName(recruiterName)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid recruiter name."
            });
        }

        if (!normalizedEmail) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid work email address."
            });
        }

        if (!validName(companyName)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid company name."
            });
        }

        if (!validPassword(password)) {
            return res.status(400).json({
                success: false,
                message: "Password must be between 8 and 128 characters."
            });
        }

        if (!validVerificationToken(verificationToken)) {
            return res.status(400).json({
                success: false,
                message: "Email verification is required before registration."
            });
        }

        const tokenHash = hashVerificationToken(verificationToken);

        await connection.beginTransaction();

        // Verify recruiter email ownership before creating the account.
        const [verificationRows] = await connection.execute(
            `SELECT id
             FROM email_verifications
             WHERE email = ?
               AND role = 'recruiter'
               AND verified_at IS NOT NULL
               AND verification_token_hash = ?
               AND verification_expires_at > NOW()
             FOR UPDATE`,
            [normalizedEmail, tokenHash]
        );

        if (verificationRows.length === 0) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "Email verification is invalid or expired. Please verify your email again."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const [result] = await connection.execute(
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

        // Consume the token after successful account creation.
        await connection.execute(
            `DELETE FROM email_verifications
             WHERE id = ?
               AND verification_token_hash = ?`,
            [verificationRows[0].id, tokenHash]
        );

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: "Recruiter account created successfully!",
            user: {
                id: result.insertId,
                recruiterName: recruiterName.trim(),
                email: normalizedEmail,
                companyName: companyName.trim()
            }
        });

    } catch (error) {
        await connection.rollback();

        if (isDuplicateEntry(error)) {
            return res.status(409).json({
                success: false,
                message: "An account with this email address already exists."
            });
        }

        console.error("Recruiter registration error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to complete registration. Please try again."
        });

    } finally {
        connection.release();
    }
});


// --------------------------------------------------
// JOB SEEKER LOGIN
// --------------------------------------------------

router.post("/job-seeker/login", loginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body || {};

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || typeof password !== "string" || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address and password."
            });
        }

        const [users] = await db.execute(
            `SELECT id, full_name, email, password_hash
             FROM job_seekers
             WHERE email = ?
             LIMIT 1`,
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = createJwt(user.id, "job_seeker");

        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                id: user.id,
                fullName: user.full_name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Job seeker login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to login. Please try again."
        });
    }
});


// --------------------------------------------------
// RECRUITER LOGIN
// --------------------------------------------------

router.post("/recruiter/login", loginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body || {};

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || typeof password !== "string" || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address and password."
            });
        }

        const [users] = await db.execute(
            `SELECT id, recruiter_name, work_email, company_name, password_hash
             FROM recruiters
             WHERE work_email = ?
             LIMIT 1`,
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = createJwt(user.id, "recruiter");

        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                id: user.id,
                recruiterName: user.recruiter_name,
                email: user.work_email,
                companyName: user.company_name
            }
        });

    } catch (error) {
        console.error("Recruiter login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to login. Please try again."
        });
    }
});

module.exports = router;
