# Deployment Guide — Skill-Vault Backend

## Overview

This guide covers production deployment of the Skill-Vault FastAPI backend to Render, Railway, or AWS.

---

## Pre-Deployment Checklist

- [ ] MongoDB Atlas cluster created and configured
- [ ] MongoDB user created with read/write permissions
- [ ] OpenAI API key obtained
- [ ] Frontend deployment URL known (for CORS)
- [ ] All environment variables documented

---

## Option 1: Deploy to Render

### 1. Create Render Account
Sign up at [render.com](https://render.com)

### 2. Create Web Service
1. Click "New +" → "Web Service"
2. Connect your GitHub repository
3. Configure service:
   - **Name**: `skillvault-api`
   - **Region**: Choose closest to your users
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: Python 3
   - **Build Command**: 
     ```bash
     pip install -r requirements.txt && python -m spacy download en_core_web_sm
     ```
   - **Start Command**:
     ```bash
     gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT --timeout 120
     ```

### 3. Set Environment Variables
In Render dashboard → Environment:

```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
DATABASE_NAME=skillvault
OPENAI_API_KEY=sk-proj-your-key-here
ENVIRONMENT=production
CORS_ORIGINS=https://your-frontend.vercel.app
SECRET_KEY=[Auto-generate in Render dashboard]
```

### 4. Configure Health Check
- **Health Check Path**: `/health`
- **Health Check Interval**: 30 seconds

### 5. Deploy
Click "Create Web Service" — deployment starts automatically.

**Your API will be available at:**
```
https://skillvault-api.onrender.com
```

---

## Option 2: Deploy to Railway

### 1. Create Railway Account
Sign up at [railway.app](https://railway.app)

### 2. Create New Project
1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Connect repository and select `backend/` directory

### 3. Configure Environment
Railway auto-detects Dockerfile. Set environment variables:

```bash
MONGODB_URI=mongodb+srv://...
DATABASE_NAME=skillvault
OPENAI_API_KEY=sk-proj-...
ENVIRONMENT=production
CORS_ORIGINS=https://your-frontend.app
```

### 4. Deploy
Railway automatically builds and deploys. Monitor logs in dashboard.

**Your API will be available at:**
```
https://skillvault-api.up.railway.app
```

---

## Option 3: Deploy to AWS EC2

### 1. Launch EC2 Instance
- **AMI**: Ubuntu 22.04 LTS
- **Instance Type**: t3.small (minimum)
- **Security Group**: 
  - Allow inbound on port 8000 (or 80/443 with nginx)
  - Allow SSH (port 22) from your IP only

### 2. Connect via SSH
```bash
ssh -i your-key.pem ubuntu@<your-ec2-ip>
```

### 3. Install Dependencies
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Python 3.11
sudo apt install python3.11 python3.11-venv python3-pip -y

# Install nginx (for reverse proxy)
sudo apt install nginx -y

# Install supervisor (for process management)
sudo apt install supervisor -y
```

### 4. Clone Repository
```bash
cd /home/ubuntu
git clone https://github.com/your-username/skill-vault.git
cd skill-vault/backend
```

### 5. Set Up Python Environment
```bash
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
```

### 6. Configure Environment Variables
```bash
nano .env
```
Paste:
```bash
MONGODB_URI=mongodb+srv://...
DATABASE_NAME=skillvault
OPENAI_API_KEY=sk-proj-...
ENVIRONMENT=production
CORS_ORIGINS=https://your-frontend.app
SECRET_KEY=$(openssl rand -hex 32)
```

### 7. Configure Supervisor
```bash
sudo nano /etc/supervisor/conf.d/skillvault.conf
```

Paste:
```ini
[program:skillvault]
directory=/home/ubuntu/skill-vault/backend
command=/home/ubuntu/skill-vault/backend/venv/bin/gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
user=ubuntu
autostart=true
autorestart=true
stderr_logfile=/var/log/skillvault.err.log
stdout_logfile=/var/log/skillvault.out.log
environment=PATH="/home/ubuntu/skill-vault/backend/venv/bin"
```

Start service:
```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start skillvault
```

### 8. Configure Nginx (Optional)
```bash
sudo nano /etc/nginx/sites-available/skillvault
```

Paste:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/skillvault /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## MongoDB Atlas Configuration

### 1. Create MongoDB Atlas Account
Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)

### 2. Create Cluster
- Choose **Free Tier** (M0)
- Select region closest to your backend deployment
- Cluster name: `skillvault-prod`

### 3. Create Database User
1. Go to **Database Access**
2. Click **Add New Database User**
3. Authentication: **Password**
4. Username: `skillvault-app`
5. Password: [Generate strong password]
6. **Database User Privileges**: 
   - Built-in Role: **Read and write to any database**
   - OR Custom Role: **Read/Write on `skillvault` database only**

### 4. Configure Network Access (IP Whitelisting)

**Option A: For Render/Railway (Recommended)**
1. Go to **Network Access**
2. Click **Add IP Address**
3. Select **"Allow access from anywhere"** (`0.0.0.0/0`)
   - Note: Render/Railway use dynamic IPs, so this is required
   - Security is maintained via password authentication

**Option B: For AWS EC2 (More Secure)**
1. Find your EC2 instance's **Elastic IP**
2. Go to **Network Access** → **Add IP Address**
3. Enter your EC2 Elastic IP: `<your-ec2-ip>/32`

### 5. Get Connection String
1. Go to **Database** → **Connect**
2. Choose **"Connect your application"**
3. Driver: **Python** / Version: **3.6 or later**
4. Copy connection string:
   ```
   mongodb+srv://skillvault-app:<password>@skillvault-prod.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<password>` with your actual password
6. Add to backend environment variables as `MONGODB_URI`

---

## Security Best Practices

### 1. Environment Variables
- ✅ Never commit `.env` to git
- ✅ Use different API keys for dev/staging/prod
- ✅ Rotate secrets every 90 days
- ✅ Use Render/Railway secret management (not plain text in code)

### 2. CORS Configuration
- ✅ Set `CORS_ORIGINS` to exact frontend URL(s)
- ❌ Never use `allow_origins=["*"]` in production

### 3. MongoDB Security
- ✅ Use strong passwords (20+ characters, mixed case, symbols)
- ✅ Enable IP whitelisting when possible
- ✅ Create app-specific users (not admin)
- ✅ Enable MongoDB Atlas audit logs

### 4. Rate Limiting
Consider adding rate limiting middleware:
```python
from slowapi import Limiter
limiter = Limiter(key_func=lambda: request.client.host)
```

---

## Post-Deployment Verification

### 1. Test Health Endpoint
```bash
curl https://your-api-url.onrender.com/health
```

Expected:
```json
{
  "status": "healthy",
  "database": "connected",
  "llm": "configured",
  "environment": "production",
  "version": "1.0.0"
}
```

### 2. Test API Docs
Visit: `https://your-api-url.onrender.com/docs`

### 3. Test User Creation
```bash
curl -X POST https://your-api-url.onrender.com/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com"}'
```

### 4. Monitor Logs
- **Render**: Dashboard → Logs tab
- **Railway**: Dashboard → Logs
- **AWS**: `tail -f /var/log/skillvault.out.log`

---

## Troubleshooting

### "ModuleNotFoundError: No module named 'spacy'"
**Fix**: Ensure build command includes:
```bash
python -m spacy download en_core_web_sm
```

### "503 Service Unavailable" on health check
**Causes**:
- MongoDB URI incorrect
- IP not whitelisted in MongoDB Atlas
- OpenAI API key missing

**Fix**: Check environment variables and MongoDB Network Access

### CORS errors in frontend
**Fix**: Verify `CORS_ORIGINS` matches your frontend URL exactly:
```bash
# Correct
CORS_ORIGINS=https://skillvault.vercel.app

# Wrong (no trailing slash, wrong protocol)
CORS_ORIGINS=https://skillvault.vercel.app/
CORS_ORIGINS=http://skillvault.vercel.app
```

### Slow cold starts on Render free tier
**Expected**: Free tier sleeps after 15min inactivity, takes 30-60s to wake

**Solutions**:
- Upgrade to paid tier ($7/month)
- Use UptimeRobot to ping every 5 minutes (keeps alive)

---

## Monitoring & Maintenance

### Recommended Tools
- **Uptime Monitoring**: UptimeRobot, Pingdom
- **Error Tracking**: Sentry
- **Logging**: Logtail, Papertrail
- **Performance**: New Relic, DataDog

### Backup Strategy
- MongoDB Atlas automatic backups (enabled by default on paid tiers)
- Export critical data weekly via `mongodump`

---

**Deployment Complete! 🚀**

Your Skill-Vault backend is now live and ready for production traffic.
