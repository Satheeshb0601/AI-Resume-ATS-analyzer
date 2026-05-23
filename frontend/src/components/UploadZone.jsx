import { useCallback, useRef, useState } from "react";

const MAX_SIZE_MB = 5;
const ALLOWED_TYPES = ["application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword"];

function isAllowedFile(file) {
  const ext = file.name.toLowerCase();
  return (
    ALLOWED_TYPES.includes(file.type) ||
    ext.endsWith(".pdf") ||
    ext.endsWith(".docx") ||
    ext.endsWith(".doc")
  );
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadZone({ file, onFileChange, jobDescription, onJdChange }) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const handleFile = useCallback((f) => {
    setError("");
    if (!f) return;
    if (!isAllowedFile(f)) {
      setError("❌ Only PDF and DOCX files are supported.");
      return;
    }
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`❌ File too large. Maximum size is ${MAX_SIZE_MB}MB.`);
      return;
    }
    onFileChange(f);
  }, [onFileChange]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    handleFile(dropped);
  }, [handleFile]);

  const onDragOver = (e) => { e.preventDefault(); setDragOver(true); };
  const onDragLeave = () => setDragOver(false);
  const onInputChange = (e) => handleFile(e.target.files[0]);
  const onClick = () => inputRef.current?.click();

  const clearFile = (e) => {
    e.stopPropagation();
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Drop zone */}
      <div
        className={`upload-zone ${dragOver ? "drag-over" : ""} ${file ? "has-file" : ""}`}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={onClick}
        role="button"
        tabIndex={0}
        aria-label="Upload resume file"
        onKeyDown={(e) => e.key === "Enter" && onClick()}
        id="upload-zone"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          style={{ display: "none" }}
          onChange={onInputChange}
          id="file-input"
        />

        <div className="upload-icon-wrapper" style={{ position: "relative", zIndex: 1 }}>
          {file ? "✅" : "📄"}
        </div>

        {file ? (
          <div style={{ position: "relative", zIndex: 1 }}>
            <p className="upload-title" style={{ color: "var(--accent-green-light)" }}>
              Resume uploaded!
            </p>
            <div className="file-info">
              <span className="file-info-name">{file.name}</span>
              <span className="file-info-size">{formatBytes(file.size)}</span>
              <button className="btn-clear-file" onClick={clearFile} title="Remove file" id="btn-clear-file">
                ✕
              </button>
            </div>
          </div>
        ) : (
          <div style={{ position: "relative", zIndex: 1 }}>
            <p className="upload-title">
              {dragOver ? "Drop your resume here!" : "Drag & drop your resume"}
            </p>
            <p className="upload-subtitle">or click to browse files</p>
            <div className="upload-formats">
              <span className="format-badge">PDF</span>
              <span className="format-badge">DOCX</span>
              <span className="format-badge">DOC</span>
              <span className="format-badge" style={{ color: "var(--text-muted)", background: "transparent", border: "none" }}>
                · Max 5MB
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="error-banner" id="upload-error">
          <span>{error}</span>
        </div>
      )}

      {/* Job description textarea */}
      <div>
        <label className="section-label" htmlFor="job-description">
          <span className="dot" />
          Job Description
          <span className="optional-badge">Optional</span>
        </label>
        <textarea
          id="job-description"
          className="textarea-jd"
          value={jobDescription}
          onChange={(e) => onJdChange(e.target.value)}
          placeholder="Paste the job description here for a more accurate analysis. The AI will compare your resume against the specific requirements..."
          rows={5}
        />
      </div>
    </div>
  );
}
