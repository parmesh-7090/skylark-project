# 🦅 Skylark — FounderAI Business Intelligence Agent

> An AI-powered business intelligence platform that connects to **monday.com**, cleans live data, answers natural language questions, and delivers founder-level insights via an interactive dashboard.

---

## 🚀 Live Demo

| Service | URL |
|---------|-----|
| Frontend (React) | http://localhost:5173 |
| Backend API (FastAPI) | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Usage](#usage)

---

## 🧠 Overview

**FounderAI** is an AI agent designed for founders, CEOs, and operations managers who want instant business insights without manual data wrangling. It connects to monday.com boards (Deals & Work Orders), automatically cleans inconsistent records, and lets you ask business questions in plain English.

---

## ✨ Features

- 🔗 **Monday.com Integration** — Reads live Deals and Work Orders boards via API
- 🤖 **AI Chat Interface** — Natural language Q&A powered by OpenAI / Gemini
- 🧹 **Data Cleaning Engine** — Auto-handles null values, normalizes dates and text
- 📊 **Business Analytics** — KPIs, charts, and cross-board analytics
- 📝 **Leadership Report Generator** — Generate markdown reports instantly
- 🛡️ **Demo Mode** — Works out of the box without a monday.com token

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| React 19 | UI Framework |
| Vite 8 | Build Tool & Dev Server |
| Lucide React | Icons |
| Vanilla CSS | Styling |

### Backend
| Technology | Purpose |
|-----------|---------|
| FastAPI | REST API Framework |
| Uvicorn | ASGI Server |
| Pydantic v2 | Data Validation |
| Pandas | Data Processing |
| OpenAI SDK | GPT-based AI Agent |
| Google Generative AI | Gemini-based AI Agent |
| HTTPX | Async HTTP Client |
| python-dotenv | Environment Config |

---

## 📁 Project Structure

```
skylark project/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app & routes
│   │   ├── config.py        # Settings & environment variables
│   │   ├── connector.py     # Monday.com API connector
│   │   ├── cleaner.py       # Data cleaning engine
│   │   ├── analytics.py     # KPI & chart computation
│   │   ├── agent.py         # AI agent (OpenAI / Gemini)
│   │   └── report.py        # Markdown report generator
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── components/
│   │       ├── DashboardView.jsx
│   │       ├── ChatView.jsx
│   │       ├── DataView.jsx
│   │       └── ReportsView.jsx
│   ├── package.json
│   └── vite.config.js
├── FounderAI_PRD.md
├── FounderAI_TRD.md
├── FounderAI_Project_Plan.md
└── README.md
```

---

## ⚡ Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm

---

### 1. Clone the repository

```bash
git clone https://github.com/parmesh-7090/skylark-project.git
cd skylark-project
```

---

### 2. Backend Setup

```bash
# Navigate to backend
cd backend

# (Optional) Create and activate virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1   # Windows PowerShell

# Install dependencies
pip install -r requirements.txt

# Run the FastAPI server
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

✅ Backend running at: **http://localhost:8000**

---

### 3. Frontend Setup

```bash
# Open a new terminal and navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

✅ Frontend running at: **http://localhost:5173**

---

## 🔐 Environment Variables

Create a `.env` file inside the `backend/` folder:

```env
# Monday.com API Token (leave blank to use Demo Mode)
MONDAY_API_TOKEN=your_monday_api_token_here

# AI Provider Keys (at least one required for chat)
OPENAI_API_KEY=your_openai_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here

# Server Config (optional)
HOST=127.0.0.1
PORT=8000

# Set to true to use demo data
DEMO_MODE=true
```

> 💡 **Demo Mode** is automatically enabled if no `MONDAY_API_TOKEN` is provided.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check & config status |
| `GET` | `/api/data` | Fetch raw + cleaned data, KPIs & charts |
| `POST` | `/api/chat` | Ask AI agent a business question |
| `POST` | `/api/report` | Generate a markdown leadership report |
| `POST` | `/api/config` | Update API keys & settings at runtime |

Full interactive docs: **http://localhost:8000/docs**

---

## 💬 Usage

### Ask a Business Question (Chat API)

```json
POST /api/chat
{
  "question": "What are our top 5 deals this month?",
  "deals_board": "deals_board_1",
  "wo_board": "work_orders_board_1"
}
```

### Update Config at Runtime

```json
POST /api/config
{
  "monday_api_token": "your_token",
  "openai_api_key": "your_key",
  "demo_mode": false
}
```

---

## 📊 Success Metrics

- ✅ >95% successful query resolution
- ⚡ <5 second average AI response time
- 📝 Leadership report generation in <10 seconds

---

## 👤 Author

**Paramesh** — [@parmesh-7090](https://github.com/parmesh-7090)

---

## 📄 License

This project is private. All rights reserved.
