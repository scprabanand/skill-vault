# Skill-Vault Orchestrator

AI-driven career goal tracking system with NLP verification and tamper-evident hashing.

---

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- MongoDB Atlas account (free tier)
- OpenAI API key

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Download SpaCy model (required for NLP)
python -m spacy download en_core_web_sm

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI and OpenAI API key
```

**Required Environment Variables (.env):**
```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
DATABASE_NAME=skillvault
OPENAI_API_KEY=sk-proj-your-key-here
```

**Run backend:**
```bash
python main.py
# API docs: http://localhost:8000/docs
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure API endpoint (optional)
cp .env.example .env
# Default: http://localhost:8000

# Run development server
npm run dev
# Visit: http://localhost:5173
```

---

## Project Structure

```
Skill-Vault/
├── backend/                    # FastAPI + MongoDB
│   ├── models.py              # Pydantic models (User → Goal → Task)
│   ├── database.py            # Motor async MongoDB client
│   ├── crud.py                # CRUD operations
│   ├── architect.py           # Module B: LLM task generation
│   ├── auditor.py             # Module C: NLP verification
│   ├── vault.py               # Module D: SHA-256 hashing
│   ├── scheduler.py           # Background deadline monitoring
│   ├── main.py                # FastAPI app entry point
│   ├── tamper_test.py         # Tamper detection verification script
│   └── requirements.txt
│
├── frontend/                   # React + Vite + Tailwind
│   ├── src/
│   │   ├── pages/
│   │   │   ├── StudentDashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── components/
│   │   │   ├── GoalArchitect.jsx
│   │   │   └── KanbanBoard.jsx
│   │   └── api/client.js
│   └── package.json
│
├── ui_kits/dashboard/          # HTML prototypes
│   ├── landing.html           # Project landing page
│   ├── index.html             # Student dashboard prototype
│   ├── admin.html             # Admin panel prototype
│   ├── dataflow.html          # Architecture diagram
│   └── handoff.html           # Claude Code implementation guide
│
└── GRADING.md                  # Instructor verification checklist
```

---

## Architecture

### 4-Module Backend

| Module | File | Purpose |
|---|---|---|
| **A — Schema** | `models.py`, `database.py`, `crud.py` | MongoDB nested docs (User → Goal → Task) |
| **B — Architect** | `architect.py` | LLM generates 5-7 tasks from career goal |
| **C — Auditor** | `auditor.py` | Scrapes proof URL + SpaCy NER verification |
| **D — Vault** | `vault.py` | SHA-256 tamper-evident hashing |

### Data Flow

```
1. Student submits goal → OpenAI generates tasks → Saved to MongoDB
2. Student submits proof URL → BeautifulSoup scrapes → SpaCy extracts entities → Verify
3. On verification → Generate SHA-256 hash → Store in DB
4. Admin audits → Recalculate hashes → Flag tampering
5. Scheduler checks deadlines daily → Mark overdue tasks
```

---

## API Endpoints

### Core Endpoints

| Method | Endpoint | Module | Description |
|---|---|---|---|
| `GET` | `/health` | System | Health check |
| `POST` | `/users` | A | Create student |
| `POST` | `/users/{id}/goals` | A | Add goal |
| `POST` | `/users/{id}/goals/{gid}/generate-roadmap` | B | AI task generation |
| `PUT` | `/users/{id}/goals/{gid}/tasks/{tid}/verify` | C | NLP verification |
| `GET` | `/admin/audit-integrity` | D | Tamper detection |
| `POST` | `/admin/trigger-deadline-audit` | Scheduler | Manual deadline check |

**Full API Docs:** http://localhost:8000/docs

---

## Testing & Verification

### Test Module B (AI Architect)
```bash
python backend/architect.py
```

### Test Module C (NLP Auditor)
```bash
python backend/auditor.py
```

### Test Module D (Tamper Detection)
```bash
python backend/tamper_test.py
```
**Expected output:**
```
✅ SUCCESS! Tampered task was correctly flagged!
```

### Test Scheduler
```bash
curl -X POST http://localhost:8000/admin/trigger-deadline-audit
```

---

## Grading Rubric

| Criterion | Weight | Verification |
|---|---|---|
| **Database Efficiency** | 20% | Nested docs, arrayFilters |
| **Prompt Robustness** | 20% | Strict JSON mode, retry logic |
| **Scraping/NLP Accuracy** | 30% | Test with valid/invalid certs |
| **Tamper-Evidence** | 10% | Run `tamper_test.py` |
| **UI/UX Flow** | 20% | Kanban UX, loading states |

See **[GRADING.md](GRADING.md)** for detailed verification checklist.

---

## Key Technologies

**Backend:**
- FastAPI (async Python web framework)
- Motor (async MongoDB driver)
- OpenAI GPT-4o-mini (task generation)
- SpaCy (NER entity extraction)
- BeautifulSoup4 (web scraping)
- APScheduler (background jobs)
- SHA-256 (hashlib for tamper-evidence)

**Frontend:**
- React 18
- Vite (build tool)
- Tailwind CSS
- React Query (state management)
- Axios (HTTP client)

**Database:**
- MongoDB Atlas (cloud-hosted)

---

## Deployment

### Backend (Railway / Render / Fly.io)

1. Set environment variables in platform dashboard
2. Use `gunicorn` for production:
   ```bash
   gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
   ```

### Frontend (Vercel / Netlify / Cloudflare Pages)

1. Build:
   ```bash
   cd frontend
   npm run build
   ```
2. Deploy `dist/` folder

---

## Troubleshooting

### "SpaCy model not found"
```bash
python -m spacy download en_core_web_sm
```

### "LLM returns prose instead of JSON"
- Check `architect.py` has `response_format: {"type": "json_object"}`

### "Tamper test fails"
- Verify at least one task first
- Check MongoDB connection
- Ensure backend is running on port 8000

### "All NLP verifications fail"
- Check SpaCy model is installed
- Test with known-good Coursera cert URL

---

## Documentation

- **[GRADING.md](GRADING.md)** — Instructor verification checklist
- **[backend/MODULE_B_README.md](backend/MODULE_B_README.md)** — AI Architect docs
- **[backend/MODULE_C_README.md](backend/MODULE_C_README.md)** — NLP Auditor docs
- **[backend/MODULE_D_README.md](backend/MODULE_D_README.md)** — Vault docs
- **[backend/SCHEDULER_README.md](backend/SCHEDULER_README.md)** — Background jobs
- **[frontend/README.md](frontend/README.md)** — React app setup

---

## License

MIT License — See LICENSE file for details.

---

## Contact

For questions or issues:
- Open an issue on GitHub
- Email: support@skillvault.example.com

---

**Built with ❤️ for the Skill-Vault project**
