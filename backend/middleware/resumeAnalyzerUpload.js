
const multer = require("multer");
const path = require("path");

// Allow only PDF and DOCX files
function fileFilter(req, file, cb) {
    const extension = path.extname(file.originalname).toLowerCase();

    const allowedFiles = {
        ".pdf": "application/pdf",
        ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    };

    if (allowedFiles[extension] === file.mimetype) {
        cb(null, true);
    } else {
        cb(new Error("Only PDF and DOCX files are allowed."));
    }
}

// Store uploaded files in memory, not on disk
const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
});

module.exports = upload;
