# PLANOVA – Complete Netlify Deployment Guide (100% Zero-Cost)

**Project:** PLANOVA – AI-Powered Event Planning Platform  
**Tagline:** Plan Smart. Celebrate Big. | स्मार्ट प्लानिंग। भव्य उत्सव।  
**Target Platform:** Netlify Starter Tier (100% Free Forever • Zero Credit Card Required)

---

## 1. OVERVIEW & ZERO-COST GUARANTEE

This deployment guide is engineered specifically for your college live demonstration:
- **Netlify Free Tier:** 100 GB bandwidth/month, 300 build minutes/month, and 125,000 serverless function invocations/month — completely free.
- **Zero Credit Card:** Netlify does not require credit card details for the free starter tier.
- **Secure Server-Side AI:** Your `GEMINI_API_KEY` is stored exclusively in Netlify's encrypted Environment Variables and is **never** bundled into frontend client code.
- **Offline / LocalStorage Fallback:** PLANOVA is pre-configured to work 100% out-of-the-box using browser LocalStorage. Firebase configuration is completely optional.

---

## 2. PRE-DEPLOYMENT ARCHITECTURE CHECKLIST

The project includes pre-configured Netlify deployment assets:

1. **`netlify/functions/gemini.ts`**: The serverless proxy function that receives AI requests, validates models, calls Google AI Studio server-to-server, and returns real AI results without leaking your API key.
2. **`netlify.toml`**: Configures build output (`dist`), serverless function routing (`/api/gemini/generateContent` $\rightarrow$ `/.netlify/functions/gemini`), and single-page application (SPA) routing fallback (`/*` $\rightarrow$ `/index.html`).
3. **`public/_redirects`**: Backup SPA redirect rule ensuring direct page refreshes (e.g. `/nova`, `/planner`, `/themes`) never return a 404 error.

---

## 3. DEPLOYMENT METHOD A: CONNECT VIA GITHUB (RECOMMENDED)

This is the standard, most reliable deployment method for live demos.

### Step 1: Push your project to GitHub
If your project is not yet on GitHub:
```bash
git add .
git commit -m "Prepare PLANOVA for Netlify deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/planova.git
git push -u origin main
```

