import AnimationMode from "./components/AnimationMode.jsx";
import Circuit3D from "./components/Circuit3D.jsx";
import MouseFollow3D from "./components/MouseFollow3D.jsx";
import SectionAnimations from "./components/SectionAnimations.jsx";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";

import {
  BrainCircuit,
  FileCheck,
  ScanSearch,
  Activity,
  Gauge,
  Crosshair,
  Tags,
  Code2,
  Users,
  FolderKanban,
  Search,
  ClipboardCheck,
  Award,
  FileText,
  ShieldCheck,
  Target,
  Zap,
  UploadCloud,
  LogIn,
  UserPlus,
  LogOut,
  LayoutDashboard,
  History,
  BarChart3,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  LockKeyhole,

  Lightbulb,
  Mail,
  ArrowRight,
  RefreshCw,
  Trash2,
  GraduationCap,
  BriefcaseBusiness,
  TrendingUp,
  Menu,
  X,
  House,
} from "lucide-react";

import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "https://ai-resume-analyzer-api-tksx.onrender.com/api/v1";

const api = axios.create({
  baseURL: API_URL
});

const getToken = () => localStorage.getItem("token");

const authConfig = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`
  }
});

function AnimatedNumber({ value = 0, suffix = "" }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    let startTime = null;
    let frameId;

    const update = (timestamp) => {
      if (!startTime) startTime = timestamp;

      const progress = Math.min((timestamp - startTime) / 1200, 1);
      const eased = 1 - Math.pow(1 - progress, 4);

      setDisplayValue(Math.round(target * eased));

      if (progress < 1) {
        frameId = requestAnimationFrame(update);
      }
    };

    frameId = requestAnimationFrame(update);

    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <>{displayValue}{suffix}</>;
}
function App() {
  const [page, setPage] = useState("landing");
const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [file, setFile] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);

  const [jobDescription, setJobDescription] = useState("");
  const [targetRole, setTargetRole] = useState("");

  const [analysis, setAnalysis] = useState(null);

  const [loading, setLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisElapsed, setAnalysisElapsed] = useState(0);
  const [deletingResumeId, setDeletingResumeId] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [mobileMenu, setMobileMenu] = useState(false);

  // Animations temporarily disabled to prevent focus loss in form fields.
  useEffect(() => {
    return undefined;
  }, [page]);

  useEffect(() => {
    if (!analysisLoading) return;

    const timer = setInterval(() => {
      setAnalysisElapsed((seconds) => seconds + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [analysisLoading]);

  // MESSAGE HANDLER
  const notify = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // NAVIGATION
  const navigate = (nextPage) => {
    setMessage("");
    setPage(nextPage);
    setMobileMenu(false);
  };

  // LOAD RESUME HISTORY
  const loadResumes = async () => {
    if (!getToken()) return;

    setHistoryLoading(true);

    try {
      const response = await api.get(
        "/resumes",
        authConfig()
      );

      setResumes(response.data.data || []);

    } catch (error) {
      notify(
        error.response?.data?.message ||
        "Unable to load resume history",
        "error"
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (user && getToken()) {
      loadResumes();
    }
  }, [user]);

  // AUTHENTICATION
  const handleAuth = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const endpoint =
        page === "login"
          ? "/auth/login"
          : "/auth/signup";

      const payload =
        page === "login"
          ? { email, password }
          : { name, email, password };

      const response = await api.post(
        endpoint,
        payload
      );

      const { token, user: loggedUser } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem(
        "user",
        JSON.stringify(loggedUser)
      );

      setUser(loggedUser);

      setName("");
      setEmail("");
      setPassword("");

      setPage("home");

      notify(response.data.message);

    } catch (error) {
      const status = error.response?.status;
      const serverMessage = error.response?.data?.message;

      let errorMessage = serverMessage || "Login failed. Please try again.";

      if (!error.response) {
        errorMessage = "Backend server is not responding. Check that the server is running on port 5000.";
      } else if (status === 401) {
        errorMessage = "Invalid email or password. Please check your credentials.";
      } else if (status === 404) {
        errorMessage = "Login API not found. Check backend routes.";
      } else if (status >= 500) {
        errorMessage = serverMessage || "Backend server error. Check database connection and server terminal.";
      }

      notify(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setResumes([]);
    setAnalysis(null);
    setSelectedResume(null);

    setPage("home");

    notify("You have logged out successfully.");
  };

  // HOME: logout and return to public landing page
  const handleHome = () => {
    if (user) {
      handleLogout();
    } else {
      navigate("landing");
    }
  };

  // FORGOT PASSWORD - SEND OTP
  const handleForgotPassword = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await api.post(
        "/auth/forgot-password",
        { email }
      );

      notify(response.data.message);

      setPage("verify-otp");

    } catch (error) {
      notify(
        error.response?.data?.message ||
        "Unable to send OTP",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // VERIFY OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await api.post(
        "/auth/verify-otp",
        {
          email,
          otp
        }
      );

      setResetToken(response.data.resetToken);

      setOtp("");

      notify(response.data.message);

      setPage("reset-password");

    } catch (error) {
      notify(
        error.response?.data?.message ||
        "OTP verification failed",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await api.post(
        "/auth/reset-password",
        {
          email,
          resetToken,
          newPassword
        }
      );

      setPassword("");
      setNewPassword("");
      setResetToken("");

      notify(response.data.message);

      setPage("login");

    } catch (error) {
      notify(
        error.response?.data?.message ||
        "Password reset failed",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // RESUME UPLOAD
  const handleUpload = async () => {
    if (!file) {
      notify("Please select a resume first.", "error");
      return;
    }

    const formData = new FormData();

    formData.append("resume", file);

    setLoading(true);
    setMessage("");

    try {
      const response = await api.post(
        "/resumes",
        formData,
        {
          ...authConfig(),
          headers: {
            Authorization: `Bearer ${getToken()}`
          }
        }
      );

      const uploadedResume = response.data.data;

      setSelectedResume({
        _id: uploadedResume.resumeId,
        originalName: uploadedResume.originalName,
        createdAt: uploadedResume.createdAt
      });

      setFile(null);
      setAnalysis(null);

      notify(response.data.message);

      await loadResumes();

    } catch (error) {
      notify(
        error.response?.data?.message ||
        "Resume upload failed",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // AI RESUME ANALYSIS
  const handleAnalysis = async (resume) => {
    const targetResume = resume || selectedResume;

    if (!targetResume?._id) {
      notify("Please upload or select a resume.", "error");
      return;
    }

    setLoading(true);
    setAnalysisLoading(true);
    setAnalysisElapsed(0);
    setMessage("");

    setAnalysis(null);

    try {
      const response = await api.post(
        `/analysis/${targetResume._id}`,
        { targetRole, jobDescription },
        authConfig()
      );

      setAnalysis(response.data.analysis);

      setSelectedResume(targetResume);

      setPage("results");

      notify(response.data.message);

    } catch (error) {
      notify(
        error.response?.data?.message ||
        "AI analysis failed",
        "error"
      );
    } finally {
      setLoading(false);
      setAnalysisLoading(false);
    }
  };

  const handleDeleteResume = async (resume) => {
    if (!resume?._id || deletingResumeId) return;

    const confirmed = window.confirm(
      `Delete "${resume.originalName}" and all its analysis history?`
    );

    if (!confirmed) return;

    setDeletingResumeId(resume._id);

    try {
      await api.delete(`/resumes/${resume._id}`, authConfig());

      setResumes((items) =>
        items.filter((item) => item._id !== resume._id)
      );

      setSelectedResume((current) =>
        current?._id === resume._id ? null : current
      );

      setAnalysis(null);

      notify("Resume and analysis history deleted successfully.");
    } catch (error) {
      notify(
        error.response?.data?.message || "Unable to delete resume.",
        "error"
      );
    } finally {
      setDeletingResumeId(null);
    }
  };


  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "Recently";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric"
      }
    );
  };

  // MESSAGE COMPONENT
  const MessageBox = () => {
    if (!message) return null;

    return (
      <div
        className={`message-box ${messageType}`}
        role={messageType === "error" ? "alert" : "status"}
        aria-live="polite"
      >
        {messageType === "error" ? (
          <AlertCircle size={18} />
        ) : (
          <CheckCircle2 size={18} />
        )}

        <span className="message-text">{message}</span>

        <button type="button" aria-label="Close message" onClick={() => setMessage("")}>
          <X size={16} />
        </button>
      </div>
    );
  };

  // AUTH PAGE
  const AuthPage = () => {
    const isLogin = page === "login";
    const isSignup = page === "signup";
    const isForgot = page === "forgot-password";
    const isOTP = page === "verify-otp";
    const isReset = page === "reset-password";

    return (
      <section className="auth-section">

        <div className="auth-card">

          <div className="auth-brand">
            <div className="logo-icon">
              <FileText className="logo-document" size={30} />
              <Sparkles className="logo-sparkle" size={17} />
            </div>

            <h2>Resume<span>AI</span></h2>
            <p>SMART RESUME. SMARTER CAREER.</p>
          </div>

          <div className="auth-icon">
            {isLogin && <LogIn size={30} />}
            {isSignup && <UserPlus size={30} />}
            {(isForgot || isOTP) && <Mail size={30} />}
            {isReset && <LockKeyhole size={30} />}
          </div>

          <h1>
            {isLogin && "Welcome to ResumeAI"}
            {isSignup && "Create Account"}
            {isForgot && "Forgot Password?"}
            {isOTP && "Verify Your Email"}
            {isReset && "Create New Password"}
          </h1>

          <p className="auth-subtitle">
            {isLogin && "Your next career opportunity starts with a smarter resume."}
            {isSignup && "Start building your career with AI."}
            {isForgot && "Enter your registered email to receive an OTP."}
            {isOTP && `Enter the verification code sent to ${email}.`}
            {isReset && "Choose a strong new password."}
          </p>

          <MessageBox />

          {(isLogin || isSignup) && (
            <form onSubmit={handleAuth}>

              {isSignup && (
                <div className="form-group">
                  <label>Full Name</label>

                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    minLength={2}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Email Address</label>

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>

                <div className="password-input-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((current) => !current)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                className="auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isLogin
                  ? "Login to Account"
                  : "Create Account"}

                <ArrowRight size={18} />
              </button>

                {isLogin && (
                <div style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  margin: "2px 0 18px",
                  width: "100%"
                }}>
                  <button
                    type="button"
                    onClick={() => navigate("forgot-password")}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#818cf8",
                      fontSize: "14px",
                      fontWeight: "700",
                      cursor: "pointer",
                      padding: "6px 0"
                    }}
                  >
                    Forgot Password?
                  </button>
                </div>
              )}
          </form>
          )}

          {isForgot && (
            <form onSubmit={handleForgotPassword}>

              <div className="form-group">
                <label>Email Address</label>

                <input
                  type="email"
                  placeholder="Enter registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send OTP"}
                <ArrowRight size={18} />
              </button>

            </form>
          )}

          {isOTP && (
            <form onSubmit={handleVerifyOTP}>

              <div className="form-group">
                <label>6 Digit OTP</label>

                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  required
                  minLength={6}
                  maxLength={6}
                />
              </div>

              <button
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Verifying..." : "Verify OTP"}
                <ArrowRight size={18} />
              </button>

            </form>
          )}

          {isReset && (
            <form onSubmit={handleResetPassword}>

              <div className="form-group">
                <label>New Password</label>

                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                />
              </div>

              <button
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Updating..." : "Reset Password"}
                <ArrowRight size={18} />
              </button>

            </form>
          )}

          <div className="auth-switch">

            {isLogin && (
              <>
                Don't have an account?

                <button onClick={() => navigate("signup")}>
                  Sign Up
                </button>
              </>
            )}

            {isSignup && (
              <>
                Already have an account?

                <button onClick={() => navigate("home")}>
                  Login
                </button>
              </>
            )}

            {isForgot && (
              <button onClick={() => navigate("home")}>
                Back to Login
              </button>
            )}

            {isOTP && (
              <button onClick={() => navigate("forgot-password")}>
                Back
              </button>
            )}

            {isReset && (
              <button onClick={() => navigate("home")}>
                Back to Login
              </button>
            )}

          </div>

        </div>

      </section>
    );
  };

  // DASHBOARD
  const Dashboard = () => (
    <div className="dashboard">

      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">YOUR WORKSPACE</span>

          <h1>
            Welcome back, {user?.name?.split(" ")[0] || "User"}
          </h1>

          <p>
            Your AI-powered career improvement workspace.
          </p>
        </div>

        <button
          className="outline-btn"
          onClick={loadResumes}
          disabled={historyLoading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="stats-grid">
  <div className="stat-card">
    <div className="stat-icon purple"><FileText /></div>
    <FileCheck size={18} />
    <h2>{resumes.length}</h2>
    <p className="stat-description">Total Resumes</p>
    <p className="stat-subdescription">Upload and manage your resumes in one place.</p>
  </div>
  <div className="stat-card">
    <div className="stat-icon blue"><ScanSearch /></div>
    <Activity size={18} />
    <h2>{analysis ? "Completed" : "Ready"}</h2>
    <p className="stat-description">AI Analysis Status</p>
    <p className="stat-subdescription">Analyze your resume and get personalized improvement suggestions.</p>
  </div>
  <div className="stat-card">
    <div className="stat-icon green"><ShieldCheck /></div>
    <Gauge size={18} />
    <h2>Active</h2>
    <p className="stat-description">Workspace Status</p>
    <p className="stat-subdescription">Your career workspace is active and ready to help you improve.</p>
  </div>
</div>
<div className="dashboard-grid">

        <div className="panel upload-panel">

          <div className="panel-heading">
            <div>
              <span className="eyebrow">STEP 01</span>
              <h2>Upload Your Resume</h2>
            </div>

            <UploadCloud size={27} />
          </div>

          <label className="upload-area">

            <UploadCloud size={45} />

            <h3>
              {file ? file.name : "Drop your resume here"}
            </h3>

            <p>PDF or DOCX files supported</p>

            <span className="browse-btn">
              Browse Files
            </span>

            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) =>
                setFile(e.target.files?.[0] || null)
              }
            />

          </label>

          <button
            className="primary-btn full-btn"
            onClick={handleUpload}
            disabled={!file || loading}
          >
            {loading ? "Uploading..." : "Upload Resume"}
            <ArrowRight size={18} />
          </button>

        </div>

        <div className="panel analysis-panel">

          <div className="panel-heading">
            <div>
              <span className="eyebrow">STEP 02</span>
              <h2>AI Resume Analysis</h2>
            </div>

            <Sparkles size={27} />
          </div>

          <div className="form-group">
            <label>Select Resume</label>

            <select
              value={selectedResume?._id || ""}
              onChange={(e) => {
                const selected = resumes.find(
                  (r) => r._id === e.target.value
                );

                setSelectedResume(selected || null);
              }}
            >
              <option value="">Choose uploaded resume</option>

              {resumes.map((resume) => (
                <option
                  key={resume._id}
                  value={resume._id}
                >
                  {resume.originalName}
                </option>
              ))}

            </select>
          </div>

          <div className="form-group">
            <label>Target Job Role</label>
            <input
              type="text"
              placeholder="e.g. QA Engineer, Data Analyst, Java Developer, Full Stack Developer"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              maxLength={150}
            />
            <p className="helper-text">
              Enter any role you want to target. Leave blank for general career suggestions.
            </p>
          </div>

          <div className="form-group">
            <label>Target Job Description (Optional)</label>

            <textarea
              rows="5"
              placeholder="Paste your target job description here. This helps calculate job-specific ATS matching."
              value={jobDescription}
              onChange={(e) =>
                setJobDescription(e.target.value)
              }
            />
          </div>

          <button
            className="primary-btn full-btn"
            onClick={() => handleAnalysis()}
            disabled={!selectedResume || loading}
          >
            {loading ? "Analyzing..." : "Analyze My Resume"}
            <Sparkles size={18} />
          </button>

          <p className="helper-text">
            AI analysis may take a few moments.
          </p>

        </div>

      </div>

      <div className="panel history-panel">

        <div className="panel-heading">
          <div>
            <span className="eyebrow">YOUR FILES</span>
            <h2>Resume History</h2>
          </div>

          <History size={26} />
        </div>

        {historyLoading ? (
          <p className="empty-state">Loading resumes...</p>
        ) : resumes.length === 0 ? (
          <p className="empty-state">
            No resumes uploaded yet. Upload your first resume to get started.
          </p>
        ) : (
          <div className="resume-list">

            {resumes.map((resume) => (
              <div
                className="resume-item"
                key={resume._id}
              >

                <div className="resume-file-icon">
                  <FileText size={23} />
                </div>

                <div className="resume-info">
                  <h3>{resume.originalName}</h3>

                  <p>
                    {formatDate(resume.createdAt)}
                    {" â€¢ "}
                    {resume.fileSize
                      ? `${(resume.fileSize / 1024).toFixed(1)} KB`
                      : "Resume"}
                  </p>
                </div>

                <button
                  className="small-action"
                  onClick={() => {
                    setSelectedResume(resume);
                    setPage("home");

                    window.scrollTo({
                      top: 0,
                      behavior: "smooth"
                    });
                  }}
                >
                  Select
                </button>

                <button
                  className="small-action analyze-small"
                  onClick={() => handleAnalysis(resume)}
                >
                  Analyze
                </button>
                <button
                  type="button"
                  className="small-action resume-delete-btn"
                  onClick={() => handleDeleteResume(resume)}
                  disabled={deletingResumeId === resume._id}
                  title="Delete resume and its analysis"
                >
                  {deletingResumeId === resume._id
                    ? "Deleting..."
                    : <Trash2 size={16} />}
                </button>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );

  // ANALYSIS RESULTS
  const ResultsPage = () => {
    if (!analysis) {
      return (
        <div className="dashboard">
          <div className="panel">
            <h2>No analysis available</h2>

            <button
              className="primary-btn"
              onClick={handleHome}
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      );
    }

    const ai = analysis.aiAnalysis || {};
    const breakdown = analysis.atsBreakdown || {};
    const jobMatch = breakdown.jobMatch || null;

    const sections = [
      {
        name: "Resume Sections",
        score: breakdown.sections, maxScore: 25
      },
      {
        name: "Contact Information",
        score: breakdown.contact, maxScore: 10
      },
      {
        name: "Resume Content",
        score: breakdown.content, maxScore: 15
      },
      {
        name: "Action Verbs",
        score: breakdown.actionVerbs, maxScore: 15
      },
      {
        name: "Keywords",
        score: breakdown.keywords, maxScore: 35
      }
    ];

    const list = (items) =>
      Array.isArray(items) ? items : [];

    const roadmap =
      Array.isArray(analysis.learningRoadmap)
        ? analysis.learningRoadmap
        : [];

    return (
      <div className="dashboard results-page">

        <div className="dashboard-heading">
          <div>
            <span className="eyebrow">AI REPORT</span>
            <h1>Resume Analysis Results</h1>

            <p>
              {selectedResume?.originalName || "Your Resume"}
            </p>
          </div>

          <button
            className="outline-btn"
            onClick={handleHome}
          >
            <LayoutDashboard size={17} />
            Dashboard
          </button>
        </div>

        <div className="result-hero panel">

          <div className="score-circle">
            <div>
              <strong><AnimatedNumber value={analysis.atsScore ?? 0} /></strong>
              <Award size={18} />
            </div>
          </div>

          <div className="result-summary">
            <span className="eyebrow">ATS RESUME QUALITY SCORE</span>

            <h2>
              {analysis.atsScore >= 80
                ? "Excellent Resume!"
                : analysis.atsScore >= 60
                ? "Good Progress!"
                : "Room for Improvement"}
            </h2>

            <p>
              {ai.summary || "Your resume analysis is complete."}
            </p>
          </div>

        </div>

        {jobMatch && (jobMatch.totalKeywords > 0 || jobMatch.domainMatch === "branch_not_detected") && (
          <div className="panel job-match-panel">

            <div className="job-match-heading">
              <div>
                <span className="eyebrow">CAREER COMPATIBILITY</span>
                <h2>Job Match Analyzer</h2>
                <p>How well your resume matches the target job description.</p>
              </div>

              <div className="job-match-icon">
                <Target size={25} />
              </div>
            </div>

            {jobMatch.compatibilityWarning && (
              <div className="job-match-warning" role="alert">
                <strong>Domain Compatibility Warning</strong>
                <p>Candidate Domain: {jobMatch.candidateDomain || "Not detected"}</p>
                <p>Target Domain: {jobMatch.targetDomain || "Not detected"}</p>
                <p>{jobMatch.compatibilityWarning}</p>
              </div>
            )}

            <div className="job-match-overview">

              <div className="job-match-score">
                <div className="job-match-ring"
                  style={{ "--match-progress": `${jobMatch.score}%` }}>
                  <div>
                    <strong><AnimatedNumber value={jobMatch.score} suffix="%" /></strong>
                  </div>
                </div>
              </div>
                <span className="job-match-score-label">JOB MATCH SCORE</span>

              <div className="job-match-stats">
                <div className="job-match-stat matched">
                  <CheckCircle2 size={21} />
                  <div>
                    <strong>{jobMatch.matchedCount}</strong>
                    <span>Matched</span>
                  </div>
                </div>

                <div className="job-match-stat missing">
                  <AlertCircle size={21} />
                  <div>
                    <strong>{jobMatch.missingCount}</strong>
                    <span>Missing</span>
                  </div>
                </div>
              </div>

            </div>

            <div className="job-match-columns">

              <div className="job-match-list">
                <h3>
                  <CheckCircle2 size={18} />
                  Matched Keywords
                </h3>

                <div className="tag-list">
                  {jobMatch.matchedKeywords.map((item, i) => (
                    <span className="job-match-tag matched-tag" key={i}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="job-match-list">
                <h3>
                  <AlertCircle size={18} />
                  Missing Keywords
                </h3>

                <div className="tag-list">
                  {jobMatch.missingKeywords.map((item, i) => (
                    <span className="job-match-tag missing-tag" key={i}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>

            </div>

            <p className="job-match-note">
              Tip: Add relevant missing skills to your resume only when
              you genuinely possess or have learned those skills.
            </p>

          </div>
        )}

        <div className="result-grid">

          <div className="panel">

            <div className="panel-heading">
              <h2>ATS Score Breakdown</h2>
              <BarChart3 />
            </div>

            {sections.map((item) => (
              <div className="score-row" key={item.name}>

                <div className="score-label">
                  <span className="score-name">
                    {item.name === "Resume Sections" ? <ClipboardCheck size={18} /> : item.name === "Contact Information" ? <Mail size={18} /> : item.name === "Resume Content" ? <FileText size={18} /> : item.name === "Action Verbs" ? <Zap size={18} /> : <Tags size={18} />}
                    <strong>{item.name}</strong>
                  </span>
                  <strong className="score-value">
                    {item.score ?? 0} / {
                      item.name === "Resume Sections" ? 30 :
                      item.name === "Contact Information" ? 15 :
                      item.name === "Resume Content" ? 20 :
                      item.name === "Action Verbs" ? 15 : 20
                    }
                  </strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, Number(item.score) || 0) /
                        item.maxScore * 100
                      )}%`
                    }}
                  />
                </div>

              </div>
            ))}

          </div>

          <div className="panel">

            <div className="panel-heading">
              <h2>Experience Level</h2>
              <BriefcaseBusiness />
            </div>

            <h3 className="experience-level">
              {ai.experienceLevel || "Not specified"}
            </h3>

            <h3 className="sub-heading">Recommended Roles</h3>

            <div className="tag-list">
              {list(ai.recommendedRoles).map((item, i) => (
                <span className="tag" key={i}>{item}</span>
              ))}
            </div>

          </div>

        </div>


        <div className="result-grid">

          <div className="panel">

            <div className="panel-heading">
              <h2>Strengths</h2>
              <CheckCircle2 />
            </div>

            <ul className="result-list positive-list">
              {list(ai.strengths).map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>

          </div>

          <div className="panel">

            <div className="panel-heading">
              <h2>Weaknesses</h2>
              <AlertCircle />
            </div>

            <ul className="result-list negative-list">
              {list(ai.weaknesses).map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>

          </div>

        </div>


        <div className="result-grid">

          <div className="panel">

            <div className="panel-heading">
              <h2>Technical Skills</h2>
              <Users />
            </div>

            <div className="tag-list">
              {list(ai.technicalSkills).map((item, i) => (
                <span className="tag" key={i}>{item}</span>
              ))}
            </div>

          </div>

          <div className="panel">

            <div className="panel-heading">
              <h2>Soft Skills</h2>
              <Sparkles />
            </div>

            <div className="tag-list">
              {list(ai.softSkills).map((item, i) => (
                <span className="tag" key={i}>{item}</span>
              ))}
            </div>

          </div>

        </div>

        <div className="panel">

          <div className="panel-heading">
            <h2>Missing Keywords & Skills</h2>
            <Target />
          </div>

          <div className="tag-list">
            {list(ai.missingKeywords).map((item, i) => (
              <span className="tag missing-tag" key={i}>
                {item}
              </span>
            ))}
          </div>

        </div>

                {list(ai.gapAnalysis).length > 0 && (
          <div className="panel">
            <div className="panel-heading">
              <h2>Your Skill Gap Analysis</h2>
            </div>
            {list(ai.gapAnalysis).map((gap, i) => (
              <div className="roadmap-item" key={i}>
                <div className="roadmap-content">
                  <h3>{gap.area || "Skill Gap"}</h3>
                  <p><strong>Priority:</strong> {gap.priority || "Medium"}</p>
                  <p><strong>Resume evidence:</strong> {gap.currentEvidence || "No clear evidence found."}</p>
                  <p><strong>Gap:</strong> {gap.gap || "Not specified."}</p>
                  <p><strong>Why it matters:</strong> {gap.whyItMatters || ""}</p>
                  <p><strong>How to improve:</strong> {gap.howToFix || ""}</p>
                  <p><strong>Estimated duration:</strong> {gap.estimatedDuration || "Not specified."}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {list(ai.recommendedProjects).length > 0 && (
          <div className="panel">
            <div className="panel-heading">
              <h2>Recommended Projects</h2>
            </div>
            {list(ai.recommendedProjects).map((project, i) => (
              <div className="roadmap-item" key={i}>
                <div className="roadmap-content">
                  <h3>{project.title || "Practical Project"}</h3>
                  <p>{project.objective || ""}</p>
                  <p><strong>Features:</strong></p>
                  <ul className="result-list">
                    {list(project.features).map((feature, j) => (
                      <li key={j}>{feature}</li>
                    ))}
                  </ul>
                  <p><strong>Deliverables:</strong></p>
                  <ul className="result-list">
                    {list(project.deliverables).map((item, j) => (
                      <li key={j}>{item}</li>
                    ))}
                  </ul>
                  <p><strong>Skills:</strong> {list(project.skillsCovered).join(", ")}</p>
                  <p><strong>Duration:</strong> {project.estimatedDuration || "Not specified."}</p>
                </div>
              </div>
            ))}
          </div>
        )}
<div className="panel">

          <div className="panel-heading">
            <h2>Improvement Suggestions</h2>
            <TrendingUp />
          </div>

          <ul className="result-list">
            {list(ai.improvements).map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>

        </div>

        <div className="panel roadmap-panel">

          <div className="panel-heading">
            <div>
              <span className="eyebrow">YOUR NEXT STEPS</span>
              <h2>Personalized Learning Roadmap</h2>
            </div>

            <GraduationCap size={28} />
          </div>

          {roadmap.length === 0 ? (
            <p className="empty-state">
              No additional roadmap items generated.
            </p>
          ) : (
            <div className="roadmap-list">

              {roadmap.map((item, i) => (
                <div className="roadmap-item" key={i}>

                  <div className="roadmap-number">
                    {i + 1}
                  </div>

                  <div className="roadmap-content">

                    <div className="roadmap-title">
                      <h3>{item.skill}</h3>

                      <span className="priority-tag">
                        {item.priority || "Medium"}
                      </span>
                    </div>

                    <p>
                      Duration: {item.duration || "2-3 Weeks"}
                    </p>

                    {item.resources?.length > 0 && (
                      <>
                        <h4>Learning Resources</h4>

                        <ul className="result-list">
                          {item.resources.map((resource, index) => (
                            <li key={index}>{resource}</li>
                          ))}
                        </ul>
                      </>
                    )}

                    {item.projectTask && (
                      <div className="project-task">
                        <strong>Practice Task:</strong>
                        {" "}
                        {item.projectTask}
                      </div>
                    )}

                  </div>

                </div>
              ))}

            </div>
          )}

        </div>

        <button
          className="primary-btn"
          onClick={handleHome}
        >
          <LayoutDashboard size={18} />
          Back to Dashboard
        </button>

      </div>
    );
  };

  // LANDING PAGE
  const LandingPage = () => (
    <>
      <section className="hero">

        <div className="hero-content">

          <div className="hero-badge">
            <Sparkles size={16} />
            AI Powered Career Intelligence
          </div>

          <h1>
            Build Your Career
            <br />
            With <span>AI Intelligence.</span>
          </h1>

          <p>
            Analyze your resume, improve your ATS score,
            discover missing skills and get a personalized
            learning roadmap powered by Artificial Intelligence.
          </p>

          <div className="hero-buttons">

            {!user && (
              <button
                className="primary-btn"
                onClick={() => navigate("signup")}
              >
                Get Started
                <ArrowRight size={19} />
              </button>
            )}

            {user && (
              <button
                className="primary-btn"
                onClick={handleHome}
              >
                Open Dashboard
                <ArrowRight size={19} />
              </button>
            )}

            <button
              className="secondary-btn"
              onClick={() =>
                document.getElementById("features")?.scrollIntoView({
                  behavior: "smooth"
                })
              }
            >
              Explore Features
            </button>

          </div>

          <div className="hero-trust">
            <ShieldCheck size={18} />
            Secure Authentication
            <FolderKanban size={18} />
            AI Powered Analysis
          </div>

        </div>

        <div className="hero-visual">

          <div className="visual-glow" />

          <div className="preview-card">

            <div className="preview-header">
              <div className="preview-dots">
                <i />
                <i />
                <i />
              </div>
            <Gauge size={18} />
              <Award size={22} />
            </div>

            <div className="preview-body">

              <div className="preview-title">
                <div>
            <Code2 size={18} />
                  <h3>Resume Performance</h3>
                </div>

                <Sparkles />
              </div>

              <div className="preview-score">
                <div className="preview-score-circle">
                  <strong>85</strong>
            <ClipboardCheck size={18} />
                </div>

                <div>
                  <h3>ATS Score Preview</h3>
                  <p>Illustrative dashboard preview</p>
                  <span className="preview-status">
                    <CheckCircle2 size={14} />
                    Sample Data
                  </span>
                </div>
              </div>

              <div className="preview-metric">
                <div>
            <ScanSearch size={18} />
                  <strong>Excellent</strong>
                </div>

                <div>
            <FileCheck size={18} />
                  <strong>78%</strong>
                </div>
              </div>

              <div className="preview-progress">
                <span />
              </div>

              <div className="preview-bottom">
                <div>
                  <Target />
            <Activity size={18} />
                </div>

                <div>
                  <Target />
            <Lightbulb size={18} />
                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      <section className="features" id="features">

        <span className="eyebrow">POWERFUL CAPABILITIES</span>

        <h2>
          Everything You Need to
            <FileCheck size={18} />
        </h2>

        <p className="features-subtitle">
          Smart tools to help you stand out in today's competitive job market.
        </p>

        <div className="feature-grid">

          <div className="feature-card">
            <div className="feature-icon">
              <FileText />
            </div>

            <h3>Resume Analysis</h3>

            <p>
              Extract and evaluate your resume with AI-powered feedback.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Target />
            </div>

            <h3>ATS Score</h3>

            <p>
              Understand your resume's ATS compatibility and keyword matching.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Code2 />
            </div>

            <h3>Skill Gap Analysis</h3>

            <p>
              Discover missing technical skills and improve your profile.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <GraduationCap />
            </div>

            <h3>AI Learning Roadmap</h3>

            <p>
              Get practical learning resources and project recommendations.
            </p>
          </div>

        </div>

      </section>

      <section className="career-intelligence">

        <div className="career-heading">
          <span className="eyebrow">YOUR CAREER. YOUR POTENTIAL.</span>
          <h2>Know Where You Stand.<br /><span>Discover Where You Can Go.</span></h2>
          <p>Turn your resume into a clear career growth strategy with intelligent insights.</p>
        </div>

        <div className="career-dashboard">

          <div className="career-dashboard-header">
            <div>
              <span className="live-indicator"></span>
              CAREER INTELLIGENCE CENTER
            </div>
            <span className="dashboard-tag">AI INSIGHTS</span>
          </div>

          <div className="career-dashboard-grid">

            <div className="career-score-panel">
              <span className="panel-label">CAREER READINESS</span>

              <div className="career-ring">
                <div className="career-ring-inner">
                  <strong>85<span>%</span></strong>
                  <small>Potential Score</small>
                </div>
              </div>

              <h3>Your next opportunity starts here.</h3>
              <p>Illustrative preview. Actual insights depend on your resume.</p>
            </div>

            <div className="career-insights">

              <div className="insight-row">
                <div className="insight-icon"><ShieldCheck size={20} /></div>
                <div>
            <TrendingUp size={18} />
                  <h3>Strong Foundation</h3>
                  <div className="insight-bar"><i style={{width:"88%"}} /></div>
                </div>
                <strong>88%</strong>
              </div>

              <div className="insight-row">
                <div className="insight-icon"><ShieldCheck size={20} /></div>
                <div>
            <Zap size={18} />
                  <h3>Skills Alignment</h3>
                  <div className="insight-bar"><i style={{width:"78%"}} /></div>
                </div>
                <strong>78%</strong>
              </div>

              <div className="insight-row">
                <div className="insight-icon"><ShieldCheck size={20} /></div>
                <div>
            <FileText size={18} />
                  <h3>Optimization Potential</h3>
                  <div className="insight-bar"><i style={{width:"85%"}} /></div>
                </div>
                <strong>85%</strong>
              </div>

              <div className="ai-recommendation">
            <ShieldCheck size={18} />
                <p>Improve keyword alignment and highlight measurable project achievements.</p>
              </div>

            </div>

          </div>
        </div>
      </section>

      <section className="scanner-section">

        <div className="scanner-content">
          <span className="eyebrow">INTELLIGENCE IN ACTION</span>
          <h2>More Than a Resume.<br /><span>A Smarter Career Strategy.</span></h2>
          <p>From resume analysis to skill development, get the clarity you need to move forward.</p>

          <div className="scanner-points">
            <div><span><CheckCircle2 size={17} /></span> Identify resume improvement areas</div>
            <div><span><CheckCircle2 size={17} /></span> Discover relevant skill gaps</div>
            <div><span><CheckCircle2 size={17} /></span> Follow a personalized learning roadmap</div>
          </div>

          <button className="primary-btn" onClick={() => navigate(user ? "home" : "signup")}>
            Start Your Journey <ArrowRight size={18} />
          </button>
        </div>

        <div className="scanner-visual">
          <div className="scanner-document">
            <div className="scanner-doc-top">
              <div className="scanner-avatar"><FileText size={25} /><Sparkles size={12} className="scanner-avatar-sparkle" /></div>
              <div><strong>YOUR RESUME</strong><small>AI DOCUMENT ANALYSIS</small></div>
              <span className="scanner-check"><ShieldCheck size={23} /></span>
            </div>
            <div className="scanner-line wide" />
            <div className="scanner-line medium" />
            <div className="scanner-section-label">PROFESSIONAL SUMMARY</div>
            <div className="scanner-line wide" />
            <div className="scanner-line short" />
            <div className="scanner-section-label">TECHNICAL SKILLS</div>
            <div className="scanner-skills">
            <Target size={18} />
            </div>
            <div className="scanner-line wide" />
            <div className="scanner-line medium" />
            <div className="scanner-laser" />
          </div>

          <div className="scanner-floating-card">
            <UploadCloud size={18} />
            <strong>Insights Generated</strong>
            <small>Resume intelligence preview</small>
          </div>
        </div>

      </section>

      <section className="growth-section">
        <span className="eyebrow">YOUR NEXT CHAPTER</span>
        <h2>A Clearer Path to <span>Career Growth</span></h2>
        <p className="growth-subtitle">Small improvements today. Better opportunities tomorrow.</p>

        <div className="growth-grid">
          <div className="growth-card">
            <div className="growth-number">01</div>
            <div className="growth-symbol"><Target size={26} /></div>
            <h3>Understand</h3>
            <p>Discover your resume strengths, weaknesses and career opportunities.</p>
            <History size={18} />
          </div>

          <div className="growth-card">
            <div className="growth-number">02</div>
            <div className="growth-symbol"><Target size={26} /></div>
            <h3>Improve</h3>
            <p>Get actionable AI recommendations to improve your professional profile.</p>
            <BarChart3 size={18} />
          </div>

          <div className="growth-card">
            <div className="growth-number">03</div>
            <div className="growth-symbol"><Target size={26} /></div>
            <h3>Grow</h3>
            <p>Follow a personalized roadmap and prepare for your next opportunity.</p>
            <Sparkles size={18} />
          </div>
        </div>
      </section>

      <section className="why-section">
        <div className="why-heading">
          <span className="eyebrow">BUILT FOR YOUR FUTURE</span>
          <h2>Why Choose <span>ResumeAI?</span></h2>
          <p>Career guidance should be clear, practical and accessible.</p>
        </div>

        <div className="why-grid">
          <div className="why-item">
            <span className="why-icon"><ShieldCheck size={24} /></span>
            <div><h3>Secure Experience</h3><p>Authentication and a dedicated personal workspace.</p></div>
          </div>
          <div className="why-item">
            <span className="why-icon"><CheckCircle2 size={24} /></span>
            <div><h3>Intelligent Insights</h3><p>Understand your resume with structured AI feedback.</p></div>
          </div>
          <div className="why-item">
            <span className="why-icon"><Zap size={24} /></span>
            <div><h3>Practical Guidance</h3><p>Get actionable suggestions instead of vague advice.</p></div>
          </div>
          <div className="why-item">
            <span className="why-icon"><TrendingUp size={24} /></span>
            <div><h3>Career Focused</h3><p>Connect resume improvements with skill development.</p></div>
          </div>
        </div>
      </section>
      <section className="how-section">

        <span className="eyebrow">SIMPLE PROCESS</span>

        <h2>How ResumeAI Works</h2>

        <div className="how-grid">

          <div className="how-card">
            <AlertCircle size={18} />
            <UploadCloud size={30} />
            <h3>Upload Resume</h3>
            <p>Upload your PDF or DOCX resume securely.</p>
          </div>

          <div className="how-card">
            <Lightbulb size={18} />
            <GraduationCap size={30} />
            <h3>AI Analysis</h3>
            <p>Let AI analyze your resume and identify improvements.</p>
          </div>

          <div className="how-card">
            <BriefcaseBusiness size={18} />
            <TrendingUp size={30} />
            <h3>Improve Skills</h3>
            <p>Follow your personalized learning roadmap.</p>
          </div>

        </div>

      </section>

      <section className="final-cta">
        <div className="cta-glow"></div>
        <span className="eyebrow">YOUR FUTURE STARTS NOW</span>
        <h2>Ready to Make Your<br /><span>Next Move Smarter?</span></h2>
        <p>Build a stronger resume. Discover your potential. Take the next step in your career.</p>
        <button className="primary-btn" onClick={() => navigate(user ? "home" : "signup")}>
          Get Started for Free <ArrowRight size={19} />
        </button>
        <small><Target size={14} /> Your career journey, powered by intelligence.</small>
      </section>

    </>
  );

  return (
    <div className="app">
      <Circuit3D />
      <MouseFollow3D />
      <SectionAnimations />
      <AnimationMode />
    

      <nav className="navbar">

        <div
          className="logo"
          onClick={handleHome}
        >
          <div className="logo-icon">
  <FileText className="logo-document" size={26} />
  <Sparkles className="logo-sparkle" size={15} />
</div>

          <h2>
            Resume<span>AI</span>
          </h2>
        </div>
<button
          className="mobile-menu-btn"
          onClick={() => setMobileMenu(!mobileMenu)}
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>

        <div className={`nav-actions ${mobileMenu ? "show-menu" : ""}`}>

          <button
            className="nav-home nav-home-primary"
            onClick={handleHome}
          >
            <House size={17} strokeWidth={2.3} />
            <span>Home</span>
          </button>

          {user ? (
            <>
              <button
                className="nav-home"
                onClick={() => navigate("home")}
              >
                <LayoutDashboard size={16} />
                Dashboard
              </button>

              <button
                className="nav-home"
                onClick={() => navigate("results")}
                disabled={!analysis}
              >
                <BarChart3 size={16} />
                Results
              </button>

              <span className="welcome-user">
                Hi, {user.name}
              </span>

              <button
                className="logout-btn"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="login-btn"
                onClick={() => navigate("login")}
              >
                Login
              </button>

              <button
                className="signup-btn"
                onClick={() => navigate("signup")}
              >
                Get Started
              </button>
            </>
          )}

        </div>

      </nav>

      {analysisLoading && (
        <main className="analysis-screen" role="status" aria-live="polite">
<div className="analysis-overlay" role="status" aria-live="polite">
        <div className="analysis-progress-card">
          <div className="analysis-orbit">
            <Sparkles size={34} />
          </div>
          <span className="analysis-kicker">RESUME AI INTELLIGENCE</span>
          <h2>Analyzing Your Resume</h2>
          <p className="analysis-main-message">
            Our AI is reviewing your professional profile.
          </p>
          <div className="analysis-live-status">
            <span className="analysis-pulse"></span>
            {analysisElapsed < 8
              ? "Reading your resume and extracting information..."
              : analysisElapsed < 20
                ? "Evaluating skills and experience..."
                : analysisElapsed < 40
                  ? "Checking ATS compatibility and career alignment..."
                  : "Preparing your personalized recommendations..."}
          </div>
          <div className="analysis-progress-track">
            <div className="analysis-progress-indeterminate"></div>
          </div>
          <div className="analysis-timer">
            <span>TIME ELAPSED</span>
            <strong>
              {String(Math.floor(analysisElapsed / 60)).padStart(2, "0")}:
              {String(analysisElapsed % 60).padStart(2, "0")}
            </strong>
          </div>
          <p className="analysis-wait-note">
            Please keep this page open while your report is being prepared.
          </p>
        </div>
      </div>
        </main>
      )}

{!analysisLoading && (
      <>

      <main>

        <div className="global-message">
          <MessageBox />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
        {page === "login" ||
        page === "signup" ||
        page === "forgot-password" ||
        page === "verify-otp" ||
        page === "reset-password" ? (
          AuthPage()
        ) : page === "results" && user ? (
          ResultsPage()
        ) : page === "landing" ? (LandingPage()) : user ? (Dashboard()
        ) : (
          LandingPage()
        )}
          </motion.div>
        </AnimatePresence>

      </main>

      <footer className="footer">

        <div className="footer-brand">
  <div className="footer-logo-icon">
    <FileText size={23} />
    <Sparkles size={12} />
  </div>
  <h3>Resume<span>AI</span></h3>
</div>

        <p>
          AI-powered resume intelligence for your career growth.
        </p>

        <span>
          � 2026 ResumeAI. Built with Sushil Singh.
        </span>

      </footer>
      </>
      )}

    </div>
  );
}

export default App;















































