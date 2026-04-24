# Background Scheduling (Deadline Monitoring)

## Overview

Implements autonomous deadline monitoring using APScheduler. Tasks are automatically marked as "Missed" when their deadline passes, and students receive notifications (mockup).

---

## How It Works

### 1. Scheduler Initialization

- **When**: FastAPI app startup (in `lifespan` context manager)
- **Job**: `check_task_deadlines()` runs daily at 3 AM UTC
- **Trigger**: `CronTrigger(hour=3, minute=0)`

### 2. Deadline Audit Logic

```python
async def check_task_deadlines(db):
    # 1. Query MongoDB for all Pending tasks (efficient aggregation)
    # 2. Compare current_time vs task.deadline
    # 3. If overdue → update status to "Missed"
    # 4. Log flagged tasks
    # 5. Send notification (mockup)
    # 6. Store audit log in MongoDB
```

**Efficiency**: Uses MongoDB aggregation pipeline to filter tasks before loading into memory — avoids scanning entire user collection.

### 3. Notification System (Mockup)

```python
async def send_notification(user_id, task_id, task_title, user_name):
    # Logs to console
    # TODO: Replace with SendGrid/Twilio/Firebase
```

In production, replace with:
- Email: SendGrid, AWS SES
- SMS: Twilio
- Push: Firebase Cloud Messaging
- In-app: Store notification in MongoDB `notifications` collection

### 4. Error Handling

- Wrapped in `try/except` to prevent scheduler crash
- If MongoDB is unreachable, logs error and continues
- Scheduler runs independently of API requests

---

## Configuration

### Daily Schedule (Production)
```python
CronTrigger(hour=3, minute=0)  # 3 AM UTC daily
```

### Testing (Every 5 minutes)
Uncomment in `scheduler.py`:
```python
CronTrigger(minute='*/5')
```

---

## API Endpoints

### Manual Trigger (Admin)
```bash
POST /admin/trigger-deadline-audit
```

Runs the audit immediately without waiting for the schedule.

**Response:**
```json
{
  "message": "Deadline audit completed",
  "flagged_count": 2,
  "tasks": [
    {
      "userId": "USR-A3F8D2C1",
      "userName": "Arjun Mehta",
      "taskId": "TASK-C8F2G4B9",
      "taskTitle": "Ethereum Fundamentals",
      "deadline": "2026-04-20T00:00:00Z",
      "overdue_by_days": 4
    }
  ]
}
```

---

## MongoDB Collections

### deadline_audits (new)
```javascript
{
  "_id": ObjectId("..."),
  "timestamp": "2026-04-24T03:00:00Z",
  "flagged_count": 2,
  "tasks": [
    {
      "userId": "USR-A3F8D2C1",
      "userName": "Arjun Mehta",
      "taskId": "TASK-C8F2G4B9",
      "taskTitle": "Ethereum Fundamentals",
      "deadline": "2026-04-20T00:00:00Z",
      "overdue_by_days": 4
    }
  ]
}
```

---

## Testing

### 1. Test directly
```bash
python backend/scheduler.py
```

### 2. Test via API
```bash
# Start server
python backend/main.py

# Trigger manual audit
curl -X POST http://localhost:8000/admin/trigger-deadline-audit
```

### 3. Check logs
Look for:
```
🕐 Starting deadline audit...
⚠️  Task TASK-X marked as MISSED for user USR-Y (overdue by 3 days)
📧 [NOTIFICATION] Sending deadline alert to...
✅ Deadline audit complete. Flagged 2 overdue tasks.
```

---

## Scalability & Safety

✅ **Efficient queries** — MongoDB aggregation filters before loading  
✅ **Error handling** — Catches DB failures without crashing scheduler  
✅ **No overlapping runs** — `max_instances=1` prevents concurrent executions  
✅ **Graceful shutdown** — Waits for jobs to finish on app shutdown  
✅ **Audit trail** — Stores results in `deadline_audits` collection  

---

## Production Deployment

1. **Set correct timezone**: APScheduler uses UTC by default
2. **Enable real notifications**: Replace mockup with email/SMS service
3. **Adjust schedule**: Daily at 3 AM may not suit all timezones
4. **Monitor logs**: Use centralized logging (Datadog, CloudWatch)
5. **Add alerting**: Notify ops team if audit fails repeatedly

---

## Next Steps

- Implement real email/SMS notifications
- Add in-app notification UI in frontend
- Create "Remind Me" feature (alert 48h before deadline)
- Add admin dashboard to view audit history

---

**All background scheduling requirements complete!**
