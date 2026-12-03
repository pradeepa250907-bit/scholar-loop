# ScholarLoop — Closed-Loop AI Study OS

ScholarLoop is a unified, closed-loop student learning web application that connects **Class Notes & Folders**, a **Dual-Mode Doubt Chatbot**, **Study Schedules with "Last Date" Reminders & Timers**, **Syllabus-Based Mock Tests**, and **Language & Skill Learning Sprints** into one adaptive workflow.

---

## Why ScholarLoop? (The Closed-Loop Difference)

Most student tools are disconnected: failing a quiz does not update your study plan, and generic AI chatbots often hallucinate intermediate math steps or ignore your class syllabus. ScholarLoop connects every module:

- **Notes → Doubt Solver:** Theory answers are retrieved directly from your saved folder notes and formatted with neat subheadings, bullet points, and source citations.
- **Symbolic Math Verification:** Numerical sums and equations are solved step-by-step and verified symbolically (`mathjs`) to check `LHS = RHS`.
- **Tests → Auto-Scheduled Revision:** Weak topics detected in the Mock Test Center can be auto-scheduled into your Study Planner with verification checklists and deadlines before your exam.

---

## Key Features

### 1. Class Notes & Folders Hub
- Create color-coded subject folders (`Mathematics`, `Physics`, `Computer Science`, or custom folders).
- **Upload Files** (`.txt`, `.md`, `.csv`, `.json`, `.pdf` text extraction, and images with inline preview) or write directly in the **Built-in Notepad**.
- Search across all notes and tags, or jump straight into asking doubts on any folder.

### 2. Dual-Mode Doubt Clarification Chatbot
- **Sums / Numericals:** Step-by-step cards with explanations and symbolic verification for linear equations, quadratics, 2-variable systems, derivatives, polynomial integrals, percentages, interest, averages, speed/distance/time, and BODMAS arithmetic.
- **Theory Doubts:** Automatically structures explanations into **Subheadings + Crisp Bullet Points** + a **Key Exam Takeaway** grounded in your saved notes.
- **Offline-First + Optional Live AI:** Runs locally out of the box with no API key required, with optional support for connecting a Google Gemini or OpenAI API key in **Settings**.

### 3. Study Schedule, "Last Date" Reminders, Checklist & Timers
- Add study tasks with scheduled date/time, **Last Date (deadline)** countdown alerts (`Overdue`, `Last Date: Today!`, `Due in Xd`), and multi-step **verification checklists**.
- Integrated **Study Timer** (`25m Pomodoro`, `50m Deep`, `15m Sprint`, `5m Break`) bound directly to your selected task.

### 4. Syllabus-to-Mock-Test Center
- Paste your syllabus, import topics directly from your **Notes Folders**, or load curated reference syllabi.
- Take timed tests with a question navigator, get instant grading + step-by-step explanations, and auto-schedule weak topics back into your planner.

### 5. Language & Skill Learning Sprint Lab
- Pick or create any language or skill goal (e.g., Spanish, Japanese, Python, Public Speaking) with a custom period (3–30 days) and daily minutes.
- Generates day-by-day micro-task checklists, active-recall flashcards (`New` / `Learning` / `Mastered`), and a dedicated practice timer.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Lucide Icons
- **Symbolic Math & Engines:** `mathjs`, custom Note-RAG & Syllabus Test Generators
- **Persistence:** Browser `localStorage` + zero-dependency Node.js HTTP API (`server/index.mjs`) saving to `data/db.json`
- **Testing:** Built-in Node.js test runner (`node --test`)

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v20+ recommended)

### Installation & Running Locally

```powershell
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/scholar-loop.git
cd scholar-loop

# 2. Install dependencies
npm install

# 3. Run unit tests
npm test

# 4. Build and start the production app + persistence server
npm run build
npm start
```

Open **http://localhost:3001** in your browser.

For hot-reloading development mode:
```powershell
npm run dev
```
Then open **http://localhost:5173**.

---

## Project Structure

```text
scholar-loop/
├── server/
│   └── index.mjs              # Node.js persistence API (/api/db, /api/health) & static server
├── src/
│   ├── components/            # Overview, Notes, Chatbot, Planner, Test Center, Sprint Lab, Settings
│   ├── engines/               # Symbolic math solver, Note RAG, Test & Sprint generators, Seed data
│   ├── store/                 # State & storage synchronization (useStudyStore.ts)
│   ├── styles/                # Application styling (app.css)
│   ├── types/                 # Shared TypeScript interfaces (study.ts)
│   └── utils/                 # Deadline & timer helpers (dateUtils.ts)
├── tests/
│   └── engines.test.mjs       # Automated unit tests for core engines
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Author

- **Name:** Pradeepa V
- **GitHub:** https://github.com/pradeepa250907-bit
- 
