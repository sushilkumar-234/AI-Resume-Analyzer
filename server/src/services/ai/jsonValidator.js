export const parseAIResponse = (response) => {
  try {
    if (!response || typeof response !== "string") {
      throw new Error("Invalid AI response");
    }

    const cleanedResponse = response
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const data = JSON.parse(cleanedResponse);

    if (
      typeof data.overallScore !== "number" ||
      data.overallScore < 0 ||
      data.overallScore > 100
    ) {
      throw new Error("Invalid overall score");
    }

    const requiredArrays = [
      "strengths",
      "weaknesses",
      "missingKeywords",
      "technicalSkills",
      "softSkills",
      "improvements",
      "recommendedRoles",
      "learningRoadmap",
    ];

    for (const field of requiredArrays) {
      if (!Array.isArray(data[field])) {
        throw new Error("Invalid or missing field: " + field);
      }
    }

    if (typeof data.summary !== "string") {
      throw new Error("Invalid summary");
    }

    if (!Array.isArray(data.gapAnalysis)) data.gapAnalysis = [];
    if (!Array.isArray(data.recommendedProjects)) {
      data.recommendedProjects = [];
    }

    data.gapAnalysis = data.gapAnalysis.filter(
      (item) => item && typeof item === "object"
    );

    data.recommendedProjects = data.recommendedProjects.filter(
      (item) => item && typeof item === "object"
    );

    data.learningRoadmap = data.learningRoadmap.filter(
      (item) => item && typeof item === "object"
    );

    return data;
  } catch (error) {
    console.error("AI JSON Validation Error:", error.message);
    throw new Error("AI returned an invalid response format");
  }
};
