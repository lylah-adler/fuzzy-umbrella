# GameForge API Server

A lightweight proxy server that sits between your GameForge frontend and the Anthropic API. It:

- Keeps your API key secret (stored as a Railway environment variable, never exposed to clients)
- Permanently wraps every request with a children's educational wellness context
- Handles CORS so your frontend can call it from any domain

---

## Deploy to Railway (2 minutes)

### Step 1 — Create a new Railway project

1. Go to [railway.app](https://railway.app) and log in
2. Click **New Project**
3. Choose **Deploy from GitHub repo** (or **Empty project** if you want to drag and drop)

### Step 2 — Upload this code

**Option A — GitHub (recommended):**
1. Push this folder to a GitHub repo
2. In Railway, connect your GitHub and select the repo
3. Railway auto-detects Node.js and deploys

**Option B — Railway CLI:**
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### Step 3 — Add your API key

In your Railway project:
1. Click your service → **Variables**
2. Add a new variable:
   - Name: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-...` (your Anthropic key)
3. Railway redeploys automatically

### Step 4 — Get your URL

Railway gives you a URL like:
```
https://gameforge-api-production.up.railway.app
```

Copy it — you'll paste it into GameForge.

---

## Update GameForge to use your server

In `gameforge.html`, find this line near the top of the `<script>`:

```js
const API_URL = 'https://YOUR-RAILWAY-URL.up.railway.app/api/generate';
```

Replace `YOUR-RAILWAY-URL` with your actual Railway URL.

That's it. GameForge will now route all requests through your server. Clients don't need an API key anymore — remove the API key field from the UI if you want.

---

## Test it's working

Visit your Railway URL in a browser — you should see:
```json
{ "status": "GameForge API running", "version": "1.0.0" }
```

---

## Cost

Railway free tier includes $5/month of compute. This server uses almost none of it — it's just a relay. Your Anthropic API costs are separate and billed to your Anthropic account.
