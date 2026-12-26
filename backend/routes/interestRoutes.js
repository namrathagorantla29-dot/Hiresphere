
const express = require("express");

const interestAuthMiddleware = require("../middleware/interestAuthMiddleware");

const {
    sendInterest,
    getRecruiterInterests,
    getJobSeekerInterests
} = require("../controllers/interestController");

const router = express.Router();

// Recruiter routes
router.post(
    "/",
    interestAuthMiddleware(["recruiter"]),
    sendInterest
);

router.get(
    "/recruiter",
    interestAuthMiddleware(["recruiter"]),
    getRecruiterInterests
);

// Job seeker routes
router.get(
    "/job-seeker",
    interestAuthMiddleware(["job_seeker"]),
    getJobSeekerInterests
);

module.exports = router;
