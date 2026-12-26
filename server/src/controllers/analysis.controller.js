import Resume from "../models/Resume.js";
import Analysis from "../models/Analysis.js";

import { generateAIResponse } from "../services/ai/aiClient.js";
import { buildResumeAnalysisPrompt } from "../services/ai/promptTemplates.js";
import { parseAIResponse } from "../services/ai/jsonValidator.js";

import { calculateATSScore } from "../services/scoring/scoringEngine.js";
import { buildLearningRoadmap } from "../services/roadmap/roadmapBuilder.js";

export const createAnalysis = async (req, res) => {
  try {
    const { resumeId } = req.params;

    const targetRole =
      typeof req.body.targetRole === "string"
        ? req.body.targetRole.trim().slice(0, 150)
        : "";

    const jobDescription =
      typeof req.body.jobDescription === "string"
        ? req.body.jobDescription.trim().slice(0, 12000)
        : "";

    const resume = await Resume.findOne({
      _id: resumeId,
      user: req.user.id,
      isActive: true,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    if (!resume.extractedText?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Resume text is empty",
      });
    }

    const prompt = buildResumeAnalysisPrompt(
      resume.extractedText,
      jobDescription,
      targetRole
    );

    const aiResponse = await generateAIResponse(prompt);
    const aiAnalysis = parseAIResponse(aiResponse);

    // NORMALIZE_RECOMMENDED_ROLES
    // Keep AI-generated role objects compatible with the frontend.
    if (Array.isArray(aiAnalysis.recommendedRoles)) {
      aiAnalysis.recommendedRoles = aiAnalysis.recommendedRoles.map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object") {
          const role = item.role || item.title || item.name || "Recommended role";
          const explanation = item.explanation || item.reason || "";
          return explanation ? `${role} - ${explanation}` : role;
        }
        return String(item ?? "");
      });
    }

    const atsResult = calculateATSScore(
      resume.extractedText,
      jobDescription,
      targetRole
    );

    // Validate AI output against detected candidate and target domains.
    const jobMatch = atsResult.breakdown?.jobMatch;
    const domainMismatch = jobMatch?.domainMatch === "mismatch";

    if (domainMismatch) {
      aiAnalysis.summary =
        `Your resume belongs to ${jobMatch.candidateDomain}, while your selected target belongs to ${jobMatch.targetDomain}. ATS resume quality is evaluated separately from career compatibility.`;

      // Suggest roles from the candidate's detected branch.
      aiAnalysis.recommendedRoles =
        (jobMatch.candidateSuggestedRoles || []).slice(0, 6);

      // These AI sections were generated for an incompatible target.
      aiAnalysis.recommendedProjects = [];
      aiAnalysis.gapAnalysis = [];
      aiAnalysis.learningRoadmap = [];
    }

    // Do not treat every missing JD keyword as a missing technical skill.
    // AI roadmap is preferred; fallback uses explicitly identified skill gaps.
    const aiRoadmap = aiAnalysis.learningRoadmap || [];

    const fallbackSkills = (aiAnalysis.gapAnalysis || [])
      .filter((gap) => gap.area && gap.gap)
      .map((gap) => gap.area);

    const learningRoadmap =
      domainMismatch
        ? []
        : aiRoadmap.length > 0
          ? aiRoadmap
          : buildLearningRoadmap(fallbackSkills);

    const analysis = await Analysis.create({
      user: req.user.id,
      resume: resume._id,
      targetRole,
      jobDescription,
      atsScore: atsResult.overallScore,
      atsBreakdown: atsResult.breakdown,
      aiAnalysis,
      learningRoadmap,
    });

    return res.status(201).json({
      success: true,
      message: "Resume analysis completed successfully",
      analysis,
    });
  } catch (error) {
    console.error("Analysis Controller Error:", error);

    return res.status(500).json({
      success: false,
      message: process.env.NODE_ENV === "production" ? "Resume analysis failed. Please try again." : `Analysis failed: ${error.message || error}`,
    });
  }
};


