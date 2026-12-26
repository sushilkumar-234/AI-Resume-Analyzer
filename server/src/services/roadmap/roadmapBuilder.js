const ROADMAP_RESOURCES = {
  java: ["Oracle Java Tutorials", "GeeksforGeeks Java"],
  javascript: ["MDN JavaScript Guide", "JavaScript.info"],
  sql: ["SQLBolt", "W3Schools SQL"],
  selenium: ["Selenium Official Documentation"],
  testing: ["ISTQB Foundation Learning Resources"],
  python: ["Python Official Documentation"],
  react: ["React Official Documentation"],
  nodejs: ["Node.js Official Documentation"],
  api: ["Postman Learning Center"],
  dsa: ["LeetCode", "GeeksforGeeks DSA"],
};

const getResources = (skill) => {
  const key = skill.toLowerCase();

  for (const [topic, resources] of Object.entries(ROADMAP_RESOURCES)) {
    if (key.includes(topic)) {
      return resources;
    }
  }

  return [
    `${skill} Official Documentation`,
    `Learn ${skill} through practical projects`,
  ];
};

export const buildLearningRoadmap = (missingSkills = []) => {
  if (!Array.isArray(missingSkills)) {
    throw new Error("Missing skills must be an array");
  }

  const uniqueSkills = [
    ...new Set(
      missingSkills
        .filter((skill) => typeof skill === "string" && skill.trim())
        .map((skill) => skill.trim())
    ),
  ];

  return uniqueSkills.map((skill, index) => ({
    skill,
    priority: index < 3 ? "High" : "Medium",
    duration: "2-3 Weeks",
    resources: getResources(skill),
    projectTask: `Build a practical project using ${skill}`,
  }));
};