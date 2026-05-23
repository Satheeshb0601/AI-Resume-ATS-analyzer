import { useState } from "react";
import UploadZone from "./components/UploadZone";
import ResultsDashboard from "./components/ResultsDashboard";
import { analyzeResume } from "./services/api";
import "./index.css";

// Loading steps shown during analysis
const LOADING_STEPS = [
  { label: "Parsing resume document...", delay: 0 },
  { label: "Extracting text and sections...", delay: 1200 },
  { label: "Running ATS compatibility check...", delay: 2500 },
  { label: "Identifying skill gaps...", delay: 3800 },
  { label: "Generating AI recommendations...", delay: 5200 },
];

function LoadingView({ stepIndex }) {
  return (
    <div className="loading-overlay animate-fadein">
      <div className="spinner-ring" />
      <p className="loading-title">
        Analyzing your resume{" "}
        <span style={{ background: "var(--grad-primary)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          with AI
        </span>
      </p>
      <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>This usually takes 5–15 seconds</p>
      <ul className="loading-steps">
        {LOADING_STEPS.map((step, i) => (
          <li
            key={i}
            className={`loading-step ${i < stepIndex ? "done" : i === stepIndex ? "active" : ""}`}
          >
            <span>{i < stepIndex ? "✓" : i === stepIndex ? "⏳" : "○"}</span>
            {step.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function FeatureBadge({ icon, label }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "10px 16px",
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "12px",
        fontSize: "13px",
        fontWeight: 500,
        color: "var(--text-secondary)",
      }}
    >
      <span style={{ fontSize: "18px" }}>{icon}</span>
      {label}
    </div>
  );
}

export default function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Step up loading animation
  const startLoadingSteps = () => {
    let step = 0;
    setLoadingStep(0);
    const timers = LOADING_STEPS.map((s, i) => {
      if (i === 0) return null;
      return setTimeout(() => setLoadingStep(i), s.delay);
    });
    return () => timers.forEach((t) => t && clearTimeout(t));
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setError("");
    setResult(null);
    setLoading(true);
    const cleanup = startLoadingSteps();

    try {
      const data = await analyzeResume(file, jobDescription);
      setResult({ ...data, filename: file.name });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      cleanup();
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setFile(null);
    setJobDescription("");
    setError("");
  };

  return (
    <div className="app-wrapper">
      {/* ── Navbar ── */}
      <nav className="navbar">
        <div className="container navbar-inner">
          <a href="/" className="logo" id="logo">
            <div className="logo-icon">🧠</div>
            <span className="logo-text">ResumeAI</span>
          </a>
          <span className="badge-demo">DEMO MODE</span>
        </div>
      </nav>

      {/* ── Main Content ── */}
      <main className="container" style={{ flex: 1, paddingTop: "24px", paddingBottom: "48px" }}>
        {!result ? (
          <>
            {/* Hero */}
            <section className="hero">
              <div className="hero-eyebrow animate-fadein-up">
                <span>⚡</span> AI-Powered Resume Analysis
              </div>
              <h1 className="hero-title animate-fadein-up delay-100">
                Get your resume
                <br />
                <span className="gradient-text">ATS-ready in seconds</span>
              </h1>
              <p className="hero-subtitle animate-fadein-up delay-200">
                Upload your resume and get an instant AI analysis — ATS score,
                missing skills, improvement tips, and best-fit job roles.
              </p>

              {/* Feature badges */}
              <div
                className="animate-fadein-up delay-300"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                  justifyContent: "center",
                  marginBottom: "0",
                }}
              >
                <FeatureBadge icon="📊" label="ATS Score" />
                <FeatureBadge icon="🔍" label="Skill Gap Analysis" />
                <FeatureBadge icon="✏️" label="AI Suggestions" />
                <FeatureBadge icon="💼" label="Role Matching" />
              </div>
            </section>

            {/* Upload Card */}
            <div
              className="glass-card animate-fadein-up delay-400"
              style={{ maxWidth: "720px", margin: "0 auto" }}
            >
              {loading ? (
                <LoadingView stepIndex={loadingStep} />
              ) : (
                <>
                  <div style={{ marginBottom: "24px" }}>
                    <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "6px" }}>
                      Upload Your Resume
                    </h2>
                    <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
                      Supports PDF and DOCX formats up to 5MB
                    </p>
                  </div>

                  <UploadZone
                    file={file}
                    onFileChange={setFile}
                    jobDescription={jobDescription}
                    onJdChange={setJobDescription}
                  />

                  {error && (
                    <div className="error-banner" style={{ marginTop: "16px" }} id="analysis-error">
                      <span>⚠️</span>
                      <span>{error}</span>
                    </div>
                  )}

                  <div style={{ marginTop: "24px" }}>
                    <button
                      className="btn-primary"
                      onClick={handleAnalyze}
                      disabled={!file || loading}
                      id="btn-analyze"
                    >
                      {loading ? "Analyzing..." : "🔍 Analyze My Resume"}
                    </button>
                    {!file && (
                      <p style={{ textAlign: "center", marginTop: "12px", color: "var(--text-muted)", fontSize: "13px" }}>
                        Upload a resume to enable analysis
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Info strip */}
            {!loading && (
              <div
                className="animate-fadein-up delay-500"
                style={{
                  maxWidth: "720px",
                  margin: "20px auto 0",
                  textAlign: "center",
                  color: "var(--text-muted)",
                  fontSize: "13px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                }}
              >
                <span>🔒</span>
                Your resume is processed locally and never stored. Add your{" "}
                <code
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    padding: "2px 6px",
                    borderRadius: "4px",
                    color: "var(--accent-purple-light)",
                  }}
                >
                  OPENAI_API_KEY
                </code>{" "}
                in <code style={{ background: "rgba(255,255,255,0.07)", padding: "2px 6px", borderRadius: "4px", color: "var(--accent-cyan-light)" }}>backend/.env</code> for real AI analysis.
              </div>
            )}
          </>
        ) : (
          <ResultsDashboard
            result={result}
            filename={result.filename}
            onReset={handleReset}
          />
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="footer">
        <p>Built with ⚡ FastAPI · React · OpenAI GPT-4o</p>
      </footer>
    </div>
  );
}
