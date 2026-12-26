const SECTION_PATTERNS = {
  education: /\b(education|qualification|academic|degree|university|college|school|coursework|academic background)\b/i,
  skills: /\b(skills|technical skills|soft skills|technologies|programming languages|core competencies|competencies|areas of expertise|professional skills)\b/i,
  experience: /\b(experience|employment|work history|internship|professional experience|career history|clinical experience|teaching experience|industrial experience|field experience)\b/i,
  projects: /\b(projects|personal projects|academic projects|research projects|case studies|portfolio|practical work|assignments)\b/i,
  summary: /\b(summary|objective|profile|about me|professional summary|career objective|personal statement)\b/i,
};

const ACTION_VERBS =
  /\b(developed|created|designed|implemented|managed|built|tested|improved|analyzed|automated|optimized|performed|led|resolved|maintained|delivered|configured|deployed|executed|documented|taught|trained|treated|assisted|audited|advised|operated|fabricated|drafted|researched|coordinated|negotiated|reconciled|diagnosed|supervised|planned|organized|evaluated|prepared|consulted|inspected|supported|presented|conducted|achieved|administered|calculated|produced|reviewed|facilitated)\b/gi;

const STOP_WORDS = new Set([
  "with","from","have","that","this","will","your","you","our",
  "their","they","them","for","and","the","are","was","were",
  "been","being","has","had","who","what","when","where","which",
  "while","about","into","onto","over","under","than","then",
  "also","such","must","should","would","could","can","may",
  "all","any","per","etc","able","work","working","role","team",
  "candidate","years","year","strong","good","excellent",
  "knowledge","skills","skill","experience","required","preferred",
  "responsibilities","responsibility","including","using","use",
  "used","ability","understanding","looking","seeking","responsible",
  "new","one","two","three","within","across","through"
]);

