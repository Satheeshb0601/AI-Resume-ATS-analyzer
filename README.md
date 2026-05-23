# 🧠 AI Resume Analyzer

An AI-powered full-stack web app that analyzes resumes and provides instant feedback — ATS score, skill gaps, improvement suggestions, and best-fit job role matching.

![Tech Stack](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![OpenAI](https://img.shields.io/badge/OpenAI-412991?style=for-the-badge&logo=openai&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)

---

## ✨ Features

| Feature | Description |
|---|---|
| 📊 **ATS Score** | Animated circular gauge (0–100) showing ATS compatibility |
| 💪 **Strengths** | Highlights what's already working well in your resume |
| 🎯 **Missing Skills** | Identifies skill gaps for your target role |
| 🚀 **AI Suggestions** | Actionable improvements to boost your score |
| 💼 **Role Matching** | Top job roles ranked by % match |

---

## 🛠️ Tech Stack

- **Backend**: Python, FastAPI, OpenAI GPT-4o, pdfplumber, python-docx
- **Frontend**: React (Vite), Vanilla CSS (dark glassmorphism design)
- **AI**: OpenAI GPT-4o with structured JSON output
- **File Support**: PDF and DOCX resumes

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/Satheeshb0601/AI-Resume-Analyzer.git
cd AI-Resume-Analyzer
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt

# Add your OpenAI API key
copy .env.example .env
# Edit .env → OPENAI_API_KEY=sk-your-key-here

# Start the backend
uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Open the app
Visit **http://localhost:5173** in your browser 🎉

---

## 🔑 OpenAI API Key

Get your key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys).

Without a key, the app runs in **Demo Mode** with realistic sample data — all UI features still work!

---

## 📁 Project Structure

```
AI-Resume-Analyzer/
├── backend/
│   ├── main.py            # FastAPI app & routes
│   ├── resume_parser.py   # PDF & DOCX text extraction
│   ├── ai_analyzer.py     # OpenAI GPT-4o integration
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    └── src/
        ├── App.jsx
        ├── index.css              # Design system
        ├── components/
        │   ├── UploadZone.jsx     # Drag & drop uploader
        │   ├── ScoreGauge.jsx     # Animated SVG gauge
        │   └── ResultsDashboard.jsx
        └── services/api.js
```

---

## 📄 License

MIT License — free to use and modify.
