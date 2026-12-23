
const express = require("express");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

// RECRUITER AUTHENTICATION
function verifyRecruiter(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authentication required."
        });
    }

    try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== "recruiter") {
            return res.status(403).json({
                success: false,
                message: "Recruiter access required."
            });
        }

        req.recruiterId = decoded.userId;
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
}

// GET RECRUITER COMPANY PROFILE
router.get("/", verifyRecruiter, async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT
                id,
                recruiter_name,
                work_email,
                company_name,
                company_description,
                industry,
                company_location,
                company_website,
                created_at
             FROM recruiters
             WHERE id = ?`,
            [req.recruiterId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Recruiter profile not found."
            });
        }

        res.json({
            success: true,
            profile: rows[0]
        });

    } catch (error) {
        console.error("Fetch recruiter profile:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch company profile."
        });
    }
});

// UPDATE RECRUITER COMPANY PROFILE
router.put("/", verifyRecruiter, async (req, res) => {
    try {
        const {
            recruiter_name,
            company_name,
            company_description,
            industry,
            company_location,
            company_website
        } = req.body;

        if (
            !recruiter_name?.trim() ||
            !company_name?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Recruiter name and company name are required."
            });
        }

        if (
            company_website &&
            !/^https?:\/\/\S+$/i.test(company_website.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid website URL starting with http:// or https://."
            });
        }

        const [result] = await db.query(
            `UPDATE recruiters
             SET
                recruiter_name = ?,
                company_name = ?,
                company_description = ?,
                industry = ?,
                company_location = ?,
                company_website = ?
             WHERE id = ?`,
            [
                recruiter_name.trim(),
                company_name.trim(),
                company_description?.trim() || null,
                industry?.trim() || null,
                company_location?.trim() || null,
                company_website?.trim() || null,
                req.recruiterId
            ]
        );

        if (result.affectedRows === 0) {
            const [rows] = await db.query(
                "SELECT id FROM recruiters WHERE id = ?",
                [req.recruiterId]
            );

            if (rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Recruiter profile not found."
                });
            }
        }

        res.json({
            success: true,
            message: "Company profile updated successfully!"
        });

    } catch (error) {
        console.error("Update recruiter profile:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update company profile."
        });
    }
});

module.exports = router;
