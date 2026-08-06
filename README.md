# SmartHire DI - Full-Stack AI Decision Intelligence Application

**SmartHire DI** is a production-ready, full-stack AI-powered Decision Intelligence application built for executive and technical talent acquisition. It automates resume evaluation, skill gap extraction, hiring risk analysis, explainable hiring recommendations, and multi-candidate side-by-side comparisons using **React**, **Node.js**, **Express**, **Supabase PostgreSQL**, and **Google Gemini 2.5 Flash AI**.

---

## 🌟 Key Features

- 📄 **Resume PDF Ingest & Text Parsing**: Automated text extraction from uploaded PDF resumes using `multer` and `pdf-parse`.
- 🤖 **Multi-Dimensional AI Scoring**: Scores candidates across 4 key hiring pillars (Technical Depth, Communication, Leadership, Culture Fit) along with an Overall Match score.
- 🎯 **Skill & Gap Extraction**: Identifies candidate strengths, weaknesses, and missing required skills against target job postings.
- ⚠️ **Proactive Hiring Risk Assessment**: Audits hiring risks, categorizes risk levels (*Low, Medium, High*), and provides actionable interview mitigation strategies.
- 🧠 **Explainable AI Recommendations**: Returns clear decision verdicts (*Strong Hire, Hire, Technical Screen, Hold, Reject*) with step-by-step reasoning logic.
- ❓ **Tailored Gap Probing Questions**: Generates targeted interview questions aimed at probing identified skill gaps, complete with ideal answer signals.
- 📊 **Multi-Candidate Side-by-Side Comparison**: Benchmarks 2–5 candidates against job criteria and generates an AI-ranked leaderboard and executive recommendation.
- 📈 **Interactive Visual Dashboard**: Modern glassmorphism UI with Recharts bar & area charts, skill radar overlays, metric cards, and candidate pipeline tracking.
- 🔐 **JWT & bcrypt Authentication**: Secure password hashing and token-based route protection.

---

## 🏗️ Tech Stack & Architecture

### **Frontend (`client/`)**
- **Framework**: React 18 + Vite
- **Routing**: React Router DOM v7 (with `ProtectedRoute` guard)
- **Styling**: Tailwind CSS, Lucide Icons, Glassmorphism design system
- **Data Visualization**: Recharts (Bar Charts, Area Charts, Radar Charts)
- **HTTP Client**: Axios with request/response JWT interceptors

### **Backend (`server/`)**
- **Runtime**: Node.js & Express.js (MVC Architecture)
- **AI Integration**: Google Gen AI SDK (`@google/genai` with Gemini 2.5 Flash)
- **Authentication**: `jsonwebtoken` (JWT) + `bcryptjs`
- **Validation**: `zod` schema validation middleware
- **File Upload & PDF Parsing**: `multer` (memory storage) + `pdf-parse`
- **Database Layer**: Supabase Client (`@supabase/supabase-js`) with fallback persistence

### **Database & Storage**
- **Database**: Supabase PostgreSQL
- **Storage**: Supabase Storage for resume PDF documents

---

## 📁 Project Structure

```
hackathon/
├── schema.sql                 # PostgreSQL database setup script for Supabase
├── README.md                  # Comprehensive setup & deployment guide
├── server/                    # Node.js + Express API Backend
│   ├── src/
│   │   ├── config/            # Supabase, DB & Gemini client configs
│   │   ├── controllers/       # Auth, Job, Candidate & AI controllers
│   │   ├── middleware/        # JWT Auth, Multer upload, Zod validate, Error handler
│   │   ├── routes/            # Express router modules
│   │   ├── schemas/           # Zod validation schemas
│   │   ├── services/          # Gemini AI, PDF parsing services
│   │   └── server.js          # Express app entry point
│   ├── .env.example           # Backend environment variables template
│   └── package.json
└── client/                    # React + Vite Frontend
    ├── src/
    │   ├── components/        # Reusable UI (Navbar, Sidebar, StatCard, ScoreBadge, RadarChart)
    │   ├── context/           # AuthContext (JWT & session state)
    │   ├── pages/             # Login, Register, Dashboard, Jobs, Upload, Analysis, Comparison, Profile
    │   ├── services/          # Axios API client wrapper
    │   ├── App.jsx            # Main app router layout
    │   ├── main.jsx           # React DOM root
    │   └── index.css          # Tailwind CSS & Glassmorphism styles
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🚀 Environment Variables Setup

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env` and update the secrets:

```env
PORT=5000
JWT_SECRET=smarthire_super_secret_jwt_key_2026_change_in_production
GEMINI_API_KEY=your_google_gemini_api_key
SUPABASE_URL=https://your-supabase-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🗄️ Database Setup (Supabase PostgreSQL)

1. Go to your [Supabase Dashboard](https://supabase.com) and create a new project.
2. Open the **SQL Editor**.
3. Copy and execute the contents of [`schema.sql`](file:///c:/Users/subha/OneDrive/Desktop/hackathon/schema.sql):

```sql
-- Users, Job Postings, Candidates, and AI Analyses tables
```

---

## 💻 Local Development Setup

### 1. Backend Server Setup

```bash
cd server
npm install
npm run dev
```

The backend server will run on `http://localhost:5000`.

### 2. Frontend Client Setup

Open a new terminal window:

```bash
cd client
npm install
npm run dev
```

The Vite dev server will run on `http://localhost:5173`.

---

## 📡 API Endpoints Reference

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register new recruiter account | ❌ |
| `POST` | `/api/auth/login` | Login recruiter & receive JWT token | ❌ |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | ✅ |
| `GET` | `/api/jobs` | Get list of job postings | ✅ |
| `POST` | `/api/jobs` | Create new target job posting | ✅ |
| `DELETE` | `/api/jobs/:id` | Delete job posting | ✅ |
| `POST` | `/api/candidates/upload` | Upload PDF resume & run AI analysis | ✅ |
| `GET` | `/api/candidates` | Get evaluated candidates (filter by `job_id`) | ✅ |
| `GET` | `/api/candidates/:id` | Get full Decision Intelligence report for candidate | ✅ |
| `DELETE` | `/api/candidates/:id` | Delete candidate record | ✅ |
| `POST` | `/api/ai/compare` | Run side-by-side comparison of 2–5 candidates | ✅ |
| `POST` | `/api/ai/reanalyze/:id` | Re-run Gemini AI evaluation on candidate | ✅ |

---

## 🌐 Production Deployment Guide

### **Frontend: Vercel**
1. Connect your GitHub repository to [Vercel](https://vercel.com).
2. Set **Root Directory** to `client`.
3. Framework Preset: **Vite**.
4. Set Environment Variable: `VITE_API_URL=https://your-backend-render-app.onrender.com/api`.
5. Deploy.

### **Backend: Render**
1. Connect your repository to [Render](https://render.com) as a **Web Service**.
2. Set **Root Directory** to `server`.
3. Build Command: `npm install`.
4. Start Command: `node src/server.js`.
5. Add Environment Variables (`PORT`, `JWT_SECRET`, `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `CLIENT_URL`).
6. Deploy.

### **Database: Supabase**
- Hosted automatically on Supabase PostgreSQL cloud infrastructure.

---

## 📄 License
MIT License. Built for Decision Intelligence HR Hackathon 2026.
