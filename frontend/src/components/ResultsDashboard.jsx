import { useEffect, useState } from "react";
import ScoreGauge from "./ScoreGauge";

function getScoreColor(score) {
  if (score >= 75) return "#10b981";
  if (score >= 50) return "#f59e0b";
  return "#ef4444";
}

function getScoreGradient(score) {
  if (score >= 75) return "linear-gradient(90deg, #10b981, #06b6d4)";
  if (score >= 50) return "linear-gradient(90deg, #f59e0b, #f97316)";
  return "linear-gradient(90deg, #ef4444, #f97316)";
}

function getRoleGradient(pct) {
  if (pct >= 75) return "linear-gradient(90deg, #7c3aed, #06b6d4)";
  if (pct >= 50) return "linear-gradient(90deg, #f59e0b, #7c3aed)";
  return "linear-gradient(90deg, #ef4444, #f59e0b)";
}

export default function ResultsDashboard({ result, filename, onReset }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  const { data } = result;
  const { ats_score, summary, strengths, missing_skills, improvements, best_roles } = data;
  const topRole = best_roles?.[0];
  const scoreColor = getScoreColor(ats_score);
  const scoreGradient = getScoreGradient(ats_score);

  return (
    <div style={{ paddingBottom: "48px" }}>
      {/* Header */}
      <div className="results-header animate-fadein-up">
        <div>
          <h2 className="results-title">
            ✨ Analysis Complete
          </h2>
          <div className="results-meta">
            <span>📄 {filename}</span>
            <span style={{ color: "var(--bg-glass-border)" }}>·</span>
            <span>🤖 AI-Powered Review</span>
          </div>
        </div>
        <button className="btn-secondary" onClick={onReset} id="btn-analyze-another">
          ← Analyze Another
        </button>
      </div>

      {/* ── ATS Score Card ── */}
      <div className="glass-card animate-fadein-up delay-100" style={{ marginBottom: "24px" }}>
        <div className="score-section">
          <div className="score-gauge-wrapper">
            <ScoreGauge score={ats_score} />
          </div>
          <div className="score-info">
            <p className="score-label">ATS Compatibility Score</p>
            <p className="score-value" style={{ color: scoreColor }}>
              {ats_score}
              <span style={{ fontSize: "28px", color: "var(--text-muted)", fontWeight: 400 }}>/100</span>
            </p>
            <div className="score-bar-track" style={{ maxWidth: "100%" }}>
              <div
                className="score-bar-fill"
                style={{
                  width: mounted ? `${ats_score}%` : "0%",
                  background: scoreGradient,
                }}
              />
            </div>
            <div className="summary-block" style={{ marginTop: "0" }}>
              {summary}
            </div>
          </div>
        </div>
      </div>

      {/* ── Strengths + Missing Skills ── */}
      <div className="panel-grid animate-fadein-up delay-200">
        {/* Strengths */}
        <div className="glass-card">
          <div className="panel-header">
            <div className="panel-icon" style={{ background: "rgba(16, 185, 129, 0.15)", border: "1px solid rgba(16, 185, 129, 0.25)" }}>
              💪
            </div>
            <span className="panel-title">Strengths</span>
            <span className="panel-count" style={{ background: "rgba(16, 185, 129, 0.12)", color: "var(--accent-green-light)", border: "1px solid rgba(16, 185, 129, 0.2)" }}>
              {strengths?.length || 0}
            </span>
          </div>
          <div className="chip-list">
            {strengths?.map((s, i) => (
              <span key={i} className="chip chip-green animate-fadein-up" style={{ animationDelay: `${200 + i * 60}ms`, opacity: 0 }}>
                ✓ {s}
              </span>
            ))}
          </div>
        </div>

        {/* Missing Skills */}
        <div className="glass-card">
          <div className="panel-header">
            <div className="panel-icon" style={{ background: "rgba(239, 68, 68, 0.12)", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
              🎯
            </div>
            <span className="panel-title">Missing Skills</span>
            <span className="panel-count" style={{ background: "rgba(239, 68, 68, 0.1)", color: "#fca5a5", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
              {missing_skills?.length || 0}
            </span>
          </div>
          <div className="chip-list">
            {missing_skills?.map((s, i) => (
              <span key={i} className="chip chip-red animate-fadein-up" style={{ animationDelay: `${200 + i * 60}ms`, opacity: 0 }}>
                + {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Suggested Improvements ── */}
      <div className="glass-card animate-fadein-up delay-300" style={{ marginBottom: "24px" }}>
        <div className="panel-header">
          <div className="panel-icon" style={{ background: "rgba(124, 58, 237, 0.15)", border: "1px solid rgba(124, 58, 237, 0.25)" }}>
            🚀
          </div>
          <span className="panel-title">Suggested Improvements</span>
          <span className="panel-count" style={{ background: "rgba(124, 58, 237, 0.12)", color: "var(--accent-purple-light)", border: "1px solid rgba(124, 58, 237, 0.2)" }}>
            {improvements?.length || 0} actions
          </span>
        </div>
        <ul className="improvement-list">
          {improvements?.map((tip, i) => (
            <li key={i} className="improvement-item animate-fadein-up" style={{ animationDelay: `${300 + i * 70}ms`, opacity: 0 }}>
              <span className="improvement-num">{i + 1}</span>
              <span className="improvement-text">{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* ── Best Matching Job Roles ── */}
      <div className="glass-card animate-fadein-up delay-400">
        <div className="panel-header" style={{ marginBottom: "20px" }}>
          <div className="panel-icon" style={{ background: "rgba(6, 182, 212, 0.12)", border: "1px solid rgba(6, 182, 212, 0.25)" }}>
            💼
          </div>
          <span className="panel-title">Best Matching Job Roles</span>
          {topRole && (
            <span className="top-match-badge">
              ⭐ {topRole.role}
            </span>
          )}
        </div>
        <div className="roles-grid">
          {best_roles?.map((role, i) => (
            <div
              key={i}
              className={`role-card ${i === 0 ? "top-match" : ""} animate-scalein`}
              style={{ animationDelay: `${400 + i * 80}ms`, opacity: 0 }}
              id={`role-card-${i}`}
            >
              {i === 0 && (
                <div style={{ position: "absolute", top: "12px", right: "12px" }}>
                  <span style={{ fontSize: "16px" }}>⭐</span>
                </div>
              )}
              <div
                className="role-match-pct"
                style={{ color: i === 0 ? "var(--accent-purple-light)" : "var(--text-primary)" }}
              >
                {role.match_percentage}%
              </div>
              <div className="role-name">{role.role}</div>
              <div className="role-bar-track">
                <div
                  className="role-bar-fill"
                  style={{
                    width: mounted ? `${role.match_percentage}%` : "0%",
                    background: getRoleGradient(role.match_percentage),
                    transitionDelay: `${400 + i * 80}ms`,
                  }}
                />
              </div>
              {i === 0 && (
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <span className="top-match-badge" style={{ marginTop: "8px" }}>
                    Best Match
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
