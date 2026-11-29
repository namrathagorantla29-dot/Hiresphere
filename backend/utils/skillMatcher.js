
const skillAliases = {
    js: "javascript",
    nodejs: "node.js",
    reactjs: "react",
    "react.js": "react",
    angularjs: "angular",
    vue: "vue.js",
    postgres: "postgresql",
    sklearn: "scikit-learn",
    "scikit learn": "scikit-learn",
    express: "express.js",
    tailwind: "tailwind css"
};

function normalizeSkill(skill) {
    const normalized = String(skill).trim().toLowerCase();
    return skillAliases[normalized] || normalized;
}

const relatedSkills = {
    javascript: ["react", "angular", "vue.js", "node.js"],
    "node.js": ["express.js"],
    sql: ["mysql", "postgresql"],
    nosql: ["mongodb"],
    "machine learning": ["scikit-learn"]
};

function getSkillMatchScore(candidateSkills, requiredSkill) {
    const required = normalizeSkill(requiredSkill);

    if (candidateSkills.has(required)) {
        return 1;
    }

    for (const [mainSkill, related] of Object.entries(relatedSkills)) {
        if (
            required === mainSkill &&
            related.some(skill => candidateSkills.has(skill))
        ) {
            return 0.5;
        }

        if (
            related.includes(required) &&
            candidateSkills.has(mainSkill)
        ) {
            return 0.5;
        }
    }

    return 0;
}

function calculateSkillMatch(candidateSkills, requiredSkills) {
    const candidateSkillSet = new Set(
        candidateSkills.map(normalizeSkill)
    );

    let totalScore = 0;

    const matchedSkills = [];
    const partiallyMatchedSkills = [];
    const missingSkills = [];

    requiredSkills.forEach(skill => {
        const score = getSkillMatchScore(candidateSkillSet, skill);

        totalScore += score;

        if (score === 1) {
            matchedSkills.push(skill);
        } else if (score === 0.5) {
            partiallyMatchedSkills.push(skill);
        } else {
            missingSkills.push(skill);
        }
    });

    const matchPercentage = requiredSkills.length > 0
        ? Math.round((totalScore / requiredSkills.length) * 100)
        : 0;

    return {
        matchedSkills,
        partiallyMatchedSkills,
        missingSkills,
        matchPercentage
    };
}

module.exports = {
    normalizeSkill,
    getSkillMatchScore,
    calculateSkillMatch
};
