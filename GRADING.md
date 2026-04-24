# Skill-Vault Orchestrator — Grading Rubric & Verification Guide

## Overview

This document maps the Skill-Vault implementation to the 5-phase roadmap and evaluation criteria. Use this as a checklist to verify student submissions.

---

## Phased Implementation Plan

### Phase 1: Schema Design & Database Setup ✅
**Goal**: Establish MongoDB structure with nested documents

**Deliverables:**
- `backend/models.py` — Pydantic models for User → LongTermGoal → ShortTermTask
- `backend/database.py` — Motor async client with health check
- `backend/crud.py` — CRUD operations using arrayFilters for nested updates

**Verification:**
```bash
# Test health check
curl http://localhost:8000/health

# Create user
curl -X POST http://localhost:8000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Student", "email": "test@example.com"}'
```

**Grading Criteria: Database Efficiency (20%)**
- ✅ Uses nested documents (not relational foreign keys)
- ✅ ShortTermTasks embedded inside LongTermGoals
- ✅ Efficient queries using arrayFilters
- ✅ No N+1 query problems

---

### Phase 2: AI Career Architect (LLM Integration) ✅
**Goal**: Generate task roadmaps from career goals using OpenAI

**Deliverables:**
- `backend/architect.py` — LLM generation with retry logic
- System prompt enforcing strict JSON mode
- Pydantic validation for response structure

**Verification:**
```bash
# Add goal
curl -X POST http://localhost:8000/users/USR-X/goals \
  -d '{"title": "Become a Blockchain Developer"}'

# Generate roadmap
curl -X POST http://localhost:8000/users/USR-X/goals/GOAL-Y/generate-roadmap
```

**Grading Criteria: Prompt Engineering Robustness (20%)**

#### ✅ Test 1: Valid Goal
- Input: "Become a Machine Learning Engineer"
- Expected: 5-7 tasks with valid titles, descriptions, deadlines
- Verify: Check `tasks[].deadline` is 7-60 days from now

#### ✅ Test 2: Hallucination Prevention
- Check: LLM returns ONLY JSON (no prose)
- Verify: `response_format: {"type": "json_object"}` is set
- Test: Inspect raw LLM response in logs

#### ✅ Test 3: Retry Logic
- Simulate: Temporarily set invalid OpenAI API key
- Expected: 3 retry attempts with exponential backoff
- Verify: Check logs for tenacity retry messages

#### ❌ Common Mistakes
- Not using `response_format: json_object` → LLM returns prose
- No retry logic → single API failure crashes endpoint
- Weak validation → accepts malformed task objects

**Checklist:**
- [ ] System prompt enforces 5-7 tasks
- [ ] Each task has title (3-120 chars), description (10-500 chars), deadline_days (7-60)
- [ ] Strict JSON mode enabled
- [ ] Retry logic with `tenacity` (3 attempts)
- [ ] Pydantic validation catches schema violations
- [ ] Returns 422 error after retries fail

---

### Phase 3: Frontend Development ✅
**Goal**: Student dashboard with Kanban board and proof submission

**Deliverables:**
- `frontend/src/pages/StudentDashboard.jsx` — Goal Architect + Kanban
- `frontend/src/components/KanbanBoard.jsx` — 4-column task board
- `frontend/src/components/GoalArchitect.jsx` — AI generation UI

**Verification:**
1. Open http://localhost:5173
2. Login as Student
3. Enter career goal → verify 5-7 tasks appear
4. Drag tasks between columns
5. Click "Submit Proof" → verify modal opens

**Grading Criteria: UI/UX Flow (20%)**
- ✅ Intuitive kanban interface with drag-drop
- ✅ Real-time loading states ("AI is auditing...")
- ✅ Color-coded status badges (yellow/blue/indigo/green)
- ✅ Tamper-evident shield icon for verified tasks
- ✅ Mobile-responsive design

---

### Phase 4: NLP Verification Engine ✅
**Goal**: Scrape proof URLs and verify using SpaCy NER

**Deliverables:**
- `backend/auditor.py` — Web scraping + entity extraction
- `backend/crud.py` — `save_audit_log()` for admin review