### Step 2: Import Project into Netlify
1. Log in or create a free account at [Netlify](https://app.netlify.com/) (sign in with GitHub).
2. On your Netlify team dashboard, click **"Add new site"** $\rightarrow$ **"Import an existing project"**.
3. Choose **GitHub** and select your `planova` repository.
4. Netlify will automatically detect settings from `netlify.toml`:
   * **Base directory:** *(leave blank)*
   * **Build command:** `npm run build`
   * **Publish directory:** `dist`
   * **Functions directory:** `netlify/functions`

---

## 4. CONFIGURE GEMINI_API_KEY IN NETLIFY (CRUCIAL STEP)

Before deploying, you must provide your Google Gemini API key to Netlify so your serverless functions can answer AI queries.

### How to Add Environment Variables in Netlify:
1. In the Netlify deployment screen (or under **Site configuration > Environment variables** after creating the site):
2. Click **"Add a variable"** (or **"Add environment variable"**).
3. Add the following variables:

| Key | Value | Purpose |
| :--- | :--- | :--- |
| **`GEMINI_API_KEY`** | *Paste your Google AI Studio key (`AIzaSy...`)* | Powers the serverless Gemini proxy. Kept secret on server. |
| **`GEMINI_MODEL`** | `gemini-3.5-flash` | Selects the verified active free-tier flash model. |

4. Click **"Save"**.
5. Click **"Deploy site"** (or **"Trigger deploy" > "Deploy site"**).

> [!IMPORTANT]
> **DO NOT** prefix `GEMINI_API_KEY` with `VITE_`.  
> Keeping it named `GEMINI_API_KEY` guarantees that Vite will **never** package it into client-downloadable JavaScript. Only the Netlify serverless function will have access to it.

---

## 5. DEPLOYMENT METHOD B: DRAG-AND-DROP (INSTANT MANUAL DEMO)

If you need to deploy immediately without linking GitHub:

1. Build the production project locally in PowerShell:
   ```bash
   npm run build
   ```
   *(This outputs the compiled website into the `dist/` folder).*
2. Install Netlify CLI (or log into [app.netlify.com](https://app.netlify.com/drop)).
3. Drag and drop the `dist/` folder onto the Netlify Drop area.
4. Go to **Site configuration > Environment variables**, add `GEMINI_API_KEY`, and trigger a deploy.
*(Note: Method A via GitHub is strongly recommended because it automatically bundles the serverless function in `netlify/functions/`).*

---

## 6. VERIFYING YOUR DEPLOYED LIVE WEBSITE

Once Netlify finishes building (usually 1–2 minutes), you will receive a public URL (e.g., `https://planova-demo.netlify.app`).

### Test the Live Features:
1. **NOVA AI Chatbot (`/nova`):**
   * Open `/nova`.
   * Type: *"Plan a wedding for 300 guests in Udaipur"* or click the microphone to test voice input.
   * Open your browser DevTools (Press `F12` $\rightarrow$ **Network tab**).
   * Notice the request URL is: `https://your-site.netlify.app/api/gemini/generateContent`.
   * Inspect the Request and Response: **Notice your `GEMINI_API_KEY` is nowhere to be seen in the browser network traffic.**
2. **AI Event Planner (`/planner`):**
   * Generate an event plan with a budget.
   * Verify genuine categorized breakdown and timeline returned from the Netlify function.
3. **Interactive 3D Decoration Studio (`/themes`):**
   * Open the 3D Stage visualizer. Rotate, zoom, and adjust lighting presets.
4. **Digital Invitation Maker (`/invitations`):**
   * Select a template, draft AI wording, upload a photo, and click **Download PDF/PNG**.
5. **Smart Budget & Offline Persistence:**
   * Create an event, add expenses, and view the visual charts.
   * Refresh the page (`F5`) or open in a new tab: all data persists smoothly from LocalStorage without requiring Firebase setup.

---

## 7. OPTIONAL: CONNECTING FIREBASE SPARK ON NETLIFY

If you wish to enable multi-device cloud synchronization during your demonstration:

1. In your Firebase Console, locate your Web App config.
2. In Netlify under **Site configuration > Environment variables**, add:
   * `VITE_FIREBASE_API_KEY`
   * `VITE_FIREBASE_AUTH_DOMAIN`
   * `VITE_FIREBASE_PROJECT_ID`
   * `VITE_FIREBASE_MESSAGING_SENDER_ID`
   * `VITE_FIREBASE_APP_ID`
3. Trigger a redeploy. PLANOVA will automatically detect the keys and activate real-time Cloud Firestore sync while preserving local storage fallback if the network drops.

---

## 8. TROUBLESHOOTING & EMERGENCY FAQS

| Issue | Cause | Solution |
| :--- | :--- | :--- |
| **Direct URL refresh returns 404 on Netlify** | SPA routing rewrite missing | Handled automatically by `netlify.toml` and `public/_redirects` (`/* -> /index.html 200`). |
| **AI requests return HTTP 503 "API_KEY_MISSING"** | `GEMINI_API_KEY` was not added in Netlify site settings | Go to Netlify > **Site configuration > Environment variables**, add `GEMINI_API_KEY`, and redeploy. |
| **AI requests return HTTP 429 "Quota Exhausted"** | Free tier rate limit (15 requests/min) reached | Wait 60 seconds; Google AI Studio free tier automatically resets every minute. |
| **Netlify build fails on `npm run build`** | TypeScript or bundling error | Run `npm run build` locally first to verify exit code 0 before pushing. |
| **College Wi-Fi disconnects during demo** | Unstable venue network | Core tools (Budget, 3D Studio, Invitations, PDF Export, Timeline, Tasks, Vendors) operate 100% offline via LocalStorage. |

---

## 9. SUMMARY OF ZERO-COST GUARANTEE

- [x] **₹0 / $0 Cost:** Operates 100% within Netlify Starter Free Tier and Google AI Studio Free Quota.
- [x] **No Credit Card Required:** Neither Netlify nor Google AI Studio requests payment methods for these tiers.
- [x] **Safe Key Architecture:** `GEMINI_API_KEY` stays on Netlify's serverless infrastructure.
- [x] **No Firebase Blaze:** Zero billing activation, zero paid APIs, zero surprise invoices.
