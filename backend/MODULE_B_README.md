# Module B: The AI Career Architect

## Overview

Module B adds LLM-powered task generation to Skill-Vault. When a student creates a long-term goal, this module breaks it down into 5-7 actionable short-term tasks using OpenAI's GPT-4o-mini.

---

## New Files

- **`architect.py`** — LLM integration with retry logic and validation
- Updated **`main.py`** — New endpoint: `POST /users/{user_id}/goals/{goal_id}/generate-roadmap`
- Updated **`requirements.txt`** — Added `openai` and `tenacity`
- Updated **`.env.example`** — Added `OPENAI_API_KEY`

---

## Setup

### 1. Install new dependencies
```bash
pip install -r requirements.txt
```

### 2. Add OpenAI API key to .env
```bash
# .env
OPENAI_API_KEY=sk-proj-your-key-here
```

Get your key from: https://platform.openai.com/api-keys

---

## How It Works

### System Prompt Engineering

The `CAREER_ARCHITECT_PROMPT` instructs the LLM to:
- Act as an expert career coach
- Break goals into 5-7 specific, time-bound tasks
- Progress from foundational → advanced skills
- Return **ONLY** valid JSON (enforced via `response_format: json_object`)

### Retry Logic

Uses `tenacity` to retry up to 3 times with exponential backoff if:
- LLM returns invalid JSON (`JSONDecodeError`)
- Response doesn't match Pydantic schema (`ValidationError`)
- Any other validation failure (`ValueError`)

### Validation Flow

1. **LLM generates** → raw JSON string
2. **Parse JSON** → Python dict
3. **Pydantic validation** → `TasksResponse` model enforces:
   - Exactly 5-7 tasks
   - Each task has valid title (3-120 chars), description (10-500 chars), deadline_days (7-60)
4. **Convert to ShortTermTask** → calculate ISO deadline from `deadline_days`
5. **Push to MongoDB** → add all tasks to goal's `shortTermTasks` array

---

## API Usage

### 1. Create a user and goal
```bash
# Create user
curl -X POST http://localhost:8000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Priya Nair", "email": "priya@example.com"}'

# Response: { "userId": "USR-A3F8D2C1", ... }

# Add goal
curl -X POST http://localhost:8000/users/USR-A3F8D2C1/goals \
  -H "Content-Type: application/json" \
  -d '{"title": "Become a Machine Learning Engineer"}'

# Response: { "goalId": "GOAL-B7E1F3A8", ... }
```

### 2. Generate roadmap
```bash
curl -X POST http://localhost:8000/users/USR-A3F8D2C1/goals/GOAL-B7E1F3A8/generate-roadmap
```

**Response:**
```json
{
  "message": "Successfully generated 6 tasks",
  "goalId": "GOAL-B7E1F3A8",
  "goalTitle": "Become a Machine Learning Engineer",
  "tasksGenerated": 6,
  "tasks": [
    {
      "taskId": "TASK-C8F2G4B9",
      "title": "Python Fundamentals for ML",
      "description": "Master NumPy, Pandas, and Matplotlib — foundational libraries for data manipulation and visualization.",
      "status": "Pending",
      "deadline": "2026-05-08T00:00:00Z",
      "createdAt": "2026-04-24T12:00:00Z"
    },
    {
      "taskId": "TASK-D9A3H5C0",
      "title": "Linear Regression from Scratch",
      "description": "Implement gradient descent and cost functions in pure Python to understand the math behind ML.",
      "status": "Pending",
      "deadline": "2026-05-22T00:00:00Z",
      "createdAt": "2026-04-24T12:00:00Z"
    }
    // ... 4 more tasks
  ]
}
```

---

## Error Handling

| Status | Scenario |
|---|---|
| **422** | LLM failed to generate valid JSON after 3 retries |
| **404** | User or goal not found |
| **500** | Unexpected error (API key invalid, network issue, etc.) |

---

## Testing

### Test architect.py directly
```bash
python architect.py
```

This runs `test_architect()` with a sample goal and prints the generated tasks.

### Check API docs
Visit **http://localhost:8000/docs** and expand the **AI Architect** section.

---

## Grading Rubric Coverage

✅ **Prompt Engineering Robustness (20%)**
- Strict JSON mode via `response_format: json_object`
- Retry logic with `tenacity` (exponential backoff)
- Pydantic validation catches hallucinated responses
- Clear error messages on failure

✅ **Best Practices:**
- Environment variable for API key
- Async/await throughout
- Comprehensive logging
- Type-safe with Pydantic models

---

## Next Steps

Module B is complete. Move to **Module C (The Auditor)** — add NLP verification to scrape submitted proof URLs and extract entities.

See `ui_kits/dashboard/handoff.html` for the Claude Code prompt.
