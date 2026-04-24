# Skill-Vault Backend — Module A

## Quick Start

### 1. Install dependencies
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure MongoDB Atlas
1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Add your IP to Network Access (or use `0.0.0.0/0` for development)
3. Create a database user with read/write permissions
4. Copy your connection string

### 3. Set environment variables
```bash
cp .env.example .env
# Edit .env with your MongoDB URI
```

### 4. Run the API
```bash
python main.py
# Or with uvicorn directly:
uvicorn main:app --reload
```

API docs will be available at: **http://localhost:8000/docs**

---

## Architecture

```
backend/
├── models.py      # Pydantic models (User → LongTermGoal → ShortTermTask)
├── database.py    # Motor async MongoDB client + connection handling
├── crud.py        # CRUD operations for nested documents
├── main.py        # FastAPI app with endpoints
├── requirements.txt
└── .env           # Environment variables (not in git)
```

---

## API Endpoints

### Health
- `GET /health` — Check API + DB status

### Users
- `POST /users` — Create new student
- `GET /users/{user_id}` — Get user by ID
- `GET /users/email/{email}` — Get user by email

### Goals
- `POST /users/{user_id}/goals` — Add a long-term goal
- `GET /users/{user_id}/goals` — List all goals with tasks
- `GET /users/{user_id}/goals/{goal_id}` — Get specific goal

### Tasks
- `POST /users/{user_id}/goals/{goal_id}/tasks` — Add task to goal
- `GET /users/{user_id}/goals/{goal_id}/tasks/{task_id}` — Get specific task
- `PATCH /users/{user_id}/goals/{goal_id}/tasks/{task_id}/status` — Update task status

---

## Example Usage

### 1. Create a user
```bash
curl -X POST http://localhost:8000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Arjun Mehta", "email": "arjun@example.com"}'
```

Response:
```json
{
  "userId": "USR-A3F8D2C1",
  "name": "Arjun Mehta",
  "email": "arjun@example.com",
  "longTermGoals": [],
  "createdAt": "2026-04-24T12:00:00Z"
}
```

### 2. Add a goal
```bash
curl -X POST http://localhost:8000/users/USR-A3F8D2C1/goals \
  -H "Content-Type: application/json" \
  -d '{"title": "Become a Blockchain Security Researcher"}'
```

### 3. Add a task to the goal
```bash
curl -X POST http://localhost:8000/users/USR-A3F8D2C1/goals/GOAL-B7E1F3A8/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Ethereum Fundamentals",
    "description": "Learn EVM, gas mechanics, and account types",
    "deadline": "2026-05-15T00:00:00Z"
  }'
```

---

## MongoDB Schema

```javascript
// users collection
{
  "_id": ObjectId("..."),
  "userId": "USR-A3F8D2C1",
  "name": "Arjun Mehta",
  "email": "arjun@example.com",
  "createdAt": ISODate("2026-04-24T12:00:00Z"),
  "longTermGoals": [
    {
      "goalId": "GOAL-B7E1F3A8",
      "title": "Become a Blockchain Security Researcher",
      "createdAt": ISODate("2026-04-24T12:05:00Z"),
      "shortTermTasks": [
        {
          "taskId": "TASK-C8F2G4B9",
          "title": "Ethereum Fundamentals",
          "description": "Learn EVM, gas mechanics, and account types",
          "status": "Pending",
          "deadline": ISODate("2026-05-15T00:00:00Z"),
          "verificationUrl": null,
          "verificationHash": null,
          "verifiedAt": null,
          "createdAt": ISODate("2026-04-24T12:10:00Z")
        }
      ]
    }
  ]
}
```

---

## Grading Rubric Coverage

✅ **Database Efficiency (20%)** — Uses nested documents (not relational). ShortTermTasks live inside LongTermGoals using MongoDB's array operators.

✅ **Best Practices:**
- Environment variables for secrets
- Async/await throughout (Motor driver)
- Pydantic validation on all inputs
- Error handling for connection failures
- Lifespan context manager for startup/shutdown
- ArrayFilters for nested updates

---

## Next Steps

Module A is complete. Move to **Module B (The Architect)** — add LLM integration to generate tasks from career goals.

See `handoff.html` for the Claude Code prompt to build Module B.
