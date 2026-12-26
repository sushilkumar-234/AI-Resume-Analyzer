import { calculateATSScore } from "./server/src/services/scoring/scoringEngine.js";

const tests = [
  {
    name: "CSE -> Site Engineer",
    resume: "B.Tech Computer Science and Engineering. Skills: Java, Python, JavaScript, React, Node.js, SQL. Projects: Full Stack Web Development.",
    role: "Site Engineer"
  },
  {
    name: "Civil -> Site Engineer",
    resume: "B.Tech Civil Engineering. Skills: AutoCAD, Surveying, Estimation, Quantity Surveying, Site Supervision, Construction. Projects: Building Construction.",
    role: "Site Engineer"
  },
  {
    name: "Mechanical -> Design Engineer",
    resume: "B.Tech Mechanical Engineering. Skills: SolidWorks, CATIA, AutoCAD, ANSYS, Machine Design, Thermodynamics. Projects: Mechanical Design.",
    role: "Design Engineer"
  },
  {
    name: "Electrical -> Electrical Engineer",
    resume: "B.Tech Electrical Engineering. Skills: Electrical Machines, Power Systems, PLC, SCADA, Transformers, Power Electronics.",
    role: "Electrical Engineer"
  },
  {
    name: "B.Com -> Accountant",
    resume: "Bachelor of Commerce B.Com. Skills: Accounting, GST, Tally, Bookkeeping, Taxation, Auditing.",
    role: "Accountant"
  }
];

for (const test of tests) {
  const result = calculateATSScore(test.resume, "", test.role);
  const match = result.breakdown.jobMatch;

  console.log("\n================================");
  console.log(test.name);
  console.log({
    score: match.score,
    candidateDomain: match.candidateDomain,
    targetDomain: match.targetDomain,
    domainMatch: match.domainMatch,
    warning: match.compatibilityWarning,
    matchedKeywords: match.matchedKeywords,
    missingKeywords: match.missingKeywords
  });
}
