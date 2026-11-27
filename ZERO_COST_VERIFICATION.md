# PLANOVA – STRICT ZERO-COST ARCHITECTURE & VERIFICATION DOSSIER

**Project:** PLANOVA – AI-Powered Event Planning Platform  
**Tagline:** Plan Smart. Celebrate Big. | स्मार्ट प्लानिंग। भव्य उत्सव।  
**Target Environment:** College Live Demo / Free-Tier Production  
**Architecture Status:** 100% Verified Zero-Cost (Zero Paid Services, Zero Credit Card, Zero Blaze)

---

## 1. COMPREHENSIVE SERVICE BREAKDOWN

| Service / Subsystem | Role in PLANOVA | Pricing Tier / Cost | Billing / Credit Card Required? |
| :--- | :--- | :--- | :--- |
| **Google Gemini API** (`gemini-1.5-flash` / `gemini-2.0-flash`) | Powers NOVA AI chat, smart budget breakdowns, invitation wording, and event planning recommendations | **Google AI Studio Free Tier** (100% Free) | **NO** (No credit card, no Google Cloud billing required) |
| **Server-Side API Proxy** (`/api/gemini`) | Protects `GEMINI_API_KEY` from frontend client exposure (Vite local middleware + Vercel Serverless Function) | **Vercel Hobby Plan / Vite Local Dev** (100% Free) | **NO** (No payment info required) |
| **Firebase Authentication** | User sign-up, login, profile management, and anonymous RSVP visitor sessions | **Firebase Spark Plan** (100% Free) | **NO** (Free up to 50,000 monthly active users) |
| **Cloud Firestore** | Real-time cloud database for events, budgets, guests, tasks, vendors, and public RSVPs | **Firebase Spark Plan** (100% Free) | **NO** (Free 1 GiB storage, 50k reads/day, 20k writes/day) |
| **Interactive 3D Studio** | Real-time 3D event stage/mandap visualizer with lighting, camera controls, and decor elements | **Client-side Three.js & React Three Fiber** (Procedural) | **NO** (Zero external 3D APIs, runs 100% locally on WebGL) |
| **Voice Interface (STT & TTS)** | Voice input for prompts and spoken text-to-speech reading for NOVA responses | **Native Web Speech API** (`SpeechRecognition` & `SpeechSynthesis`) | **NO** (Built into Chrome, Edge, and modern browsers) |
| **Digital Invitation Maker** | High-res PNG, JPG, and PDF invitation design and rendering | **HTML5 Canvas, `html-to-image`, `jspdf`** | **NO** (Runs 100% client-side in browser memory) |
| **Document & Photo Storage** | Vendor contracts, receipts, and couple portrait photos | **Client-Side HTML5 Canvas Compression & Local Base64** | **NO** (Firebase Cloud Storage completely eliminated) |
| **Background Motifs (Optional)** | Optional decorative floral motifs for digital invitations | **Pollinations AI Public Endpoint** (Free, Opt-In) | **NO** (Zero authentication, zero fees, graceful offline fallback) |

---

## 2. EXACT FREE-TIER ELIGIBILITY & QUOTAS

### A. Google AI Studio (Gemini Free Tier)
- **Eligible Free Models:** `gemini-1.5-flash`, `gemini-2.0-flash`, `gemini-1.5-flash-8b`.
- **Free Quotas:**
  - **Rate Limit:** 15 Requests Per Minute (RPM).
  - **Daily Limit:** 1,500 Requests Per Day (RPD).
  - **Context Window:** Up to 1,000,000 tokens included free.
- **Cost Protection:** The serverless proxy in `api/gemini.ts` strictly rejects paid models (`gemini-1.5-pro`, `gemini-ultra`), preventing any inadvertent paid API calls.

### B. Firebase Spark Plan
- **Authentication:**
  - Email/Password sign-ins: Unlimited.
  - Anonymous Guest Auth (used for secure public RSVP): Free up to 50,000 MAU.
- **Cloud Firestore:**
  - Total Stored Data: 1 GiB free.
  - Document Reads: 50,000 free per day.
  - Document Writes: 20,000 free per day.
  - Document Deletes: 20,000 free per day.
- **Firebase Cloud Storage:** **REMOVED ENTIRELY** from PLANOVA architecture. The application stores compressed base64 images ($< 300\text{ KB}$) in local state/documents without touching cloud storage buckets.

### C. Vercel Hobby Free Tier (Production Hosting)
- **Bandwidth:** 100 GB / month free.
- **Serverless Function Executions:** 100,000 invocations / month free.
- **Edge Middleware:** Unlimited free.

---

## 3. STEP-BY-STEP CREDENTIAL SETUP (ZERO-BILLING GUARANTEE)

