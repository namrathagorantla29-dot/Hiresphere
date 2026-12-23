
const path = require("path");
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");

// ==========================================
// 1. SKILL DICTIONARY WITH ALIASES
// ==========================================

const skillAliases = {
    "Python": ["python", "python3"],
    "Java": ["java", "core java"],
    "JavaScript": ["javascript", "js", "ecmascript"],
    "TypeScript": ["typescript"],
    "C": ["c programming", "programming in c", "c language"],
    "C++": ["c++", "cpp"],
    "C#": ["c#", "c sharp"],
    "PHP": ["php"],
    "Ruby": ["ruby"],
    "Go": ["golang"],
    "React": ["react", "react.js", "reactjs"],
    "Angular": ["angular", "angularjs"],
    "Vue.js": ["vue.js", "vuejs"],
    "Node.js": ["node.js", "nodejs"],
    "Express.js": ["express.js", "expressjs", "express"],
    "HTML": ["html", "html5"],
    "CSS": ["css", "css3"],
    "Bootstrap": ["bootstrap"],
    "Tailwind CSS": ["tailwind css", "tailwind"],
    "SQL": ["sql"],
    "MySQL": ["mysql"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MongoDB": ["mongodb", "mongo db"],
    "Firebase": ["firebase"],
    "Machine Learning": ["machine learning", "ml"],
    "Deep Learning": ["deep learning", "dl"],
    "Artificial Intelligence": ["artificial intelligence", "ai"],
    "Natural Language Processing": ["natural language processing", "nlp"],
    "Data Science": ["data science"],
    "Data Analytics": ["data analytics", "data analysis"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "TensorFlow": ["tensorflow"],
    "PyTorch": ["pytorch"],
    "Scikit-learn": ["scikit-learn", "scikit learn", "sklearn"],
    "Power BI": ["power bi", "powerbi"],
    "Tableau": ["tableau"],
    "Excel": ["excel", "microsoft excel"],
    "Git": ["git"],
    "GitHub": ["github", "git hub"],
    "Docker": ["docker"],
    "Kubernetes": ["kubernetes", "k8s"],
    "AWS": ["aws", "amazon web services"],
    "Azure": ["azure", "microsoft azure"],
    "REST API": ["rest api", "restful api", "rest apis"],
    "Spring Boot": ["spring boot"],
    "Django": ["django"],
    "Flask": ["flask"],
    "Next.js": ["next.js", "nextjs"],
    "Redis": ["redis"],
    "Linux": ["linux"],
    "GraphQL": ["graphql"],
    "Jenkins": ["jenkins"],
    "Jira": ["jira"],
    "Selenium": ["selenium"],
    "Jest": ["jest"],
    "Postman": ["postman"],
    "Figma": ["figma"],
    "Firebase": ["firebase"],
    "Oracle": ["oracle database"],
    "SQLite": ["sqlite"],
    "Dart": ["dart"],
    "Flutter": ["flutter"],
    "Swift": ["swift"],
    "Kotlin": ["kotlin"],
    "R": ["r programming", "programming in r"],
    "MATLAB": ["matlab"]
};

// ==========================================
// 2. RESUME TEXT EXTRACTION
// ==========================================

async function extractResumeText(file) {
    const extension = path.extname(file.originalname).toLowerCase();

    if (extension === ".pdf") {
        const parser = new PDFParse({ data: file.buffer });

        try {
            const result = await parser.getText();
            return result.text || "";
        } finally {
            await parser.destroy();
        }
    }

    if (extension === ".docx") {
        const result = await mammoth.extractRawText({
            buffer: file.buffer
        });

        return result.value || "";
    }

    throw new Error("Unsupported resume format.");
}

// ==========================================
// 3. SKILL DETECTION
// ==========================================

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsTerm(text, term) {
    const pattern = new RegExp(
        `(^|[^a-z0-9])${escapeRegex(term.toLowerCase())}(?=$|[^a-z0-9])`,
        "i"
    );

    return pattern.test(text);
}

function extractSkills(text) {
    const normalizedText = text.toLowerCase();
    const detectedSkills = [];

    for (const [canonicalSkill, aliases] of Object.entries(skillAliases)) {
        let found = aliases.some(alias =>
            containsTerm(normalizedText, alias)
        );

        // C and Go require additional context to reduce false matches.
        if (canonicalSkill === "C") {
            found = found ||
                /(^|[\s,|•])C(?=$|[\s,|•])/m.test(text);
        }

        if (canonicalSkill === "Go") {
            found = found ||
                /(^|[\s,|•])Go(?=$|[\s,|•])/m.test(text);
        }

        if (found) {
            detectedSkills.push(canonicalSkill);
        }
    }

    return detectedSkills;
}

// ==========================================
// 4. JOB KEYWORD EXTRACTION
// ==========================================

const stopWords = new Set([
    // Common English words
    "the", "and", "for", "with", "from", "that", "this",
    "are", "you", "will", "have", "has", "our", "your",
    "their", "they", "who", "what", "when", "where",
    "which", "while", "into", "about", "using", "such",
    "also", "can", "should", "must", "not", "but",
    "all", "any", "a", "an", "to", "of", "in",
    "on", "at", "by", "as", "is", "be", "or", "we",
    "it", "its", "these", "those", "than", "then",
    "there", "here", "some", "more", "most", "other",

    // Generic job description words
    "work", "working", "candidate", "candidates",
    "role", "position", "company", "team",
    "responsibilities", "requirements", "required",
    "preferred", "skills", "experience", "knowledge",
    "ability", "strong", "good", "excellent",
    "looking", "seeking", "join", "including", "etc",
    "familiarity", "motivated", "developer",
    "freshers", "fresher", "full", "stack",
    "applicant", "opportunity", "qualification",
    "qualifications", "environment", "years",
    "year", "degree", "related", "relevant",
    "basic", "various", "multiple", "responsible",
    "ensure", "support", "help", "provide"
]);


const importantPhrases = [
    "problem solving",
    "communication skills",
    "software development",
    "object oriented programming",
    "data structures",
    "database management",
    "version control",
    "unit testing",
    "system design",
    "cloud computing",
    "web development",
    "frontend development",
    "backend development",
    "agile methodology",
    "api development",
    "team collaboration",
    "debugging",
    "analytical thinking",
    "responsive web applications",
    "user authentication",
    "crud operations",
    "automated testing",
    "reusable code",
    "application development"
];

const keywordVocabulary = [
    "testing",
    "deployment",
    "security",
    "authentication",
    "integration",
    "optimization",
    "maintenance",
    "troubleshooting",
    "documentation",
    "automation",
    "accessibility",
    "performance"
];


const keywordAliases = {
    "api development": [
        "developed rest apis",
        "developing rest apis",
        "creating rest apis",
        "created rest apis",
        "built rest apis",
        "building rest apis",
        "api creation"
    ],

    "frontend development": [
        "front end development",
        "front-end development",
        "ui development",
        "client-side development"
    ],

    "backend development": [
        "back end development",
        "back-end development",
        "server-side development"
    ],

    "object oriented programming": [
        "oop",
        "object-oriented programming"
    ],

    "agile methodology": [
        "agile development",
        "agile software development",
        "agile practices"
    ],

    "automated testing": [
        "test automation",
        "automated software testing",
        "automation testing"
    ],

    "reusable code": [
        "reusable components",
        "code reusability",
        "reusable modules"
    ],

    "responsive web applications": [
        "responsive web design",
        "mobile responsive applications",
        "responsive websites"
    ]
};


function normalizeKeywordText(text) {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9+#]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function keywordExists(text, keyword) {
    const normalizedText = normalizeKeywordText(text);
    const normalizedKeyword = normalizeKeywordText(keyword);

    return normalizedText.includes(` ${normalizedKeyword} `) ||
        normalizedText.startsWith(`${normalizedKeyword} `) ||
        normalizedText.endsWith(` ${normalizedKeyword}`) ||
        normalizedText === normalizedKeyword;
}


function keywordMatches(text, keyword) {
    // Check the original keyword first.
    if (keywordExists(text, keyword)) {
        return true;
    }

    // Check its approved alternative expressions.
    const aliases = keywordAliases[keyword] || [];

    return aliases.some(alias =>
        keywordExists(text, alias)
    );
}

function extractKeywords(text) {
    const keywords = [];

    // Detect meaningful multi-word job requirements.
    importantPhrases.forEach(phrase => {
        if (
            !stopWords.has(phrase) &&
            keywordExists(text, phrase)
        ) {
            keywords.push(phrase);
        }
    });

    // Detect selected meaningful individual job-related terms.
    keywordVocabulary.forEach(keyword => {
        if (
            !stopWords.has(keyword) &&
            keywordExists(text, keyword)
        ) {
            keywords.push(keyword);
        }
    });

    // Remove duplicate keywords.
    return [...new Set(keywords)];
}

// ==========================================
// 5. RESUME AND JOB MATCHING
// ==========================================

function analyzeMatch(resumeText, jobDescription) {
    const resumeSkills = extractSkills(resumeText);
    const requiredSkills = extractSkills(jobDescription);

    const matchedSkills = requiredSkills.filter(skill =>
        resumeSkills.includes(skill)
    );

    const missingSkills = requiredSkills.filter(skill =>
        !resumeSkills.includes(skill)
    );

    const skillAnalysisAvailable = requiredSkills.length > 0;

    const score = skillAnalysisAvailable
        ? Math.round(
            (matchedSkills.length / requiredSkills.length) * 100
        )
        : null;

    // Extract meaningful keywords from the job description.
    const jobKeywords = extractKeywords(jobDescription);

    // Compare normalized keywords against the resume.
    const matchedKeywords = jobKeywords.filter(keyword =>
        keywordMatches(resumeText, keyword)
    );

    const missingKeywords = jobKeywords.filter(keyword =>
        !keywordMatches(resumeText, keyword)
    );

    const keywordAnalysisAvailable = jobKeywords.length > 0;

    return {
        score,

        skillAnalysisAvailable,

        skillAnalysisMessage: skillAnalysisAvailable
            ? "Technical requirements were detected."
            : "Unable to identify technical skills in this job description. Check the description or add clearer technical requirements.",

        resumeSkills,
        requiredSkills,
        matchedSkills,
        missingSkills,

        jobKeywords,
        matchedKeywords,
        missingKeywords,
        keywordAnalysisAvailable
    };
}


// ==========================================
// 6. RESUME SECTION DETECTION
// ==========================================

function hasSectionHeading(text, patterns) {
    const lines = text
        .split(/\r?\n/)
        .map(line => line
            .trim()
            .toLowerCase()
            .replace(/[:\-–—]+$/, "")
            .trim()
        )
        .filter(Boolean);

    return lines.some(line =>
        patterns.some(pattern => pattern.test(line))
    );
}

// ==========================================
// 7. ATS READINESS ESTIMATE
// ==========================================

function calculateATSScore(resumeText, matchAnalysis) {
    const sectionChecks = {
        summary: hasSectionHeading(resumeText, [
            /^(professional\s+)?summary\s*:?$/,
            /^objective\s*:?$/
        ]),

        education: hasSectionHeading(resumeText, [
            /^education\s*:?$/,
            /^academic\s+background\s*:?$/,
            /^qualifications\s*:?$/
        ]),

        experience: hasSectionHeading(resumeText, [
            /^(professional\s+)?experience\s*:?$/,
            /^employment\s+history\s*:?$/,
            /^work\s+history\s*:?$/
        ]),

        skills: hasSectionHeading(resumeText, [
            /^(technical\s+)?skills\s*:?$/,
            /^core\s+competencies\s*:?$/
        ]),

        projects: hasSectionHeading(resumeText, [
            /^projects\s*:?$/,
            /^academic\s+projects\s*:?$/,
            /^project\s+experience\s*:?$/
        ])
    };

    // Structure: 20 points.
    const sectionScore =
        Object.values(sectionChecks).filter(Boolean).length * 4;

    // Contact information: 10 points.
    const hasEmail =
        /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(resumeText);

    const hasPhone =
        /(\+?\d[\d\s().-]{7,}\d)/.test(resumeText);

    const contactScore =
        (hasEmail ? 5 : 0) + (hasPhone ? 5 : 0);

    // Readability: 5 points.
    const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;

    const readabilityScore =
        wordCount >= 100 ? 5 :
        wordCount >= 50 ? 3 : 0;

    // Job-specific technical skill match: 35 points.
    const technicalSkillScore = matchAnalysis.skillAnalysisAvailable
        ? Math.round((matchAnalysis.score / 100) * 35)
        : null;

    // Job-specific keyword match: 30 points.
    const keywordScore = matchAnalysis.keywordAnalysisAvailable
        ? Math.round(
            (matchAnalysis.matchedKeywords.length /
            matchAnalysis.jobKeywords.length) * 30
        )
        : null;

    // Only include components that can actually be evaluated.
    let earnedPoints = sectionScore + contactScore + readabilityScore;
    let possiblePoints = 20 + 10 + 5;

    if (technicalSkillScore !== null) {
        earnedPoints += technicalSkillScore;
        possiblePoints += 35;
    }

    if (keywordScore !== null) {
        earnedPoints += keywordScore;
        possiblePoints += 30;
    }

    const totalScore = Math.round(
        (earnedPoints / possiblePoints) * 100
    );

    return {
        totalScore,

        breakdown: {
            technicalSkillScore:
                technicalSkillScore === null ? 0 : technicalSkillScore,
            keywordScore:
                keywordScore === null ? 0 : keywordScore,
            sectionScore,
            contactScore,
            readabilityScore
        },

        availability: {
            technicalSkillScore: technicalSkillScore !== null,
            keywordScore: keywordScore !== null
        },

        sectionChecks,
        wordCount
    };
}

// ==========================================
// 8. BULLET POINT IMPROVEMENTS
// ==========================================


function improveBulletPoints(resumeText) {
    const weakPhrases = [
        {
            phrase: "worked on",
            replacement: "Contributed to",
            reason: "Use a more specific description of your contribution."
        },
        {
            phrase: "responsible for",
            replacement: "Contributed to",
            reason: "Describe the actual task you performed instead of only stating your responsibility."
        },
        {
            phrase: "helped with",
            replacement: "Supported",
            reason: "Clarify the task or activity you supported."
        },
        {
            phrase: "assisted with",
            replacement: "Supported",
            reason: "Describe the specific contribution you made."
        },
        {
            phrase: "involved in",
            replacement: "Contributed to",
            reason: "Explain your actual involvement using a more direct description."
        },
        {
            phrase: "did work on",
            replacement: "Contributed to",
            reason: "Replace informal wording with a professional description."
        }
    ];

    const lines = resumeText
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => line.length > 20);

    const suggestions = [];
    const seen = new Set();

    lines.forEach(line => {
        const lowerLine = line.toLowerCase();

        const match = weakPhrases.find(item =>
            lowerLine.includes(item.phrase)
        );

        if (!match || seen.has(line)) return;

        const index = lowerLine.indexOf(match.phrase);

        const prefix = line.slice(0, index);

        const remainder = line
            .slice(index + match.phrase.length)
            .trim()
            .replace(/^[\s:,-]+/, "");

        if (!remainder) return;

        const suggestion =
            `${prefix}${match.replacement} ${remainder.charAt(0).toLowerCase()}${remainder.slice(1)}`;

        if (suggestion.toLowerCase() === line.toLowerCase()) {
            return;
        }

        suggestions.push({
            original: line,
            suggestion,
            reason: match.reason,
            needsVerification: true
        });

        seen.add(line);
    });

    return suggestions.slice(0, 10);
}


// ==========================================
// 9. MAIN CONTROLLER
// ==========================================

const analyzeResume = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload your resume."
            });
        }

        const { jobDescription } = req.body;

        if (
            typeof jobDescription !== "string" ||
            !jobDescription.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a job description."
            });
        }

        if (jobDescription.length > 20000) {
            return res.status(400).json({
                success: false,
                message: "Job description is too long."
            });
        }

        const resumeText = await extractResumeText(req.file);

        if (!resumeText.trim()) {
            return res.status(400).json({
                success: false,
                message: "No readable text found in the resume."
            });
        }

        const analysis = analyzeMatch(
            resumeText,
            jobDescription
        );

        const atsAnalysis = calculateATSScore(
            resumeText,
            analysis
        );

        const bulletSuggestions = improveBulletPoints(resumeText);

        return res.status(200).json({
            success: true,
            message: "Resume analysis completed successfully.",

            analysis: {
                ...analysis,
                atsAnalysis,
                bulletSuggestions
            }
        });

    } catch (error) {
        // Do not log resume contents or personal information.
        console.error("Resume Analyzer processing failed.");

        return res.status(500).json({
            success: false,
            message: "Unable to analyze this resume."
        });
    }
};

module.exports = { analyzeResume };
