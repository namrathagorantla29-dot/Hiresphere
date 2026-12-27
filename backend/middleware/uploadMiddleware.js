
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Resume upload directory
const uploadDir = path.join(__dirname, "../uploads/resumes");

// Create the directory automatically if it doesn't exist
fs.mkdirSync(uploadDir, { recursive: true });

// Configure where uploaded resumes will be stored
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },

    filename: function (req, file, cb) {
        const uniqueName =
            "resume-" +
            req.user.userId +
            "-" +
            Date.now() +
            path.extname(file.originalname).toLowerCase();

        cb(null, uniqueName);
    }
});

// Allow only PDF and DOCX files
function fileFilter(req, file, cb) {
    const allowedExtensions = [".pdf", ".docx"];

    const extension = path.extname(file.originalname).toLowerCase();

    const allowedMimeTypes = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    if (
        allowedExtensions.includes(extension) &&
        allowedMimeTypes.includes(file.mimetype)
    ) {
        cb(null, true);
    } else {
        cb(new Error("Only PDF and DOCX resume files are allowed."));
    }
}

// Configure Multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = upload;
