import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
    },

    targetRole: {
      type: String,
      default: "",
      maxlength: 150,
    },

    jobDescription: {
      type: String,
      default: "",
    },

    atsScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    atsBreakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    aiAnalysis: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    learningRoadmap: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
  },
  { timestamps: true }
);

const Analysis =
  mongoose.models.Analysis ||
  mongoose.model("Analysis", analysisSchema);

export default Analysis;
