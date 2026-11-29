
const express = require("express");
const fs = require("fs/promises");
const path = require("path");

const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");

const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// Technical skills dictionary
const skillDictionary = [
    "Python",
    "Java",
    "JavaScript",
    "TypeScript",
    "C",
    "C++",
    "C#",
    "PHP",
    "Ruby",
    "Go",
    "React",
    "Angular",
    "Vue.js",
    "Node.js",
    "Express.js",
    "HTML",
    "CSS",
    "Bootstrap",
    "Tailwind CSS",
    "SQL",
    "MySQL",
    "PostgreSQL",
    "MongoDB",
    "Firebase",
    "Machine Learning",
    "Deep Learning",
    "Artificial Intelligence",
    "Natural Language Processing",
    "Data Science",
    "Data Analytics",
    "Pandas",
    "NumPy",
    "TensorFlow",
    "PyTorch",
    "Scikit-learn",
    "Matplotlib",
    "Power BI",
    "Tableau",
    "Excel",
    "Git",
    "GitHub",
    "Docker",
    "Kubernetes",
    "AWS",
    "Azure",
    "Google Cloud",
    "REST API",
    "Spring Boot",
    "Django",
    "Flask",
    "Next.js",
    "Redis",
    "Linux"
];

// Escape special characters for regular expressions
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Extract technical skills from resume text
function extractSkills(text) {
    const normalizedText = text.toLowerCase();

    return skillDictionary.filter(skill => {
        const escapedSkill = escapeRegex(skill.toLowerCase());

        const pattern = new RegExp(
            `(^|[^a-z0-9])${escapedSkill}(?=$|[^a-z0-9])`,
            "i"
        );

        return pattern.test(normalizedText);
    });
}

// Extract text from PDF or DOCX
async function extractResumeText(filePath, originalName) {
    const extension = path.extname(originalName).toLowerCase();

    if (extension === ".pdf") {
        const fileBuffer = await fs.readFile(filePath);

        const parser = new PDFParse({
            data: fileBuffer
        });

        try {
            const result = await parser.getText();
            return result.text || "";
        } finally {
            await parser.destroy();
        }
    }

    if (extension === ".docx") {
        const result = await mammoth.extractRawText({
            path: filePath
        });

        return result.value || "";
    }

    throw new Error("Unsupported resume format.");
}

// UPLOAD JOB SEEKER RESUME
router.post(
    "/upload",
    authMiddleware,

    // Handle Multer errors
    (req, res, next) => {
        upload.single("resume")(req, res, error => {
            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            next();
        });
    },

    async (req, res) => {
        let uploadedFilePath;

        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Please select a resume file."
                });
            }

            uploadedFilePath = req.file.path;

            const userId = req.user.userId;

            const filename = req.file.filename;

            const resumePath = path.posix.join(
                "uploads",
                "resumes",
                filename
            );

            // Extract resume text
            const resumeText = await extractResumeText(
                uploadedFilePath,
                req.file.originalname
            );

            if (!resumeText.trim()) {
                throw new Error(
                    "No readable text found in the resume. Please upload a text-based PDF or DOCX."
                );
            }

            // Identify technical skills
            const extractedSkills = extractSkills(resumeText);

            // Update resume details in database
            const [result] = await db.query(
                `UPDATE job_seekers
                 SET resume_filename = ?, resume_path = ?
                 WHERE id = ?`,
                [req.file.originalname, resumePath, userId]
            );

            if (result.affectedRows === 0) {
                await fs.unlink(uploadedFilePath);
                uploadedFilePath = null;

                return res.status(404).json({
                    success: false,
                    message: "Job seeker account not found."
                });
            }

            res.json({
                success: true,
                message: "Resume uploaded and analyzed successfully!",

                resume: {
                    filename: req.file.originalname
                },

                extractedSkills,
                totalExtractedSkills: extractedSkills.length
            });

        } catch (error) {
            console.error("Resume analysis error:", error.message);

            // Remove newly uploaded file if processing or saving fails
            if (uploadedFilePath) {
                try {
                    await fs.unlink(uploadedFilePath);
                } catch (cleanupError) {
                    console.error(
                        "File cleanup error:",
                        cleanupError.message
                    );
                }
            }

            res.status(500).json({
                success: false,
                message: error.message ||
                    "Resume upload and analysis failed."
            });
        }
    }
);


// SAVE USER-CONFIRMED RESUME SKILLS
router.post("/confirm-skills", authMiddleware, async (req, res) => {
    try {
        const { selectedSkills } = req.body;
        const userId = req.user.userId;

        if (
            !Array.isArray(selectedSkills) ||
            selectedSkills.length === 0 ||
            !selectedSkills.every(
                skill => typeof skill === "string" && skill.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select at least one valid skill."
            });
        }

        // Get existing profile skills
        const [rows] = await db.query(
            "SELECT skills FROM job_seekers WHERE id = ?",
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Job seeker account not found."
            });
        }

        const existingSkills = rows[0].skills
            ? rows[0].skills.split(",").map(skill => skill.trim()).filter(Boolean)
            : [];

        // Merge existing and confirmed skills without duplicates
        const mergedSkills = [...existingSkills];

        selectedSkills.forEach(skill => {
            const alreadyExists = mergedSkills.some(
                existing =>
                    existing.toLowerCase() === skill.trim().toLowerCase()
            );

            if (!alreadyExists) {
                mergedSkills.push(skill.trim());
            }
        });

        // Save updated skills
        await db.query(
            "UPDATE job_seekers SET skills = ? WHERE id = ?",
            [mergedSkills.join(", "), userId]
        );

        res.json({
            success: true,
            message: "Confirmed skills saved to your profile!",
            skills: mergedSkills
        });

    } catch (error) {
        console.error("Confirm skills error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to save confirmed skills."
        });
    }
});

module.exports = router;
