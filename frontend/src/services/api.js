/**
 * API service — connects React frontend to FastAPI backend
 */

const API_BASE = "http://localhost:8000";

/**
 * Analyze a resume file with an optional job description
 * @param {File} file - PDF or DOCX file
 * @param {string} jobDescription - Optional job description text
 * @returns {Promise<object>} Analysis result
 */
export async function analyzeResume(file, jobDescription = "") {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("job_description", jobDescription);

  const response = await fetch(`${API_BASE}/api/analyze`, {
    method: "POST",
    body: formData,
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json.detail || `Server error: ${response.status}`);
  }

  return json;
}
