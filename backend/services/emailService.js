
const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    },
    requireTLS: true
});

// Escape dynamic values before inserting into HTML emails.
function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}

// EXISTING OTP EMAIL
async function sendOtpEmail(to, otp) {
    const mailOptions = {
        from: {
            name: process.env.SMTP_FROM_NAME || "HireSphere",
            address: process.env.SMTP_FROM_EMAIL
        },
        to,
        subject: "Your HireSphere Verification Code",
        text: `Your HireSphere verification code is ${otp}. It expires in 10 minutes. Do not share this code with anyone.`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 25px; border: 1px solid #ddd; border-radius: 12px;">
                <h2 style="color: #263b70;">Welcome to HireSphere!</h2>
                <p>Use the verification code below to verify your email address.</p>
                <h1 style="letter-spacing: 8px; color: #263b70;">${escapeHtml(otp)}</h1>
                <p>This code expires in <strong>10 minutes</strong>.</p>
                <p>Please do not share this code with anyone.</p>
                <p>Regards,<br>HireSphere Team</p>
            </div>
        `
    };

    return await transporter.sendMail(mailOptions);
}

// EMAIL JOB SEEKER WHEN RECRUITER SHOWS INTEREST
async function sendRecruiterInterestEmail({
    to,
    recruiterName,
    recruiterEmail,
    companyName,
    jobTitle
}) {
    const safeRecruiter = escapeHtml(recruiterName);
    const safeEmail = escapeHtml(recruiterEmail);
    const safeCompany = escapeHtml(companyName);
    const safeJob = jobTitle ? escapeHtml(jobTitle) : "";

    const jobText = jobTitle
        ? ` for the position ${jobTitle}`
        : "";

    const mailOptions = {
        from: {
            name: process.env.SMTP_FROM_NAME || "HireSphere",
            address: process.env.SMTP_FROM_EMAIL
        },
        to,
        replyTo: recruiterEmail,
        subject: `${companyName} is interested in your HireSphere profile`,

        text: `Hello,

${recruiterName} from ${companyName} is interested in your HireSphere profile${jobText}.

Recruiter Name: ${recruiterName}
Company: ${companyName}
Recruiter Work Email: ${recruiterEmail}

You can reply directly to this email to communicate with the recruiter.

Regards,
HireSphere Team`,

        html: `
            <div style="font-family: Arial, sans-serif; max-width: 550px; margin: auto; padding: 25px; border: 1px solid #ddd; border-radius: 12px; color: #333;">
                <h2 style="color: #263b70;">A recruiter is interested in your profile!</h2>

                <p>Hello,</p>

                <p>
                    <strong>${safeRecruiter}</strong> from
                    <strong>${safeCompany}</strong> is interested in your HireSphere profile.
                </p>

                ${safeJob ? `
                    <p>Position: <strong>${safeJob}</strong></p>
                ` : ""}

                <div style="background: #f5f7fb; padding: 16px; border-radius: 8px;">
                    <h3 style="margin-top: 0; color: #263b70;">Recruiter Details</h3>
                    <p><strong>Name:</strong> ${safeRecruiter}</p>
                    <p><strong>Company:</strong> ${safeCompany}</p>
                    <p><strong>Work Email:</strong>
                        <a href="mailto:${safeEmail}">${safeEmail}</a>
                    </p>
                </div>

                <p>
                    If you are interested in discussing an opportunity,
                    simply reply to this email to contact the recruiter directly.
                </p>

                <p>Regards,<br>HireSphere Team</p>
            </div>
        `
    };

    return await transporter.sendMail(mailOptions);
}

// VERIFY SMTP CONNECTION
async function verifyEmailConnection() {
    return await transporter.verify();
}

module.exports = {
    sendOtpEmail,
    sendRecruiterInterestEmail,
    verifyEmailConnection
};