const DOMAIN_PROFILES = {
  software_it: {
    label: "Computer Science / IT",
    signals: ["computer science", "computer engineering", "information technology", "software engineering", "bca", "mca", "programming", "software development", "web development", "data structures", "database management", "computer applications"],
    roles: ["software engineer", "software developer", "web developer", "frontend developer", "backend developer", "full stack developer", "qa engineer", "test engineer", "data analyst", "data scientist", "devops engineer", "cyber security", "network engineer", "database administrator", "java developer", "java software engineer"],
    skills: ["programming", "java", "python", "javascript", "sql", "html", "css", "react", "node.js", "testing", "selenium", "automation testing", "api testing", "data structures", "git", "linux"]
  },
  civil: {
    label: "Civil Engineering",
    signals: ["civil engineering", "civil technology", "construction engineering", "structural engineering", "surveying", "quantity surveying"],
    roles: ["site engineer", "civil engineer", "structural engineer", "construction engineer", "quantity surveyor", "site supervisor", "planning engineer", "estimation engineer"],
    skills: ["autocad", "staad pro", "etabs", "revit", "surveying", "estimation", "quantity surveying", "site supervision", "construction", "structural design", "concrete technology", "building materials", "bar bending schedule"]
  },
  mechanical: {
    label: "Mechanical Engineering",
    signals: ["mechanical engineering", "automobile engineering", "production engineering", "manufacturing engineering", "mechatronics"],
    roles: ["mechanical engineer", "design engineer", "production engineer", "maintenance engineer", "automobile engineer", "manufacturing engineer", "hvac engineer"],
    skills: ["solidworks", "catia", "autocad", "ansys", "creo", "manufacturing", "thermodynamics", "fluid mechanics", "machine design", "production planning", "cnc", "quality control", "hvac"]
  },
  electrical: {
    label: "Electrical Engineering",
    signals: ["electrical engineering", "power engineering", "electrical and electronics engineering"],
    roles: ["electrical engineer", "power engineer", "electrical design engineer", "maintenance electrician", "control engineer"],
    skills: ["electrical machines", "power systems", "power electronics", "electrical wiring", "plc", "scada", "transformers", "motors", "autocad electrical", "switchgear", "electrical maintenance"]
  },
  electronics: {
    label: "Electronics / ECE",
    signals: ["electronics engineering", "electronics and communication", "communication engineering", "telecommunication", "vlsi", "embedded systems"],
    roles: ["electronics engineer", "embedded engineer", "vlsi engineer", "communication engineer", "hardware engineer", "telecom engineer"],
    skills: ["embedded c", "verilog", "vhdl", "microcontrollers", "microprocessors", "pcb design", "digital electronics", "analog electronics", "iot", "arduino", "matlab", "signal processing"]
  },
  chemical: {
    label: "Chemical Engineering",
    signals: ["chemical engineering", "petrochemical", "process engineering", "polymer engineering"],
    roles: ["chemical engineer", "process engineer", "production chemist", "quality control chemist"],
    skills: ["process design", "chemical process", "mass transfer", "heat transfer", "reaction engineering", "process safety", "chemical analysis", "quality control"]
  },
  commerce: {
    label: "Commerce / Accounting",
    signals: ["commerce", "bachelor of commerce", "b.com", "m.com", "accountancy", "accounting", "chartered accountancy"],
    roles: ["accountant", "accounts executive", "auditor", "tax consultant", "accounts officer", "bookkeeper"],
    skills: ["accounting", "bookkeeping", "gst", "tally", "taxation", "auditing", "balance sheet", "financial statements", "accounts payable", "accounts receivable", "reconciliation"]
  },
  finance: {
    label: "Finance / Banking",
    signals: ["finance", "financial management", "banking", "investment management", "financial services", "financial analysis", "financial modeling", "financial modelling", "financial statements", "financial reporting", "valuation", "risk analysis", "credit analysis", "financial analyst"],
    roles: ["financial analyst", "bank officer", "banking executive", "investment analyst", "credit analyst", "financial advisor"],
    skills: ["financial analysis", "financial modelling", "excel", "valuation", "risk management", "banking operations", "credit analysis", "portfolio management", "financial reporting"]
  },
  management: {
    label: "Management / HR",
    signals: ["business administration", "bba", "mba", "human resource management", "management studies"],
    roles: ["hr executive", "hr manager", "business analyst", "operations manager", "management trainee", "administrative officer"],
    skills: ["human resources", "recruitment", "employee relations", "payroll", "performance management", "business operations", "team management", "ms excel", "project management"]
  },
  marketing: {
    label: "Marketing / Sales",
    signals: ["marketing", "digital marketing", "sales management", "advertising", "brand management"],
    roles: ["marketing executive", "digital marketing executive", "sales executive", "brand manager", "seo specialist", "social media manager"],
    skills: ["seo", "sem", "social media marketing", "content marketing", "google analytics", "lead generation", "market research", "crm", "campaign management", "sales"]
  },
  healthcare: {
    label: "Healthcare / Medicine",
    signals: ["medicine", "medical", "mbbs", "doctor of medicine", "clinical medicine", "physician"],
    roles: ["medical officer", "medical doctor", "physician", "clinical officer", "medical practitioner", "medical laboratory technician", "lab technician", "laboratory technician", "healthcare administrator", "medical assistant"],
    skills: ["patient care", "clinical diagnosis", "medical records", "clinical examination", "patient assessment", "medical procedures"]
  },
  nursing: {
    label: "Nursing",
    signals: ["nursing", "b.sc nursing", "gnm", "auxiliary nursing", "nurse"],
    roles: ["staff nurse", "nursing officer", "clinical nurse", "registered nurse", "nurse"],
    skills: ["patient care", "nursing procedures", "medication administration", "vital signs", "infection control", "patient monitoring", "clinical documentation"]
  },
  pharmacy: {
    label: "Pharmacy",
    signals: ["pharmacy", "pharmaceutical", "b.pharm", "m.pharm", "d.pharm"],
    roles: ["pharmacist", "clinical pharmacist", "drug safety associate", "pharmaceutical analyst"],
    skills: ["pharmacology", "pharmaceutics", "drug dispensing", "medication review", "pharmaceutical analysis", "drug interactions", "quality assurance"]
  },
  education: {
    label: "Education / Teaching",
    signals: ["education", "b.ed", "m.ed", "teacher training", "teaching", "educational studies"],
    roles: ["teacher", "school teacher", "lecturer", "professor", "tutor", "academic coordinator"],
    skills: ["lesson planning", "classroom management", "curriculum development", "student assessment", "teaching methodology", "educational technology"]
  },
  law: {
    label: "Law",
    signals: ["law", "llb", "llm", "legal studies", "jurisprudence"],
    roles: ["lawyer", "advocate", "legal advisor", "legal associate", "legal officer"],
    skills: ["legal research", "case analysis", "legal drafting", "litigation", "contract review", "legal documentation", "compliance"]
  },
  architecture: {
    label: "Architecture / Design",
    signals: ["architecture", "architectural design", "interior design", "b.arch", "landscape architecture"],
    roles: ["architect", "interior designer", "architectural designer", "urban planner"],
    skills: ["autocad", "revit", "sketchup", "3ds max", "building design", "space planning", "architectural drawing", "rendering"]
  },
  agriculture: {
    label: "Agriculture",
    signals: ["agriculture", "agricultural science", "agronomy", "horticulture", "forestry", "b.sc agriculture"],
    roles: ["agriculture officer", "agronomist", "agricultural engineer", "farm manager", "horticulture officer"],
    skills: ["crop production", "soil science", "agronomy", "irrigation", "plant pathology", "pest management", "farm management"]
  },
  hospitality: {
    label: "Hospitality / Tourism",
    signals: ["hotel management", "hospitality", "tourism management", "culinary arts"],
    roles: ["hotel manager", "chef", "front office executive", "guest relations executive", "travel consultant"],
    skills: ["guest relations", "front office", "food safety", "housekeeping", "reservation management", "food production", "customer service"]
  },
  science: {
    label: "Science / Research",
    signals: ["physics", "chemistry", "mathematics", "biology", "biotechnology", "microbiology", "biochemistry", "b.sc", "m.sc", "research science"],
    roles: ["research assistant", "lab technician", "laboratory analyst", "research scientist", "scientific officer"],
    skills: ["laboratory techniques", "research methodology", "data analysis", "scientific writing", "laboratory safety", "experimental design", "statistical analysis"]
  },
  media: {
    label: "Media / Arts",
    signals: ["journalism", "mass communication", "media studies", "fine arts", "graphic design", "animation", "film production"],
    roles: ["journalist", "graphic designer", "video editor", "content writer", "media executive", "animator"],
    skills: ["content writing", "adobe photoshop", "illustrator", "premiere pro", "video editing", "graphic design", "storytelling", "media production"]
  }
};

