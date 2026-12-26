
const db = require("../config/db");

const {
    sendRecruiterInterestEmail
} = require("../services/emailService");

// --------------------------------------------------
// 1. RECRUITER SENDS INTEREST
// POST /api/interests
// --------------------------------------------------

async function sendInterest(req, res) {
    let connection;

    try {
        const recruiterId = req.user.userId;
        const { jobSeekerId, jobId } = req.body;

        if (!Number.isInteger(Number(jobSeekerId)) ||
            Number(jobSeekerId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "A valid candidate ID is required."
            });
        }

        const candidateId = Number(jobSeekerId);

        let selectedJobId = null;

        if (jobId !== undefined && jobId !== null && jobId !== "") {
            if (!Number.isInteger(Number(jobId)) || Number(jobId) <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid job ID."
                });
            }

            selectedJobId = Number(jobId);
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [recruiters] = await connection.query(
            `SELECT recruiter_name, work_email, company_name
             FROM recruiters
             WHERE id = ?`,
            [recruiterId]
        );

        if (recruiters.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Recruiter account not found."
            });
        }

        const [candidates] = await connection.query(
            `SELECT id, full_name, email
             FROM job_seekers
             WHERE id = ?`,
            [candidateId]
        );

        if (candidates.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: "Candidate not found."
            });
        }

        let jobTitle = null;

        if (selectedJobId !== null) {
            const [jobs] = await connection.query(
                `SELECT id, job_title
                 FROM jobs
                 WHERE id = ?
                 AND recruiter_id = ?
                 AND status = 'open'`,
                [selectedJobId, recruiterId]
            );

            if (jobs.length === 0) {
                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message: "The selected job is invalid, closed, or does not belong to you."
                });
            }

            jobTitle = jobs[0].job_title;
        }

        const recruiter = recruiters[0];
        const candidate = candidates[0];

        // Save the interest request.
        const [result] = await connection.query(
            `INSERT INTO recruiter_interests
             (recruiter_id, job_seeker_id, job_id, status)
             VALUES (?, ?, ?, 'sent')`,
            [recruiterId, candidateId, selectedJobId]
        );

        // Create an in-app notification.
        const notificationMessage = jobTitle
            ? `${recruiter.recruiter_name} from ${recruiter.company_name} is interested in your profile for ${jobTitle}. Check your email to contact the recruiter.`
            : `${recruiter.recruiter_name} from ${recruiter.company_name} is interested in your profile. Check your email to contact the recruiter.`;

        await connection.query(
            `INSERT INTO notifications
             (job_seeker_id, job_id, notification_type, title, message)
             VALUES (?, ?, ?, ?, ?)`,
            [
                candidateId,
                selectedJobId,
                "recruiter_interest",
                "A Recruiter Is Interested in Your Profile",
                notificationMessage
            ]
        );

        await connection.commit();

        // Send the email after saving the request.
        let emailSent = true;

        try {
            await sendRecruiterInterestEmail({
                to: candidate.email,
                recruiterName: recruiter.recruiter_name,
                recruiterEmail: recruiter.work_email,
                companyName: recruiter.company_name,
                jobTitle
            });
        } catch (emailError) {
            emailSent = false;

            console.error(
                "Recruiter interest email failed:",
                emailError.message
            );
        }

        return res.status(201).json({
            success: true,
            interestId: result.insertId,
            message: emailSent
                ? "Interest sent successfully. The candidate has been notified by email."
                : "Interest saved, but the email could not be sent. The candidate has received an in-app notification.",
            emailSent
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "You have already expressed interest in this candidate."
            });
        }

        console.error("Send interest error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to send interest. Please try again."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
}


// --------------------------------------------------
// 2. RECRUITER VIEWS INTERESTED CANDIDATES
// GET /api/interests/recruiter
// --------------------------------------------------

async function getRecruiterInterests(req, res) {
    try {
        const recruiterId = req.user.userId;

        const [interests] = await db.query(
            `SELECT
                ri.id,
                ri.job_seeker_id,
                ri.job_id,
                ri.status,
                ri.created_at,

                js.full_name,
                js.email AS candidate_email,
                js.phone,
                js.headline,
                js.location,
                js.about,
                js.education,
                js.skills,
                js.experience,

                j.job_title

             FROM recruiter_interests ri

             JOIN job_seekers js
                ON ri.job_seeker_id = js.id

             LEFT JOIN jobs j
                ON ri.job_id = j.id

             WHERE ri.recruiter_id = ?

             ORDER BY ri.created_at DESC`,
            [recruiterId]
        );

        return res.json({
            success: true,
            interests
        });

    } catch (error) {
        console.error("Fetch recruiter interests error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch interested candidates."
        });
    }
}


// --------------------------------------------------
// 3. JOB SEEKER VIEWS INTERESTED RECRUITERS
// GET /api/interests/job-seeker
// --------------------------------------------------

async function getJobSeekerInterests(req, res) {
    try {
        const jobSeekerId = req.user.userId;

        const [interests] = await db.query(
            `SELECT
                ri.id,
                ri.status,
                ri.job_id,
                ri.created_at,

                r.recruiter_name,
                r.work_email AS recruiter_email,
                r.company_name,
                r.company_description,
                r.industry,
                r.company_location,
                r.company_website,

                j.job_title

             FROM recruiter_interests ri

             JOIN recruiters r
                ON ri.recruiter_id = r.id

             LEFT JOIN jobs j
                ON ri.job_id = j.id

             WHERE ri.job_seeker_id = ?

             ORDER BY ri.created_at DESC`,
            [jobSeekerId]
        );

        return res.json({
            success: true,
            interests
        });

    } catch (error) {
        console.error("Fetch job seeker interests error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch recruiter interests."
        });
    }
}

module.exports = {
    sendInterest,
    getRecruiterInterests,
    getJobSeekerInterests
};
