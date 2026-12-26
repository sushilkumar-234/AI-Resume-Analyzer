import Resume from "../models/Resume.js";
import Analysis from "../models/Analysis.js";
import { extractResumeText } from "../services/parser/textExtractor.js";

// UPLOAD RESUME
export const uploadResumeController = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a resume",
      });
    }

    // Extract text from PDF/DOCX
    const extractedData = await extractResumeText(req.file);

    // Save resume in MongoDB
    const resume = await Resume.create({
      user: req.user.id,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      extractedText: extractedData.text,
    });

    return res.status(201).json({
      success: true,
      message: "Resume uploaded and parsed successfully",
      data: {
        resumeId: resume._id,
        originalName: resume.originalName,
        fileSize: resume.fileSize,
        mimeType: resume.mimeType,
        extractedText: resume.extractedText,
        createdAt: resume.createdAt,
      },
    });

  } catch (error) {
    console.error("Resume Upload Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Resume upload failed",
    });
  }
};


// GET USER RESUMES
export const getMyResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({
      user: req.user.id,
      isActive: true,
    })
      .select("-extractedText")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: resumes.length,
      data: resumes,
    });

  } catch (error) {
    console.error("Fetch Resume Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch resumes",
    });
  }
};

// DELETE RESUME AND ITS ANALYSIS HISTORY
export const deleteMyResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.resumeId,
      user: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found.",
      });
    }

    await Analysis.deleteMany({
      resume: resume._id,
      user: req.user.id,
    });

    await Resume.deleteOne({
      _id: resume._id,
      user: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Resume and analysis history deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Resume Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete resume.",
    });
  }
};