### Step 1: Obtain a Free Google Gemini API Key (No Credit Card)
1. Navigate to [Google AI Studio](https://aistudio.google.com/).
2. Sign in with any standard personal or college Google account.
3. Click **"Get API key"** -> **"Create API key in new project"**.
4. Copy the generated key (`AIzaSy...`).
5. Notice: Google AI Studio **never asks for credit card details or billing information**.

### Step 2: Configure Free Firebase Spark Project (No Blaze)
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **"Add project"** and name it `planova-demo`.
3. Disable Google Analytics (optional, keeps setup minimal).
4. Verify project plan displays: **"Spark plan (Free $0/month)"**. **DO NOT click Upgrade to Blaze.**
5. Under **Build > Authentication**:
   - Click **Get Started**.
   - Enable **Email/Password** sign-in provider.
   - Enable **Anonymous** sign-in provider (required for secure public RSVP submissions).
6. Under **Build > Firestore Database**:
   - Click **Create database**.
   - Select production mode and choose your nearest region (e.g. `asia-south1` for Mumbai).
   - In the **Rules** tab, paste the contents of `firestore.rules` from this repository and click **Publish**.
7. Under **Project Settings > General**:
   - Scroll to "Your apps", click the Web icon (`</>`), and register app `planova-web`.
   - Copy the `firebaseConfig` keys (`apiKey`, `authDomain`, `projectId`, `appId`).

### Step 3: Populate `.env` Environment File
Create a `.env` file in the project root:
```bash
# Server-side Gemini API Key (Loaded exclusively by Vite dev proxy / Vercel serverless)
# NEVER prefixed with VITE_ to prevent frontend bundle leakage!
GEMINI_API_KEY=AIzaSyYourGeminiApiKeyHere

# Firebase Spark Free-Tier Configuration (Public web keys)
VITE_FIREBASE_API_KEY=AIzaSyYourFirebaseWebApiKeyHere
VITE_FIREBASE_AUTH_DOMAIN=planova-demo.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=planova-demo
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef123456
```

---

## 4. OFFLINE & PERSISTENT FEATURES (ZERO EXTERNAL APIS)

The following core PLANOVA features function 100% independently in offline mode without requiring any external network requests:

1. **Smart Budget Manager:**
   - Budget allocation algorithms, visual category spending charts (venue, catering, decor, photography, gifts, attire).
   - Expense addition, real-time variance tracking, and CSV/PDF export.
2. **Interactive 3D Decoration Studio:**
   - Procedural 3D stage and mandap builder with Three.js / React Three Fiber.
   - Real-time lighting controls (ambient, spotlight, golden hour presets), furniture positioning, and camera navigation.
3. **Event Timeline & Run-Sheet Scheduler:**
   - Sub-event management (Haldi, Mehendi, Sangeet, Pheras, Reception).
   - Real-time time remaining countdown timers.
4. **Task & Checklist Manager:**
   - Priority assignments, due date tracking, completion status toggles, and category grouping.
5. **Vendor Management & Quotation Comparison:**
   - Vendor directory, booked vs quoted comparisons, advance payment tracking.
6. **Digital Invitation Designer:**
   - 7 built-in regal Indian templates with live typography, background coloring, sacred marks, and floral vignettes.
   - Local couple/host portrait photo upload with in-browser canvas compression ($< 300\text{ KB}$).
   - High-resolution PNG, JPG, and PDF export via `html-to-image` and `jspdf`.
7. **Document Management:**
   - Base64 client storage with canvas image compression ($< 400\text{ KB}$) for vendor contracts and receipts.
8. **Bilingual Language Switcher:**
   - Seamless English $\leftrightarrow$ Hindi translation across all components via `i18next`.

---

## 5. FEATURES REQUIRING INTERNET ACCESS

1. **NOVA AI Chat Architect:**
   - Connects to `/api/gemini/generateContent` which proxies to Google AI Studio's free endpoint.
2. **Public RSVP Portal (`/rsvp/:eventId`):**
   - Enables guests without accounts to submit attendance via Firebase Anonymous Authentication.
3. **Cloud Firestore Sync:**
   - Multi-device real-time sync for event organizers logged in with email/password.
4. **Optional AI Background Motifs:**
   - Opt-in Pollinations AI public motif generator for digital invitations.

---

## 6. QUOTA EXHAUSTION & GRACEFUL DEGRADATION

| Scenario | Application Behavior | User-Facing Notice |
| :--- | :--- | :--- |
| **Gemini 429 Quota Exhausted** (15 RPM or 1,500 RPD reached) | The serverless proxy catches HTTP 429 and returns a structured bilingual error payload. The client does NOT crash or loop. | *"Daily AI free quota reached. Please try again shortly or tomorrow."* / *"एआई का दैनिक निःशुल्क कोटा समाप्त हो गया है। कृपया कुछ समय बाद पुनः प्रयास करें।"* |
| **Firestore Disconnected / Offline** | All data writes automatically fall back to browser `localStorage` persistent storage (`planova_store_*`). | Full application remains usable; data is saved locally on device. |
| **Voice Recognition Unsupported** | Voice mic button displays browser compatibility guidance without breaking text input. | *"Speech recognition is not supported in this browser. Please use Chrome or Edge."* |
| **Rapid Request Bursts** | Client-side 3-second cooldown (`enforceClientCoolDown`) prevents spamming the Gemini endpoint. | Visual loading spinner with "NOVA is thinking..." status. |

---

## 7. EXPLICIT CONFIRMATION OF ZERO-BILLING COMPLIANCE

- [x] **No credit card or banking information** has been or will ever be requested.
- [x] **Firebase Blaze plan is NOT activated**; application operates strictly on the $0/month Spark plan.
- [x] **Firebase Cloud Storage has been completely removed**; zero storage bucket dependencies or billing triggers exist.
- [x] **Paid Gemini models (`gemini-pro`, `gemini-ultra`) are rejected** at the server proxy level.
- [x] **`GEMINI_API_KEY` is never bundled into client JavaScript** (`process.env.GEMINI_API_KEY` only).
- [x] **Public RSVP is secured with Firebase Anonymous Authentication and Honeypot protection**, preventing data leakage or unauthorized host event edits.