const ROLE_SKILL_PROFILES = {
  cyber_security: {
    domain: "software_it",
    roles: ["cyber security", "cybersecurity", "security analyst", "information security analyst", "soc analyst", "penetration tester"],
    skills: ["network security", "information security", "cybersecurity", "penetration testing", "vulnerability assessment", "siem", "firewalls", "wireshark", "nmap", "linux", "owasp", "burp suite", "cryptography", "incident response"]
  },
  qa_testing: {
    domain: "software_it",
    roles: ["qa engineer", "quality assurance engineer", "software tester", "test engineer", "manual tester", "automation tester"],
    skills: ["manual testing", "automation testing", "selenium", "java", "test cases", "test plan", "bug tracking", "jira", "api testing", "postman", "sql", "regression testing", "smoke testing", "performance testing"]
  },
  full_stack: {
    domain: "software_it",
    roles: ["full stack developer", "fullstack developer", "web developer"],
    skills: ["html", "css", "javascript", "react", "node.js", "express.js", "mongodb", "sql", "rest api", "git", "github", "typescript", "authentication", "deployment"]
  },
  frontend: {
    domain: "software_it",
    roles: ["frontend developer", "front end developer", "ui developer"],
    skills: ["html", "css", "javascript", "react", "typescript", "responsive design", "tailwind css", "bootstrap", "git", "api integration", "figma"]
  },
  backend: {
    domain: "software_it",
    roles: ["backend developer", "back end developer"],
    skills: ["java", "python", "node.js", "express.js", "sql", "mongodb", "rest api", "authentication", "database design", "git", "api development"]
  },
  data_analyst: {
    domain: "software_it",
    roles: ["data analyst", "business intelligence analyst", "bi analyst"],
    skills: ["sql", "excel", "python", "power bi", "tableau", "data visualization", "data cleaning", "statistics", "dashboard", "data analysis"]
  },
  java_developer: {
    domain: "software_it",
    roles: ["java developer", "java software engineer"],
    skills: ["java", "oops", "collections", "multithreading", "spring boot", "hibernate", "sql", "rest api", "maven", "git", "junit"]
  },
  devops: {
    domain: "software_it",
    roles: ["devops engineer", "cloud engineer"],
    skills: ["linux", "git", "docker", "kubernetes", "jenkins", "ci cd", "aws", "azure", "terraform", "monitoring", "shell scripting"]
  },
  civil_site_engineer: {
    domain: "civil",
    roles: ["site engineer", "civil site engineer", "site supervisor"],
    skills: ["site supervision", "construction management", "autocad", "surveying", "quantity surveying", "estimation", "bar bending schedule", "concrete technology", "building materials", "safety management", "施工", "billing"]
  },
  civil_design: {
    domain: "civil",
    roles: ["civil engineer", "structural engineer", "structural design engineer", "planning engineer", "quantity surveyor"],
    skills: ["autocad", "staad pro", "etabs", "revit", "structural analysis", "structural design", "quantity surveying", "estimation", "surveying", "construction planning"]
  },
  mechanical_design: {
    domain: "mechanical",
    roles: ["mechanical design engineer", "design engineer"],
    skills: ["solidworks", "catia", "creo", "autocad", "ansys", "machine design", "engineering drawing", "gd&t", "material selection", "manufacturing"]
  },
  mechanical_production: {
    domain: "mechanical",
    roles: ["production engineer", "manufacturing engineer", "maintenance engineer", "automobile engineer", "hvac engineer"],
    skills: ["manufacturing", "production planning", "cnc", "quality control", "thermodynamics", "fluid mechanics", "machine design", "maintenance", "hvac", "solidworks"]
  },
  electrical_engineer: {
    domain: "electrical",
    roles: ["electrical engineer", "electrical design engineer", "power engineer", "control engineer"],
    skills: ["electrical machines", "power systems", "power electronics", "transformers", "motors", "plc", "scada", "switchgear", "electrical wiring", "electrical maintenance", "autocad electrical"]
  },
  electronics_engineer: {
    domain: "electronics",
    roles: ["electronics engineer", "embedded engineer", "vlsi engineer", "hardware engineer", "telecom engineer", "communication engineer"],
    skills: ["embedded c", "verilog", "vhdl", "microcontrollers", "microprocessors", "pcb design", "digital electronics", "analog electronics", "iot", "matlab", "signal processing"]
  },
  chemical_engineer: {
    domain: "chemical",
    roles: ["chemical engineer", "process engineer", "quality control chemist"],
    skills: ["process engineering", "chemical processes", "thermodynamics", "mass transfer", "heat transfer", "reaction engineering", "process safety", "quality control", "laboratory testing"]
  },
  accounting: {
    domain: "commerce",
    roles: ["accountant", "accounts executive", "accounting executive", "auditor", "tax consultant"],
    skills: ["accounting", "bookkeeping", "tally", "gst", "taxation", "auditing", "balance sheet", "financial statements", "accounts payable", "accounts receivable", "reconciliation", "excel"]
  },
  finance_analyst: {
    domain: "finance",
    roles: ["financial analyst", "finance analyst", "investment analyst", "credit analyst"],
    skills: ["financial analysis", "financial modeling", "excel", "accounting", "budgeting", "forecasting", "financial statements", "valuation", "risk analysis", "reporting"]
  },
  management_hr: {
    domain: "management",
    roles: ["hr manager", "hr executive", "human resource executive", "operations manager", "business analyst"],
    skills: ["recruitment", "talent acquisition", "employee relations", "hr operations", "payroll", "performance management", "communication", "excel", "business operations", "reporting"]
  },
  marketing: {
    domain: "marketing",
    roles: ["marketing executive", "digital marketing executive", "seo analyst", "social media manager", "brand manager"],
    skills: ["digital marketing", "seo", "sem", "social media marketing", "content marketing", "google analytics", "campaign management", "market research", "lead generation", "email marketing"]
  },
  healthcare: {
    domain: "healthcare",
    roles: ["medical laboratory technician", "lab technician", "healthcare administrator", "medical assistant"],
    skills: ["patient care", "medical terminology", "clinical documentation", "laboratory procedures", "medical records", "infection control", "healthcare operations"]
  },
  nursing: {
    domain: "nursing",
    roles: ["nurse", "staff nurse", "registered nurse", "nursing officer"],
    skills: ["patient care", "clinical assessment", "medication administration", "nursing procedures", "vital signs", "infection control", "emergency care", "patient monitoring"]
  },
  pharmacy: {
    domain: "pharmacy",
    roles: ["pharmacist", "clinical pharmacist", "pharmacy assistant"],
    skills: ["pharmacology", "pharmaceutics", "drug interactions", "dispensing", "prescription handling", "pharmaceutical calculations", "drug safety", "patient counseling"]
  },
  education: {
    domain: "education",
    roles: ["teacher", "school teacher", "lecturer", "assistant professor", "academic counselor"],
    skills: ["lesson planning", "classroom management", "curriculum development", "student assessment", "subject knowledge", "teaching methodology", "communication", "educational technology"]
  },
  law: {
    domain: "law",
    roles: ["lawyer", "legal advisor", "legal associate", "legal consultant"],
    skills: ["legal research", "case analysis", "legal drafting", "contract review", "litigation", "compliance", "documentation", "client counseling"]
  },
  architecture: {
    domain: "architecture",
    roles: ["architect", "architectural designer", "interior designer"],
    skills: ["autocad", "revit", "sketchup", "3d modeling", "architectural design", "space planning", "building codes", "construction drawings", "rendering"]
  },
  agriculture: {
    domain: "agriculture",
    roles: ["agriculture officer", "agronomist", "agricultural engineer", "farm manager"],
    skills: ["crop production", "soil science", "agronomy", "irrigation", "plant pathology", "agricultural economics", "farm management", "pest management"]
  },
  hospitality: {
    domain: "hospitality",
    roles: ["hotel manager", "front office executive", "hospitality executive", "food service manager"],
    skills: ["guest relations", "front office operations", "hotel operations", "reservation management", "customer service", "housekeeping", "food and beverage service", "hospitality management"]
  },
  science: {
    domain: "science",
    roles: ["research assistant", "research scientist", "laboratory analyst", "scientist"],
    skills: ["research methodology", "laboratory techniques", "data analysis", "experimental design", "scientific writing", "documentation", "statistics", "quality control"]
  },
  media: {
    domain: "media",
    roles: ["journalist", "content writer", "reporter", "video editor", "media executive"],
    skills: ["content writing", "editing", "research", "storytelling", "journalism", "video editing", "communication", "fact checking", "social media"]
  },};