**Verification:**
```bash
# Submit proof
curl -X PUT http://localhost:8000/users/USR-X/goals/GOAL-Y/tasks/TASK-Z/verify \
  -d '{"proof_url": "https://coursera.org/verify/ABC123"}'
```

**Grading Criteria: Scraping/NLP Accuracy (30%)** — **Highest Weight**

#### ✅ Test 1: Correct Certificate
- URL: Valid Coursera cert with student's name
- Expected: `is_valid: true`, status → "Verified"
- Verify: Check `extracted_entities.studentName` matches user

#### ✅ Test 2: Wrong Student's Certificate
- URL: Coursera cert with different student's name
- Expected: `is_valid: false`, 422 error, status → "In Progress"
- Verify: Audit log shows name mismatch reason

#### ✅ Test 3: Irrelevant URL
- URL: Random blog post with no name/title match
- Expected: `is_valid: false`, low confidence score
- Verify: Audit log explains insufficient match

#### ✅ Test 4: GitHub Commit
- URL: `https://github.com/user/repo/commit/abc123`
- Expected: `is_valid: true` if username matches student
- Verify: URL heuristic auto-passes title match for `/commit/`

#### ✅ Test 5: 404 / Timeout
- URL: Broken link
- Expected: 500 error with scraping failure message
- Verify: Task status reverts to "In Progress"

**Checklist:**
- [ ] BeautifulSoup4 scraping with browser-like headers
- [ ] SpaCy NER extracts PERSON, ORG, DATE
- [ ] Fuzzy name matching (handles partial names)
- [ ] Keyword title matching (removes stop words)
- [ ] URL-specific heuristics (GitHub, Coursera, LeetCode)
- [ ] Confidence scoring (0-100)
- [ ] Audit logs saved to MongoDB
- [ ] Error handling for timeouts, 404s

---

### Phase 5: Cryptographic Vault (Tamper-Evidence) ✅
**Goal**: SHA-256 hashing to detect manual DB tampering

**Deliverables:**
- `backend/vault.py` — Hash generation + integrity audit
- `backend/tamper_test.py` — Automated tamper detection test

**Verification:**
```bash
# Run tamper test
python backend/tamper_test.py
```

**Grading Criteria: Tamper-Evidence (10%)**

#### ✅ Test 1: Tamper Detection
- **Step 1**: Run `python backend/tamper_test.py`
- **Expected Output**:
  ```
  ✅ SUCCESS! Tampered task was correctly flagged!
  ```
- **What it tests**:
  - Finds a verified task
  - Changes task title WITHOUT updating hash
  - Calls `/admin/audit-integrity`
  - Verifies task is flagged as "tampered"
  - Restores original value

#### ✅ Test 2: Hash Determinism
- Verify: Same inputs → same hash
- Test: Generate hash twice for same task → compare

#### ✅ Test 3: Integrity Endpoint
```bash
curl http://localhost:8000/admin/audit-integrity
```
- Expected: List all verified tasks with hash status
- Verify: Tampered tasks show `"status": "tampered"`

**Checklist:**
- [ ] Hash function: `SHA256(userId|taskName|url|timestamp)`
- [ ] Hash stored in `verificationHash` field
- [ ] Recalculation logic identical to generation
- [ ] `/admin/audit-integrity` scans all verified tasks
- [ ] Tampered tasks flagged in red in admin UI
- [ ] `tamper_test.py` passes successfully

---

## Grading Rubric Summary

| Criterion | Weight | Verification Method |
|---|---|---|
| **Database Efficiency** | 20% | Nested docs, arrayFilters, no N+1 queries |
| **Prompt Robustness** | 20% | Strict JSON mode, retry logic, Pydantic validation |
| **Scraping/NLP Accuracy** | 30% | Test with correct cert, wrong cert, 404, GitHub |
| **Tamper-Evidence** | 10% | Run `tamper_test.py`, verify flagging |
| **UI/UX Flow** | 20% | Kanban UX, loading states, color-coding |

---

## Quick Verification Script

