const crypto = require("crypto");
const db = require("../config/db");
const { sendOtpEmail } = require("../services/emailService");

function hashValue(value) {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
    }

    return crypto
        .createHmac("sha256", process.env.JWT_SECRET)
        .update(value)
        .digest("hex");
}

function generateOtp() {
    return crypto.randomInt(100000, 1000000).toString();
}

function normalizeEmail(email) {
    if (typeof email !== "string") return null;

    const normalized = email.trim().toLowerCase();

    if (
        normalized.length > 255 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)
    ) {
        return null;
    }

    return normalized;
}

function validRole(role) {
    return role === "job_seeker" || role === "recruiter";
}


// ==========================================
// SEND OTP
// ==========================================

exports.sendOtp = async (req, res) => {
    let connection;
    let verificationId;

    try {
        const { email, role } = req.body || {};
        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !validRole(role)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address and account role."
            });
        }

        const table = role === "job_seeker"
            ? "job_seekers"
            : "recruiters";

        const emailColumn = role === "job_seeker"
            ? "email"
            : "work_email";

        const [existingUsers] = await db.query(
            `SELECT id FROM ${table} WHERE ${emailColumn} = ?`,
            [normalizedEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const otp = generateOtp();
        const otpHash = hashValue(otp);

        connection = await db.getConnection();
        await connection.beginTransaction();

        // Lock the existing verification record, if present.
        const [previousRecords] = await connection.query(
            `SELECT id,
                    TIMESTAMPDIFF(SECOND, last_sent_at, NOW()) AS seconds_passed
             FROM email_verifications
             WHERE email = ? AND role = ?
             FOR UPDATE`,
            [normalizedEmail, role]
        );

        if (previousRecords.length > 0) {
            const secondsPassed = Number(
                previousRecords[0].seconds_passed
            );

            if (secondsPassed < 60) {
                await connection.rollback();

                return res.status(429).json({
                    success: false,
                    message: `Please wait ${60 - secondsPassed} seconds before requesting another OTP.`
                });
            }

            verificationId = previousRecords[0].id;

            await connection.query(
                `UPDATE email_verifications
                 SET otp_hash = ?,
                     expires_at = DATE_ADD(NOW(), INTERVAL 10 MINUTE),
                     attempts = 0,
                     last_sent_at = NOW(),
                     verified_at = NULL,
                     verification_token_hash = NULL,
                     verification_expires_at = NULL
                 WHERE id = ?`,
                [otpHash, verificationId]
            );

        } else {
            const [result] = await connection.query(
                `INSERT INTO email_verifications
                 (email, role, otp_hash, expires_at, attempts, last_sent_at)
                 VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), 0, NOW())`,
                [normalizedEmail, role, otpHash]
            );

            verificationId = result.insertId;
        }

        await connection.commit();

        // Send email only after the database transaction succeeds.
        try {
            await sendOtpEmail(normalizedEmail, otp);
        } catch (emailError) {
            await db.query(
                "DELETE FROM email_verifications WHERE id = ?",
                [verificationId]
            );

            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: "OTP sent successfully. Please check your email."
        });

    } catch (error) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (_) {}
        }

        console.error("Send OTP error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to send OTP. Please try again later."
        });

    } finally {
        if (connection) connection.release();
    }
};


// ==========================================
// VERIFY OTP
// ==========================================

exports.verifyOtp = async (req, res) => {
    let connection;

    try {
        const { email, role, otp } = req.body || {};
        const normalizedEmail = normalizeEmail(email);

        if (
            !normalizedEmail ||
            !validRole(role) ||
            typeof otp !== "string" ||
            !/^\d{6}$/.test(otp)
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email, account role and six-digit OTP."
            });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        // Lock the record so simultaneous attempts cannot bypass the limit.
        const [records] = await connection.query(
            `SELECT *,
                    (expires_at <= NOW()) AS is_expired
             FROM email_verifications
             WHERE email = ? AND role = ?
             FOR UPDATE`,
            [normalizedEmail, role]
        );

        if (records.length === 0) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "OTP not found. Please request a new OTP."
            });
        }

        const record = records[0];

        if (record.verified_at) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "This OTP has already been verified."
            });
        }

        if (Number(record.is_expired) === 1) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "OTP expired. Please request a new OTP."
            });
        }

        if (record.attempts >= 5) {
            await connection.rollback();

            return res.status(429).json({
                success: false,
                message: "Too many incorrect attempts. Please request a new OTP."
            });
        }

        const submittedHash = hashValue(otp);

        const storedHashBuffer = Buffer.from(record.otp_hash, "hex");
        const submittedHashBuffer = Buffer.from(submittedHash, "hex");

        const isValid =
            storedHashBuffer.length === submittedHashBuffer.length &&
            crypto.timingSafeEqual(
                storedHashBuffer,
                submittedHashBuffer
            );

        if (!isValid) {
            await connection.query(
                `UPDATE email_verifications
                 SET attempts = attempts + 1
                 WHERE id = ?`,
                [record.id]
            );

            await connection.commit();

            return res.status(400).json({
                success: false,
                message: "Incorrect OTP. Please try again."
            });
        }

        const verificationToken = crypto
            .randomBytes(32)
            .toString("hex");

        const tokenHash = crypto
            .createHash("sha256")
            .update(verificationToken)
            .digest("hex");

        await connection.query(
            `UPDATE email_verifications
             SET verified_at = NOW(),
                 verification_token_hash = ?,
                 verification_expires_at = DATE_ADD(NOW(), INTERVAL 15 MINUTE)
             WHERE id = ?`,
            [tokenHash, record.id]
        );

        await connection.commit();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully.",
            verificationToken
        });

    } catch (error) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (_) {}
        }

        console.error("Verify OTP error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to verify OTP. Please try again."
        });

    } finally {
        if (connection) connection.release();
    }
};