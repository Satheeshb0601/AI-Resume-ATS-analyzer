import { useEffect, useRef, useState } from "react";

/**
 * Animated SVG circular score gauge
 */
export default function ScoreGauge({ score }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const duration = 1600;
    const start = performance.now();
    const from = 0;
    const to = score;

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(from + (to - from) * eased));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [score]);

  // SVG circle math
  const size = 160;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = animatedScore / 100;
  const dashoffset = circumference * (1 - progress);

  // Color based on score
  const getColor = (s) => {
    if (s >= 75) return "#10b981"; // green
    if (s >= 50) return "#f59e0b"; // orange
    return "#ef4444";              // red
  };

  const getLabel = (s) => {
    if (s >= 80) return { text: "Excellent", color: "#10b981" };
    if (s >= 65) return { text: "Good", color: "#06b6d4" };
    if (s >= 50) return { text: "Average", color: "#f59e0b" };
    if (s >= 35) return { text: "Below Average", color: "#f97316" };
    return { text: "Needs Work", color: "#ef4444" };
  };

  const color = getColor(animatedScore);
  const { text: labelText, color: labelColor } = getLabel(animatedScore);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashoffset}
            style={{
              filter: `drop-shadow(0 0 8px ${color}88)`,
              transition: "stroke 0.4s ease",
            }}
          />
        </svg>
        {/* Center text */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontSize: "34px",
              fontWeight: 900,
              color,
              lineHeight: 1,
              transition: "color 0.4s ease",
              filter: `drop-shadow(0 0 12px ${color}66)`,
            }}
          >
            {animatedScore}
          </span>
          <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 600 }}>
            / 100
          </span>
        </div>
      </div>

      {/* Label */}
      <span
        style={{
          fontSize: "14px",
          fontWeight: 700,
          color: labelColor,
          background: `${labelColor}18`,
          padding: "5px 14px",
          borderRadius: "999px",
          border: `1px solid ${labelColor}35`,
          letterSpacing: "0.3px",
        }}
      >
        {labelText}
      </span>
    </div>
  );
}