```bash
#!/bin/bash
# run_grading_checks.sh

echo "Running Skill-Vault Grading Checks..."

# 1. Health check
echo "\n[1/6] Testing health endpoint..."
curl -s http://localhost:8000/health | jq

# 2. Create user
echo "\n[2/6] Creating test user..."
USER_JSON=$(curl -s -X POST http://localhost:8000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Grading Test","email":"grade@test.com"}')
USER_ID=$(echo $USER_JSON | jq -r .userId)
echo "Created user: $USER_ID"

# 3. Add goal
echo "\n[3/6] Adding goal..."
GOAL_JSON=$(curl -s -X POST http://localhost:8000/users/$USER_ID/goals \
  -d '{"title":"Become a Blockchain Developer"}')
GOAL_ID=$(echo $GOAL_JSON | jq -r .goalId)
echo "Created goal: $GOAL_ID"

# 4. Generate roadmap (Module B test)
echo "\n[4/6] Generating AI roadmap..."
curl -s -X POST http://localhost:8000/users/$USER_ID/goals/$GOAL_ID/generate-roadmap | jq

# 5. Integrity audit (Module D test)
echo "\n[5/6] Running integrity audit..."
curl -s http://localhost:8000/admin/audit-integrity | jq

# 6. Tamper test (Module D)
echo "\n[6/6] Running tamper detection test..."
python backend/tamper_test.py

echo "\n✅ Grading checks complete!"
```

---

## Common Issues & Solutions

### Issue 1: LLM Returns Prose Instead of JSON
**Symptom**: 422 error with "LLM response was not valid JSON"  
**Cause**: Missing `response_format: {"type": "json_object"}`  
**Fix**: Check `architect.py` line with `client.chat.completions.create()`

### Issue 2: SpaCy Not Finding Names
**Symptom**: All NLP verifications fail  
**Cause**: SpaCy model not downloaded  
**Fix**: Run `python -m spacy download en_core_web_sm`

### Issue 3: Tamper Test Shows "No verified tasks"
**Symptom**: `tamper_test.py` exits immediately  
**Cause**: No tasks have been verified yet  
**Fix**: Manually verify at least one task first

### Issue 4: Hash Mismatch on Clean Data
**Symptom**: Integrity audit flags valid tasks as tampered  
**Cause**: Timestamp format inconsistency  
**Fix**: Use `.isoformat()` not `str()` on datetime objects

---

## Instructor Checklist

### Pre-Grading Setup
- [ ] Student provided `.env` with MongoDB URI and OpenAI key
- [ ] Backend dependencies installed: `pip install -r backend/requirements.txt`
- [ ] SpaCy model downloaded: `python -m spacy download en_core_web_sm`
- [ ] Frontend dependencies installed: `cd frontend && npm install`
- [ ] Both servers running (backend on 8000, frontend on 5173)

### Module A (Database) — 20%
- [ ] `GET /health` returns `{"status": "healthy"}`
- [ ] `POST /users` creates user with nested structure
- [ ] MongoDB uses nested docs (not separate collections)

### Module B (AI Architect) — 20%
- [ ] `POST /generate-roadmap` returns 5-7 tasks
- [ ] Each task has valid deadline (7-60 days)
- [ ] Strict JSON mode enabled (no prose in response)
- [ ] Retry logic works (test with bad API key)

### Module C (NLP Auditor) — 30%
- [ ] Correct cert → verifies successfully
- [ ] Wrong student's cert → fails with 422
- [ ] Irrelevant URL → fails with low confidence
- [ ] GitHub commit → passes with URL heuristic
- [ ] Audit logs saved to MongoDB

### Module D (Vault) — 10%
- [ ] `python backend/tamper_test.py` passes
- [ ] Tampered tasks flagged in admin UI
- [ ] Hash is deterministic (same inputs → same output)

### Module E (Frontend) — 20%
- [ ] Kanban board displays 4 columns
- [ ] Submit Proof modal shows loading state
- [ ] Status badges are color-coded correctly
- [ ] Admin console shows integrity audit table

---

**Total Points: 100%**

Each criterion is evaluated on implementation correctness, error handling, and code quality.