const normalize = (text = "") =>
  String(text).toLowerCase().replace(/[^a-z0-9+#.\s]/g, " ").replace(/\s+/g, " ").trim();

const extractKeywords = (text = "") => {
  const matches = normalize(text).match(/[a-z][a-z0-9+#.]*/g) || [];
  return [...new Set(matches.filter(word =>
    word.length > 2 && !STOP_WORDS.has(word) && !/^\d+$/.test(word)
  ))];
};

const percentage = (matched, total) =>
  total ? Math.round((matched / total) * 100) : 0;

const containsTerm = (text, term) => {
  const clean = value =>
    normalize(value)
      .replace(/[^\w+#\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const source = ` ${clean(text)} `;
  const needle = ` ${clean(term)} `;

  return source.includes(needle);
};

const detectDomain = (text = "", useRoles = false) => {
  const source = normalize(text);
  if (!source) return null;

  let best = null;
  let bestScore = 0;

  for (const [key, profile] of Object.entries(DOMAIN_PROFILES)) {
    const terms = useRoles ? profile.roles : profile.signals;
    let score = 0;

    for (const term of terms) {
      if (containsTerm(source, term)) {
        score += term.includes(" ") ? 3 : 2;
      }
    }

    if (score > bestScore) {
      best = { key, label: profile.label, score };
      bestScore = score;
    }
  }

  return bestScore > 0 ? best : null;
};

const calculateRoleMatch = (resumeText, targetRole = "", jobDescription = "") => {
  const cleanRole = String(targetRole || "").trim();
  const cleanJD = String(jobDescription || "").trim();
  const targetText = `${cleanRole} ${cleanJD}`.trim();

  const candidateDomain = detectDomain(resumeText, false);

  // If a role is supplied, use that role.
  // If role is blank, use JD domain or the resume's own branch.
  const targetDomain = cleanRole
    ? (
        detectDomain(cleanRole, true) ||
        detectDomain(targetText, true) ||
        detectDomain(cleanJD, false)
      )
    : (
        detectDomain(cleanJD, true) ||
        detectDomain(cleanJD, false) ||
        candidateDomain
      );

  // Never invent a score when neither role nor candidate branch is identifiable.
  if (!targetDomain) {
    return {
      score: 0,
      candidateDomain: candidateDomain?.label || "Not identified",
      targetDomain: "Not identified",
      domainMatch: "branch_not_detected",
      domainMismatch: false,
      compatibilityWarning:
        "Branch or target profession could not be identified. Add your degree, branch or a clear target job role to enable accurate verification.",
      matchedKeywords: [],
      missingKeywords: [],
      totalKeywords: 0,
      matchedCount: 0,
      missingCount: 0,
      matchBasis: "unidentified"
    };
  }

  const resume = normalize(resumeText);
  const profile = DOMAIN_PROFILES[targetDomain.key];

  // Verify only skills from the selected role's detected branch.
  const selectedRoleProfile = Object.values(ROLE_SKILL_PROFILES).find(
    roleProfile =>
      roleProfile.domain === targetDomain.key &&
      roleProfile.roles.some(role => containsTerm(targetText, role))
  );

  const requiredSkills = selectedRoleProfile?.skills || profile?.skills || [];
  const matchedKeywords = [];
  const missingKeywords = [];

  for (const skill of requiredSkills) {
    if (containsTerm(resume, skill)) {
      matchedKeywords.push(skill);
    } else {
      missingKeywords.push(skill);
    }
  }

  let score = percentage(matchedKeywords.length, requiredSkills.length);
  let domainMatch = "unknown";
  let compatibilityWarning = "";

  if (candidateDomain && candidateDomain.key === targetDomain.key) {
    domainMatch = "matched";
  } else if (candidateDomain && candidateDomain.key !== targetDomain.key) {
    domainMatch = "mismatch";
    score = Math.min(score, 15);
    compatibilityWarning =
      `Domain mismatch: Resume indicates ${candidateDomain.label}, while the target belongs to ${targetDomain.label}. The role match score is capped because relevant domain evidence was not found.`;
  } else {
    domainMatch = "insufficient_evidence";
    score = Math.min(score, 35);
    compatibilityWarning =
      "Candidate branch could not be confidently identified. Add clear education, specialization or relevant experience details.";
  }

  return {
    score,
    candidateDomain: candidateDomain?.label || "Not identified",
    targetDomain: targetDomain.label,
    candidateSuggestedRoles: candidateDomain
      ? (DOMAIN_PROFILES[candidateDomain.key]?.roles || [])
      : [],
    domainMatch,
    domainMismatch: domainMatch === "mismatch",
    compatibilityWarning,
    matchedKeywords,
    missingKeywords,
    totalKeywords: requiredSkills.length,
    matchedCount: matchedKeywords.length,
    missingCount: missingKeywords.length,
    matchBasis: cleanRole
      ? "selected_role_and_branch"
      : cleanJD
        ? "job_description_and_branch"
        : "resume_branch"
  };
};

export const calculateATSScore = (
  resumeText,
  jobDescription = "",
  targetRole = ""
) => {
  if (!resumeText || typeof resumeText !== "string") {
    throw new Error("Valid resume text is required");
  }

  const originalText = resumeText.trim();
  const text = normalize(originalText);
  const words = text.split(/\s+/).filter(Boolean);

  const foundSections = Object.keys(SECTION_PATTERNS).filter(section =>
    SECTION_PATTERNS[section].test(originalText)
  );

  const sectionScore = Math.round((foundSections.length / 5) * 25);

  const hasEmail = /[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}/.test(originalText);
  const hasPhone = /(\+?\d[\d\s-]{8,}\d)/.test(originalText);
  const contactScore = hasEmail && hasPhone ? 10 : hasEmail || hasPhone ? 6 : 0;

  let contentScore = 0;
  if (words.length >= 250 && words.length <= 900) contentScore = 15;
  else if (words.length >= 150 && words.length < 250) contentScore = 12;
  else if (words.length > 900 && words.length <= 1200) contentScore = 12;
  else if (words.length >= 80) contentScore = 7;

  const actionMatches = originalText.match(ACTION_VERBS) || [];
  const actionScore = Math.min(actionMatches.length * 2, 15);

  const resumeKeywords = new Set(extractKeywords(originalText));
  const measurableResults =
    originalText.match(/\b\d+(\.\d+)?\s*(%|percent|users|clients|projects|hours|days|months|years)?\b/gi) || [];

  const hasSkillsSection = SECTION_PATTERNS.skills.test(originalText);
  const hasProjectSection = SECTION_PATTERNS.projects.test(originalText);

  // ATS quality is independent of target-role compatibility.
  const evidenceScore =
    (hasSkillsSection ? 12 : 0) +
    (hasProjectSection ? 8 : 0) +
    Math.min(measurableResults.length * 3, 8) +
    Math.min(resumeKeywords.size / 10, 7);

  const keywordScore = Math.min(35, Math.round(evidenceScore));

  const overallScore = Math.max(0, Math.min(
    100,
    sectionScore + contactScore + contentScore + actionScore + keywordScore
  ));

  const roleMatch = calculateRoleMatch(
    originalText,
    targetRole,
    jobDescription
  );

  // Keep the existing frontend-compatible jobMatch structure.
  const jobMatch = roleMatch ? {
    ...roleMatch,
    score: roleMatch.score
  } : null;

  return {
    overallScore,
    breakdown: {
      sections: sectionScore,
      contact: contactScore,
      content: contentScore,
      actionVerbs: actionScore,
      keywords: keywordScore,
      jobMatch,
      roleMatch
    },
    foundSections,
    matchedKeywords: roleMatch?.matchedKeywords || [],
    missingKeywords: roleMatch?.missingKeywords || [],
    totalWords: words.length,
    hasJobDescription: Boolean(jobDescription.trim()),
    hasTargetRole: Boolean(targetRole.trim())
  };
};


