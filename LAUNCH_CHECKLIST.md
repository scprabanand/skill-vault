# 🚀 LAUNCH CHECKLIST — Make Skill-Vault Live

Follow these steps IN ORDER to deploy your project to production.

---

## PHASE 1: Setup Accounts (20 minutes)

### ☐ Step 1.1: Create MongoDB Atlas Account
1. Go to https://www.mongodb.com/cloud/atlas
2. Click **"Try Free"**
3. Sign up with Google/GitHub or email
4. **DO THIS NOW** ↓

### ☐ Step 1.2: Create MongoDB Cluster
1. Choose **FREE tier (M0)**
2. Provider: **AWS**
3. Region: Choose closest to you (e.g., US East if you're in North America)
4. Cluster Name: `skillvault-prod`
5. Click **"Create"** (takes 3-5 minutes)

### ☐ Step 1.3: Create Database User
1. While cluster is creating, click **"Database Access"** (left sidebar)
2. Click **"Add New Database User"**
3. Username: `skillvault-app`
4. Password: Click **"Autogenerate Secure Password"** and COPY IT
5. **SAVE THIS PASSWORD** in a text file — you'll need it soon
6. Database User Privileges: **"Read and write to any database"**
7. Click **"Add User"**

### ☐ Step 1.4: Whitelist All IPs
1. Click **"Network Access"** (left sidebar)
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"**
4. Confirm `0.0.0.0/0`
5. Click **"Confirm"**

### ☐ Step 1.5: Get MongoDB Connection String
1. Go back to **"Database"** tab
2. Click **"Connect"** on your cluster
3. Choose **"Connect your application"**
4. Copy the connection string — looks like:
   ```
   mongodb+srv://skillvault-app:<password>@skillvault-prod.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. **REPLACE `<password>` with the password you saved in Step 1.3**
6. Save this full connection string — you'll paste it in Step 2.3

### ☐ Step 1.6: Get OpenAI API Key
1. Go to https://platform.openai.com/api-keys
2. Sign in or create account
3. Click **"Create new secret key"**
4. Name it: `Skill-Vault Production`
5. Copy the key (starts with `sk-proj-...`)
6. **SAVE THIS KEY** — you can't see it again

### ☐ Step 1.7: Create Render Account
1. Go to https://render.com
2. Click **"Get Started"**
3. Sign up with GitHub (recommended — easier deployment)
4. Authorize Render to access your repos

---

## PHASE 2: Push Code to GitHub (15 minutes)

### ☐ Step 2.1: Create GitHub Repository
1. Go to https://github.com/new
2. Repository name: `skill-vault-orchestrator`
3. Description: `AI-driven career roadmap tracker with NLP verification`
4. **Public** or **Private** (your choice)
5. **DO NOT** initialize with README (we have one)
6. Click **"Create repository"**

### ☐ Step 2.2: Push Your Code
Open terminal in your project folder and run:

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Skill-Vault full stack app"

# Add remote (REPLACE with YOUR GitHub username)
git remote add origin https://github.com/YOUR-USERNAME/skill-vault-orchestrator.git

# Push
git push -u origin main
```

**If you get an error about 'master' branch:**
```bash
git branch -M main
git push -u origin main
```

---

## PHASE 3: Deploy Backend to Render (10 minutes)

### ☐ Step 3.1: Create Web Service
1. Go to https://dashboard.render.com
2. Click **"New +"** → **"Web Service"**
3. Click **"Connect a repository"**
4. Find and select `skill-vault-orchestrator`
5. Click **"Connect"**

### ☐ Step 3.2: Configure Service
Fill in these fields EXACTLY:

- **Name**: `skillvault-backend`
- **Region**: Same as your MongoDB (e.g., Oregon if you chose US West)
- **Branch**: `main`
- **Root Directory**: `backend`
- **Runtime**: `Python 3`
- **Build Command**:
  ```
  pip install -r requirements.txt && python -m spacy download en_core_web_sm
  ```
- **Start Command**:
  ```
  gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT --timeout 120
  ```
- **Instance Type**: `Free`

### ☐ Step 3.3: Add Environment Variables
Scroll down to **"Environment Variables"** and click **"Add Environment Variable"**

Add these ONE BY ONE (click "Add" after each):

| Key | Value |
|---|---|
| `MONGODB_URI` | Paste your MongoDB connection string from Step 1.5 |
| `DATABASE_NAME` | `skillvault` |
| `OPENAI_API_KEY` | Paste your OpenAI key from Step 1.6 |
| `ENVIRONMENT` | `production` |
| `CORS_ORIGINS` | `*` (we'll fix this later when frontend is deployed) |

### ☐ Step 3.4: Deploy
1. Click **"Create Web Service"** at the bottom
2. **Wait 5-10 minutes** — Render will build your app
3. Watch the logs — you should see:
   ```
   ==> Downloading SpaCy model...
   ==> Starting gunicorn...
   ==> Your service is live 🎉
   ```

### ☐ Step 3.5: Test Your Backend
1. Copy your Render URL (looks like `https://skillvault-backend-xxxx.onrender.com`)
2. Open in browser: `https://skillvault-backend-xxxx.onrender.com/health`
3. You should see:
   ```json
   {
     "status": "healthy",
     "database": "connected",
     "llm": "configured",
     "environment": "production"
   }
   ```

**If you see this ✅ — your backend is LIVE!**

**If you see an error ❌:**
- Check environment variables are spelled correctly
- Check MongoDB password has no special characters that need URL encoding
- Check Render logs for specific error

---

## PHASE 4: Deploy Frontend to Vercel (10 minutes)

### ☐ Step 4.1: Update Frontend API URL
In your project, edit `frontend/src/config.js` (create if missing):

```javascript
// frontend/src/config.js
export const API_URL = import.meta.env.PROD 
  ? 'https://skillvault-backend-xxxx.onrender.com'  // REPLACE with YOUR Render URL
  : 'http://localhost:8000';
```

Update all API calls in your frontend to use this:
```javascript
import { API_URL } from './config';

// Example:
fetch(`${API_URL}/users`, ...)
```

**Commit and push:**
```bash
git add .
git commit -m "Add production API URL"
git push
```

### ☐ Step 4.2: Deploy to Vercel
1. Go to https://vercel.com
2. Sign in with GitHub
3. Click **"Add New..."** → **"Project"**
4. Import `skill-vault-orchestrator`
5. **Framework Preset**: Vite
6. **Root Directory**: `frontend`
7. Click **"Deploy"**

### ☐ Step 4.3: Get Frontend URL
1. Wait 2-3 minutes for deployment
2. Copy your frontend URL (like `https://skill-vault-orchestrator.vercel.app`)
3. **Test it!** Open the URL and verify the UI loads

---

## PHASE 5: Connect Frontend & Backend (5 minutes)

### ☐ Step 5.1: Update CORS on Backend
1. Go back to Render dashboard → Your `skillvault-backend` service
2. Click **"Environment"** tab
3. Find `CORS_ORIGINS`
4. **Change value from `*` to your Vercel URL**:
   ```
   https://skill-vault-orchestrator.vercel.app
   ```
   (NO trailing slash!)
5. Click **"Save Changes"**
6. Service will auto-redeploy (takes 2-3 minutes)

### ☐ Step 5.2: Test End-to-End
1. Open your Vercel frontend URL
2. Try creating a user
3. Try adding a goal
4. Try generating tasks with AI

**If everything works ✅ — YOU'RE LIVE!**

---

## PHASE 6: Final Touches (10 minutes)

### ☐ Step 6.1: Add Custom Domain (Optional)
**Vercel:**
1. Buy domain at Namecheap/GoDaddy (~$10/year)
2. In Vercel → Settings → Domains
3. Add your domain and follow DNS instructions

**Render:**
1. In Render → Settings → Custom Domain
2. Add your domain

### ☐ Step 6.2: Enable HTTPS (Automatic)
Both Vercel and Render auto-enable HTTPS — nothing to do!

### ☐ Step 6.3: Set Up Monitoring (Optional)
1. Go to https://uptimerobot.com (free)
2. Add monitor for your backend `/health` endpoint
3. Get alerts if your API goes down

---

## 🎉 YOU'RE DONE!

Your Skill-Vault app is now LIVE at:
- **Frontend**: `https://skill-vault-orchestrator.vercel.app`
- **Backend**: `https://skillvault-backend-xxxx.onrender.com`
- **API Docs**: `https://skillvault-backend-xxxx.onrender.com/docs`

---

## Common Issues & Fixes

### "MongoDB connection failed"
- Check `MONGODB_URI` environment variable
- Ensure password is correct (no spaces)
- Verify IP `0.0.0.0/0` is whitelisted in MongoDB Atlas

### "CORS error" in browser console
- Verify `CORS_ORIGINS` matches your Vercel URL EXACTLY
- No trailing slash
- Must use HTTPS (not HTTP)

### Frontend shows blank page
- Check browser console for errors
- Verify `API_URL` in frontend config is correct
- Check Vercel deployment logs

### "Module not found: spacy"
- Verify build command includes: `python -m spacy download en_core_web_sm`
- Check Render build logs

---

## What To Do Next (After Live)

1. **Share your project:**
   - Add to portfolio
   - Share on LinkedIn
   - Post on Twitter/X

2. **Test all features:**
   - Create user → Add goal → Generate tasks → Submit proof → Verify

3. **Show your instructor:**
   - Demo live site
   - Walk through each module
   - Show tamper detection working

4. **Keep improving:**
   - Add user authentication
   - Add email notifications
   - Improve NLP accuracy with larger SpaCy model

---

**Need help?** Come back here and tell me:
1. Which phase you're on
2. What error you're seeing
3. Screenshot if possible

**You got this! 🚀**
