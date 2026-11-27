# PLANOVA – College Live Demonstration Guide

**Project:** PLANOVA – AI-Powered Event Planning Platform  
**Tagline:** Plan Smart. Celebrate Big. | स्मार्ट प्लानिंग। भव्य उत्सव।  
**Architecture:** 100% Zero-Cost (Google AI Studio Free Tier + Firebase Spark Plan + Browser Web APIs)

---

## 1. QUICK STARTUP COMMANDS

Open your terminal in the project root (`c:\Users\mudit\Desktop\planova`):

### Development Mode (Recommended for Live Demo)
```bash
npm run dev
```
* Runs the local Vite dev server with the built-in **Server-Side Gemini Proxy** at `http://localhost:3000`.
* Loads `GEMINI_API_KEY` securely from `.env` without bundling it into frontend JavaScript.

### Production Build & Local Preview
```bash
npm run build
npm run preview
```
* Compiles all TypeScript assets and bundles optimized chunks into `dist/`.

---

## 2. ENVIRONMENT VARIABLES SETUP

Ensure your root `.env` file contains the following structure:

```env
# 1. Google Gemini AI (Server-Side Secret - NEVER exposed to browser)
# Free Key from: https://aistudio.google.com/
GEMINI_API_KEY=YOUR_FREE_GOOGLE_AI_STUDIO_KEY_HERE
GEMINI_MODEL=gemini-1.5-flash

# 2. Firebase Spark Configuration (Optional - Local storage fallback is always active)
VITE_FIREBASE_API_KEY=YOUR_FIREBASE_WEB_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

> [!IMPORTANT]
> - Never commit `.env` to Git or expose your API key in frontend code.
> - Google AI Studio free tier keys do **NOT** require any credit card or billing activation.
> - If Firebase keys are not provided, PLANOVA automatically operates in **Local Persistent Storage Mode**, so the app functions completely without breaking.

---

## 3. OFFLINE VS. ONLINE FEATURE BREAKDOWN

| Feature | Offline Mode (No Internet) | Online Mode (With Free Keys) |
| :--- | :---: | :---: |
| **User Sign-Up & Login** | ✅ Supported (Browser Local Storage) | ✅ Supported (Firebase Cloud Auth) |
| **Event Creation & Management** | ✅ Supported (Local Storage) | ✅ Supported (Cloud Firestore Sync) |
| **Smart Budget Manager & Charts** | ✅ Supported | ✅ Supported |
| **Interactive 3D Decoration Studio** | ✅ Supported (Three.js / WebGL) | ✅ Supported (Three.js / WebGL) |
| **Digital Invitation Maker** | ✅ Supported (CSS & Local Photos) | ✅ Supported + Optional AI Motif |
| **High-Res PDF & Image Export** | ✅ Supported (Local `jspdf` / Canvas) | ✅ Supported |
| **Tasks & Milestone Checklist** | ✅ Supported | ✅ Supported |
| **Vendors Directory & Quotations** | ✅ Supported | ✅ Supported |
| **Event Timeline & Run-Sheet** | ✅ Supported | ✅ Supported |
| **English / Hindi Language Switch** | ✅ Supported (`i18next`) | ✅ Supported (`i18next`) |
| **Light / Dark / System Themes** | ✅ Supported | ✅ Supported |
| **NOVA AI Chatbot** | ⚠️ Requires Internet | ✅ Live Free Gemini AI |
| **AI Event Plan Generator** | ⚠️ Requires Internet | ✅ Live Free Gemini AI |
| **AI Budget Optimization Report** | ⚠️ Requires Internet | ✅ Live Free Gemini AI |
| **AI Task & Timeline Suggestions** | ⚠️ Requires Internet | ✅ Live Free Gemini AI |
| **AI Theme Suggestions** | ⚠️ Requires Internet | ✅ Live Free Gemini AI |
| **Public RSVP Portal (`/rsvp/:id`)** | ⚠️ Local Device Only | ✅ Cloud Anonymous Submissions |

---

## 4. HOW TO TEST EACH AI INTEGRATION

### 1. NOVA AI Chatbot & Voice
1. In the navigation bar, click **"NOVA AI"** (`/nova`).
2. **Text Test:** Type a query in English, Hindi, or Hinglish:
   * *"Plan a royal sangeet budget for 250 guests in Jaipur"*
   * *"हल्दी सेरेमनी के लिए बेस्ट फ्लोरल डेकोरेशन आइडियाज बताइए"*
3. **Voice Test (Speech-to-Text):** Click the **Microphone** icon next to the input box. Speak into your mic in Chrome or Edge. Notice the live transcript appearing in the input box.
4. **Voice Test (Text-to-Speech):** On NOVA's response bubble, click the **"Listen" / "सुनें"** speaker button to hear the answer read aloud.

### 2. AI Event Planner
1. Go to **"AI Planner"** (`/planner`).
2. Fill in the event details (e.g. Wedding, 300 guests, ₹15,00,000 budget, Udaipur).
3. Click **"Generate Comprehensive Plan"**.
4. Verify the itemized schedule, food menu, venue setup, and budget breakdown returned by Gemini.

### 3. AI Theme Studio
1. Navigate to **"Theme Studio"** (`/themes`).
2. In the AI Theme Generator box, describe your vision (e.g., *"Pastel blush pink roses with golden fairy lights and velvet seating"*).
3. Click **"Generate Theme Concept"**. Verify the generated color palette, floral list, and lighting advice.

### 4. Digital Invitation Wording
1. Open **"Invitations"** (`/invitations`).
2. Click **"Draft with NOVA AI"** in the Event & Host Details form.
3. Observe the AI-crafted celebratory headline, heartfelt invitation message, and RSVP line.

### 5. Smart Budget Optimization
1. In an existing event, open the **"Budget"** tab.
2. Add a few expenses (e.g., Venue: ₹5,00,000, Catering: ₹3,50,000).
3. Click **"AI Budget Optimizer"**.
4. Verify the generated savings potential, negotiation tips, and category health warnings.

### 6. AI Task Suggestions
1. In the event details, click the **"Tasks"** tab.
2. Click **"Suggest Tasks with AI"**.
3. Select suggested tasks and add them directly to your active event checklist.

### 7. AI Timeline Generator
1. In the event details, click the **"Timeline"** tab.
2. Click **"Auto-Generate Schedule with AI"**.
3. Review the chronological itinerary activities generated for the event day.

### 8. Personalized Guest Invitations
1. In the event details, click the **"Guests"** tab.
2. Click on any guest and click **"Generate AI Invite Note"**.
3. Notice the personalized greeting tailored to the guest's group (Family, VIP, College Friends).

### 9. AI Event Health Audit & Insights
1. In the event details, click the **"AI Insights"** tab.
2. Click **"Run AI Readiness Audit"**.
3. Review the overall health score (0-100), executive summary, and urgent risk observations.

---

## 5. HOW TO TEST FIREBASE LOGIN & CLOUD SYNC

1. **Sign Up:** Click **"Register"** (`/register`), enter your name, email, password, and city.
2. **Event Sync:** Create a new event. Open Firebase Console > Firestore Database > `events` collection to verify the document appears in the cloud in real time.
3. **Multi-Tab / Device Test:** Open an Incognito window or second browser, sign in with the same account, and observe the event loading automatically from Firestore.

---

## 6. QUOTA EXHAUSTION & RECOVERY

The Google AI Studio free tier includes **15 Requests Per Minute (RPM)** and **1,500 Requests Per Day (RPD)**.

* **If HTTP 429 Quota Exhausted occurs:**
  * PLANOVA does not crash. It catches the 429 error and displays a bilingual alert:
    *"Google Gemini Free-Tier request limit reached. Please wait a moment and try again."*
  * Quotas reset every minute for the 15 RPM limit and at midnight Pacific Time for the daily limit.
* **Burst Regulation:**
  * PLANOVA includes a built-in client-side cooldown (`enforceClientCoolDown`) that automatically spaces out rapid calls to protect you from quota exhaustion during live demonstrations.

---

## 7. EMERGENCY BACKUP PLAN (ZERO-INTERNET DEMO)

If your college auditorium Wi-Fi fails or becomes unstable during the presentation:

1. **All Core Management Features Continue Working:**
   * Event creation, editing, and deletion.
   * Smart Budget Manager with interactive category charts.
   * Vendor comparison and contact management.
   * Tasks and countdown banner.
   * Digital Invitation Maker with user photo upload, custom fonts, colors, and high-res PDF/PNG export.
   * Interactive 3D Decoration Studio with live Three.js spatial controls.
2. **Data Safety:**
   * If Firestore loses connectivity, PLANOVA falls back to browser `localStorage` (`planova_store_*`), preserving all attendee and event data.

---

## 8. RECOMMENDED 10-MINUTE COLLEGE PRESENTATION SEQUENCE

| Minute | Stage | Action & Key Talking Points |
| :---: | :--- | :--- |
| **0:00 – 1:30** | **Introduction & Problem Statement** | Open landing page (`/`). Introduce PLANOVA: *"Plan Smart. Celebrate Big."* Explain how Indian celebrations often suffer from budget leakage and disorganization. Highlight the **Strict Zero-Cost Architecture** designed for college/enterprise viability. |
| **1:30 – 3:00** | **NOVA AI Co-Planner & Voice Demo** | Navigate to `/nova`. Ask a question in English or Hindi using the **Microphone (Speech-to-Text)**. Play the response using the **Listen (Text-to-Speech)** button. Mention cultural accuracy (mandaps, sangeet, catering). |
| **3:00 – 4:30** | **AI Event Planning & Instant Plan** | Go to `/planner`. Generate a full wedding or college fest plan. Show the comprehensive breakdown: timeline, catering menu, decor, and budget allocation. |
| **4:30 – 6:00** | **Interactive 3D Decoration Studio** | Open `/themes` and launch the **3D Studio**. Rotate the camera, adjust stage lighting (warm glow vs cool evening), move royal mandap elements, and explain procedural WebGL rendering with zero external 3D subscription cost. |
| **6:00 – 7:30** | **Smart Budget & Vendor Management** | Navigate to an event's **Budget tab**. Show visual expense charts, add a real expense, and run the **AI Budget Optimizer**. Switch to the **Vendors tab** to show quoted vs booked comparisons. |
| **7:30 – 8:30** | **Digital Invitation Designer & Export** | Go to `/invitations`. Select a regal Indian template, generate AI wording, upload a photo with instant canvas compression ($< 300\text{ KB}$), and export a crisp **PDF/PNG** on the spot. |
| **8:30 – 9:30** | **Public RSVP & Security** | Open `/rsvp/:eventId`. Demonstrate how external guests confirm attendance with dietary preferences. Show honeypot protection against spam bots and isolated Firestore rules. |
| **9:30 – 10:00** | **Conclusion & Q&A** | Highlight the bilingual toggle (English $\leftrightarrow$ Hindi), Dark/Light mode, and reiterate that the entire platform operates at **₹0 cost** on free-tier infrastructure. |
