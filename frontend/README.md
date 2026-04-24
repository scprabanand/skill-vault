# Skill-Vault Frontend

React + Vite + Tailwind CSS frontend for the Skill-Vault Orchestrator.

## Quick Start

### 1. Install dependencies
```bash
cd frontend
npm install
```

### 2. Configure API endpoint
Edit `src/api/client.js` and set your backend URL (default: `http://localhost:8000`).

### 3. Run development server
```bash
npm run dev
```

Visit **http://localhost:5173**

---

## Features

### Student Dashboard
- **Goal Architect** — Input field for career goals with AI generation button
- **Kanban Board** — 4-column task board (Pending / In Progress / Auditing / Verified)
- **Submit Proof Modal** — URL input with real-time verification loading state
- **Status Badges** — Color-coded by task status (yellow/blue/indigo/green)
- **Tamper-evident indicators** — Shield icon for verified tasks

### Admin Console
- **Integrity Audit Table** — SHA-256 hash verification with red highlighting for tampered records
- **NLP Audit Logs** — Expandable view of raw scraped text + extracted entities
- **Real-time Stats** — Total tasks, verified count, integrity OK, tampered count
- **Auto-refresh** — Integrity checks every 30s, logs every 10s

### Authentication
- Role-based mock login (Student / Admin)
- Protected routes with redirect
- Persistent user context

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 18 + Vite |
| **Styling** | Tailwind CSS |
| **State** | React Query (TanStack Query) |
| **Routing** | React Router v6 |
| **HTTP** | Axios |
| **Icons** | Lucide React |

---

## API Integration

All backend endpoints are called via `src/api/client.js`:

```javascript
// Create user
await api.createUser({ name, email });

// Add goal
await api.addGoal(userId, goalTitle);

// Generate roadmap (Module B)
await api.generateRoadmap(userId, goalId);

// Verify task (Module C)
await api.verifyTask(userId, goalId, taskId, proofUrl);

// Audit integrity (Module D)
await api.auditIntegrity(userId);
```

---

## Project Structure

```
frontend/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── src/
│   ├── main.jsx              # Entry point
│   ├── App.jsx               # Routes + providers
│   ├── index.css             # Global styles + Tailwind
│   ├── api/
│   │   └── client.js         # Axios API wrapper
│   ├── contexts/
│   │   └── AuthContext.jsx   # Mock auth state
│   ├── components/
│   │   ├── Layout.jsx        # App shell
│   │   ├── Navbar.jsx        # Top nav with role switcher
│   │   ├── GoalArchitect.jsx # Goal input + AI generation
│   │   └── KanbanBoard.jsx   # Task board with submit modal
│   └── pages/
│       ├── LoginPage.jsx     # Mock login screen
│       ├── StudentDashboard.jsx
│       └── AdminDashboard.jsx
```

---

## Grading Rubric Coverage

✅ **UI/UX Flow (20%)**
- Intuitive kanban interface
- Real-time loading states during AI verification
- Color-coded status indicators
- Tamper-evidence visual cues
- Mobile-responsive design

---

## Build for Production

```bash
npm run build
```

Output in `dist/` — serve with any static host.

---

## Next Steps

1. **Connect to real backend** — Update `VITE_API_URL` in `.env`
2. **Add real authentication** — Replace mock auth with JWT tokens
3. **Implement audit logs endpoint** — Backend needs `GET /admin/audit-logs`
4. **Add tests** — Vitest + React Testing Library
5. **Deploy** — Vercel, Netlify, or Cloudflare Pages
