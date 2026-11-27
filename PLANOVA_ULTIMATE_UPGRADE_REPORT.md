# PLANOVA – Ultimate Website Upgrade & Feature Implementation Report

**Project Name:** PLANOVA  
**Tagline:** Plan Smart. Celebrate Big. | स्मार्ट प्लानिंग। भव्य उत्सव।  
**Date of Upgrade:** November 2026  
**Demonstration Target:** Live College Demo & Evaluation  
**Architecture:** Strict Zero-Cost Cloud & Browser Hybrid (Netlify Functions + React 18 + Vite + Three.js + Tailwind CSS + LocalStorage Fallback)

---

## 1. Executive Summary

PLANOVA was systematically upgraded from a foundational event planner into an enterprise-grade, culturally resonant, AI-powered celebration management platform specifically architected for Indian and global festivities. 

Key upgrades delivered:
1. **Global UI Redesign:** Replaced the legacy horizontal top navigation bar with a responsive, modern left **Sidebar Navigation** system supporting all 17 distinct application routes, compact collapsible icon mode, expanded labeled sections, and mobile drawer functionality.
2. **Global Floating NOVA AI Widget:** Transformed NOVA from an isolated page into an omnipresent floating AI co-planner accessible across every page of the web application, featuring contextual awareness of active views, prompt chips, bilingual support, and offline demo fallbacks.
3. **Floating Back-to-Top Button:** Added an unobtrusive, smooth-scroll floating navigation button positioned to harmoniously complement the floating NOVA widget without overlapping.
4. **Footer & Settings Cleanup:** Stripped out all fabricated marketing statistics, corporate concierge helpline cards, redundant legal links, and fake office addresses. Retained the session and account danger zone with a newly implemented **Offline JSON Data Export** feature.
5. **Invitation Maker Simplification:** Permanently excised the unstable AI Background Motif generator while strictly preserving custom couple/host photo portrait uploads, typography controls, bilingual text editing, and high-resolution PNG/PDF export.
6. **4 Advanced AI Modules Added:**
   - **AI Decoration Studio (`/decor-studio`)**: Curates complete stage, mandap, entrance, and lighting specifications with an itemized procurement list and 3D studio integration.
   - **AI Seating Arrangement Planner (`/seating-planner`)**: Top-down visual floorplan canvas with round/rectangular table nodes, deterministic grouping algorithms (VIP, Family, College), capacity warnings, and 1-click guest reassignment.
   - **AI Catering & Menu Planner (`/catering-planner`)**: Regional Indian multi-course banquets paired with a commercial raw ingredient bulk calculator (kg/liters) to eliminate food waste.
   - **AI Event Risk Predictor (`/risk-predictor`)**: Real-time event health diagnostic scoring (0–100) evaluating budget burn, milestone progress, vendor confirmations, and winter weather risks with interactive contingency checkboxes.
7. **AI Local Vendor Finder (`/vendor-finder`)**: Live spatial queries hitting OpenStreetMap (Nominatim) for authentic establishments, paired with budget tiering and consultation interview questions.
8. **1-Click Demo Mode & Rich Dataset:** Created the "Royal Wedding – Jaipur" demonstration suite (450 guests, ₹18,50,000 budget, 8 tables, 12 expenses, 16 tasks, 25 guests, 8 vendors, full catering & decor specs), accessible instantly via **"Explore PLANOVA Demo"** without requiring signup or network calls.

---

## 2. Architecture & Zero-Cost Compliance Verification

| Architecture Parameter | Status | Strict Verification Result |
| :--- | :--- | :--- |
| **Total Monetary Cost** | **₹0.00** | Zero paid APIs, zero subscriptions, zero trial credit cards required. |
| **Firebase Cloud Billing** | **Not Activated** | Spark Plan free tier only for Auth/Firestore; fully functional offline via LocalStorage fallback. |
| **Gemini Server Security** | **Verified** | `GEMINI_API_KEY` is loaded exclusively server-side via `process.env.GEMINI_API_KEY` in `netlify/functions/gemini.ts` and Vite dev middleware. Never exposed in frontend code or `VITE_` variables. |
| **Key Exposure Scan** | **0 Leaks** | Automated search of `dist/` production bundle confirmed 0 occurrences of API keys or `AIzaSy`. |
| **Google AI Studio Free Tier** | **Compliant** | Free Flash model allowlist (`gemini-3.5-flash`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`) with client-side 15-second cool-down burst protection. |
| **Production Build** | **Success** | `tsc -b && vite build` exited with code 0 in 32.42s. |

---

## 3. UI Redesign Details

### 3.1 Left Sidebar Navigation
- **Placement & Layout:** Left-aligned vertical navigation drawer.
- **Collapsible States:**
  - *Collapsed Mode:* Compact `w-20` icon-only view for maximized workspace visibility.
  - *Expanded Mode:* Comprehensive `w-64` drawer with clear category section labels.
  - *Mobile Drawer:* Slides in from the left with an overlay backdrop, triggered by a hamburger button on mobile headers.
- **Route Highlight:** Dynamically highlights the active route using Deep Rose (`#D88180`) background with clean white typography and subtle hover elevation.
- **Brand Identity:** Prominently features the PLANOVA logo, celebratory badge, and bilingual tagline (*Plan Smart. Celebrate Big.*).
- **Pinned Bottom Section:** Profile, Settings, Language Switcher (EN/HI), and Sign Out are fixed to the base of the sidebar.

### 3.2 Floating NOVA AI Chatbot Widget
- **Accessibility:** Floating circular launcher situated at bottom-right of the screen across all authenticated and landing pages.
- **Chat Drawer Controls:** Minimize, maximize/expand, and close buttons, plus a direct link to the full-page `/nova` route.
- **Contextual Awareness:** Automatically senses the user's active page (e.g. Budget, Decor Studio, Seating Planner, Catering, Tasks) and informs NOVA's system instructions.
- **Quick Action Prompt Chips:** Instant 1-click queries ("Suggest decoration ideas", "Estimate budget for 200 guests", "Review my checklist", "Help me write a royal invitation").
- **Offline / Quota Fallback:** If network or Gemini quota fails, responds instantly with high-quality celebration advice accompanied by the honest badge: `"DEMO SAMPLE DATA – NOT A LIVE AI RESPONSE"`.

### 3.3 Floating Back-to-Top Button
- **Positioning:** Situated at `bottom-24 right-7` above the floating NOVA widget to eliminate visual overlap.
- **Behavior:** Appears smoothly when the user scrolls down 300px or more; smoothly animates the viewport to top (y=0).

### 3.4 Redesigned Brand-Focused Footer
- **Removed:** Fabricated "WE'RE HERE FOR YOU" section, social media icon links (Instagram, Twitter, LinkedIn, YouTube), fake phone numbers (+91 800-PLANOVA), DLF Cyber City fake address, and dead legal links.
- **Added:**
  - PLANOVA logo and brand tagline (*Plan Smart. Celebrate Big.* / *स्मार्ट प्लानिंग। भव्य उत्सव।*)
  - Honest description of PLANOVA as an AI-powered celebration co-planner for Indian & global events.
  - Clean 4-column navigation linking to Platform, AI Modules, and Resources.
  - Interactive Language Switcher (English / हिंदी) and Theme Toggle (Light / Dark / System).
  - Emergency Demo Mode indicator and 1-click reset trigger.
  - Authentic copyright notice acknowledging the college engineering demonstration project.

### 3.5 Settings Page Cleanup
- **Removed:** Section 4 ("Help, Support & About PLANOVA"), fake concierge helpline cards, and fictional enterprise platform metrics.
- **Preserved & Enhanced:**
  - Strictly retained Section 5: **Session & Account Danger Zone**.
  - Added **Export All Account Data (JSON)**: Generates and downloads a complete offline backup file (`planova_account_backup_*.json`) containing profile, events, expenses, guests, tasks, and vendors.
  - Preserved **Sign Out** and **Permanently Delete Account** with two-step modal confirmation.

### 3.6 Invitation Maker Cleanup
- **Removed:** All AI Background Motif generator controls, external Pollinations AI image queries, `customMotifUrl` state variables, and motif overlays.
- **Preserved:** All core invitation features including custom couple/host photo portrait upload with canvas compression, 10 ready templates, typography styling, Ganesh/floral icons, and high-resolution PNG/PDF export.

---

## 4. Feature Audit & Verification

### 4.1 Status of 6 Original Main Features
1. **AI Event Planner (`/planner`)**: Functional via Gemini server proxy; outputs itemized itineraries, preparation phases, and budget breakdowns.
2. **3D Theme Studio (`/studio`)**: Powered by Three.js & React Three Fiber; features real-time 3D rotation, stage backdrops, furniture presets, and lighting temperature toggles.
3. **Digital Invitation Maker (`/invitations`)**: Live canvas rendering with high-resolution export in PNG and PDF formats; supports custom photo uploads.
4. **Guest Management & RSVPs (`/events/:id/guests`)**: Tracks attendance, dietary preferences (Veg, Jain, Non-Veg), family groupings, and public RSVP portal writes.
5. **Smart Budget Manager (`/events/:id/budget`)**: Tracks estimated vs actual expenses with visual percentage bars, category filters, and AI budget optimization reports.
6. **Dynamic Tasks & Timeline (`/events/:id/tasks`)**: Milestone task tracking categorized by phase (Pre-Event, Week Of, Event Day) with countdown metrics.

### 4.2 Implementation of 4 Advanced AI Modules

#### Module 1: AI Decoration Studio (`/decor-studio`)
- **Inputs:** Event type, theme style, color palette, venue environment, and allocated decor budget in ₹.
- **AI Engine:** `generateDecorConcept` in `geminiService.ts`.
- **Outputs:** Architectural stage/mandap design, entrance tunnel specifications, lighting setup (2700K warm amber, par cans), flower varieties with local names, textile drapery recommendations, 5-color moodboard swatches, and an itemized shopping/rental list with approx costs.
- **Interactivity:** One-click "Launch 3D Spatial Studio" button opens the 3D studio with matching presets; concept can be saved to Firestore/LocalStorage.

#### Module 2: AI Seating Arrangement Planner (`/seating-planner`)
- **Inputs:** Guest list, table capacity (6, 8, 10, 12 seats), table shape (round, rect, banquet), and grouping rules.
- **AI Engine:** `generateSeatingArrangement` combining Gemini contextual placement with deterministic constraint validation.
- **Outputs:** Top-down SVG spatial floorplan with circular table nodes, surrounding chair indicators, color-coded group badges (VIP, Family, Friends, College, Elders), and capacity warnings for overfilled tables.
- **Interactivity:** Click any table to inspect seated guests; 1-click reassignment dropdown allows instantly transferring guests between tables; exportable to print.

#### Module 3: AI Catering & Menu Planner (`/catering-planner`)
- **Inputs:** Guest headcount, meal format, regional Indian cuisine (Rajasthani, Punjabi, Mughlai, South Indian, Gujarati, Continental), and budget per plate in ₹.
- **AI Engine:** `generateCateringMenuPlan` in `geminiService.ts`.
- **Outputs:** 5-course culinary menu with Hindi/English titles, dietary classifications (Veg, Jain, Non-Veg), and commercial raw ingredient calculations (Basmati Rice in kg, Malai Paneer in kg, Desi Ghee in kg) tailored to prevent food waste.
- **Interactivity:** Summary cards with per-plate negotiated rate, total food cost, dietary headcount breakdown, and kitchen waste reduction directives.

#### Module 4: AI Event Risk Predictor (`/risk-predictor`)
- **Inputs:** Real-time event parameters (budget spent vs allocated, task completion rate, guest RSVP acceptance count, confirmed vendor contracts).
- **AI Engine:** `generateEventRiskAssessment` in `geminiService.ts`.
- **Outputs:** Overall Celebration Health Score (0–100) with visual radial gauge and readiness classification (Event Ready, Moderate Risk, High Risk), categorized risk cards (Budget Overrun, Winter Lawn Temperatures, Arrival Bottlenecks, Flower Transit Delays).
- **Interactivity:** Actionable contingency checklists with interactive checkboxes that dynamically recalculate the event health score in real-time.

### 4.3 AI Local Vendor Finder & Budget Matcher (`/vendor-finder`)
- **Data Source:** Live geospatial queries hitting OpenStreetMap Nominatim API (`https://nominatim.openstreetmap.org/search`) with timeout safety and category keyword mapping.
- **Features:** Locates verified real businesses (Banquet Halls, Bridal Boutiques, Jewellery Guilds, Caterers, Florists, Photographers) by city and locality.
- **Attribution:** Clearly marks real establishments with a green `"Verified OSM Location"` badge; links directly to OpenStreetMap coordinates.
- **AI Budget Intelligence:** Evaluates the vendor's typical pricing tier, provides tailored bargaining tactics, and suggests 2 essential interview questions for consultations.

---

## 5. Demo Account & Emergency Demo Mode

### 5.1 Instant 1-Click Access
- **Trigger Buttons:** "Explore PLANOVA Demo" buttons prominently featured on the Landing Page hero, top navbar, mobile navigation drawer, and login modal.
- **Mechanism:** Invokes `enterDemoMode()` in `AuthContext.tsx`. Seeds the complete "Royal Wedding – Jaipur" dataset into persistent browser storage (`planova_store_*`) and logs in as `demo_user_jaipur` in under 100 milliseconds without requiring passwords, email verification, or internet connectivity.

### 5.2 Preloaded "Royal Wedding – Jaipur" Dataset
- **Event Name:** Royal Wedding – Jaipur
- **Date & Duration:** December 18, 2026 (3 Days)
- **Venue:** The Grand Rambagh Heritage Palace, Jaipur (Mughal Gardens & Ballroom)
- **Guest Count:** 450 Guests
- **Budget:** ₹18,50,000 (Current Committed: ₹18,25,000)
- **Preloaded Expenses:** 12 itemized expenses across Venue, Decor, Catering, Photography, Entertainment, Transport, and Gifts.
- **Preloaded Guests:** 25 realistic Indian guests categorized across VIP, Family, Friends, and College groups with dietary notes (Veg, Jain, Non-Veg) and RSVP statuses.
- **Preloaded Tasks:** 16 milestone tasks categorized into Pre-Event, Week Of, and Event Day phases.
- **Preloaded Vendors:** 8 confirmed vendors with realistic Jaipur phone numbers, quotes, and advance payments.
- **Preloaded Seating:** 8 tables configured with names ("Rajputana Royals", "Jaipur Courtyard", "Campus Nostalgia"), assigned guests, and VIP designations.
- **Preloaded Catering:** Rajasthani Royal banquet with 8 signature dishes, raw ingredient breakdown (90 kg Rice, 80 kg Paneer, 45 kg Desi Ghee), and dietary counts.
- **Preloaded Risks:** 4 operational risk factors with actionable contingency checkboxes.
- **Preloaded Invitation:** Jaipur Royal Palace gold-embossed digital card ready for instant high-resolution export.

### 5.3 Pre-Generated AI Fallbacks
If the Google Gemini API is unreachable (offline network, exhausted free-tier rate limits, or invalid keys):
- Every AI module automatically falls back to pre-generated, culturally rich demonstration outputs.
- A subtle, honest badge is displayed: `"DEMO SAMPLE DATA – NOT A LIVE AI RESPONSE"`.
- The presentation continues flawlessly without error screens or crashes.

---

## 6. Routing & Navigation Matrix

| Route Path | View / Module | Purpose | Access Control |
| :--- | :--- | :--- | :--- |
| `/` | Landing Page | Hero showcase, blueprint card, feature guide, FAQ, contact | Public |
| `/rsvp/:eventId` | Public RSVP Portal | Guest RSVP submission form with secure host data isolation | Public |
| `/dashboard` | Host Dashboard | Overview of upcoming, planning, and completed events | Authenticated |
| `/planner` | AI Event Planner | Comprehensive schedule, menu, and budget generation | Authenticated |
| `/decor-studio` | AI Decoration Studio | Mandap architecture, lighting, and shopping lists | Authenticated |
| `/seating-planner` | Seating Arrangement | Top-down spatial floorplan with round table clustering | Authenticated |
| `/catering-planner` | Catering & Menu Planner | Indian regional banquets and raw ingredient portion calculator | Authenticated |
| `/risk-predictor` | Event Risk Predictor | Event health score (0–100) and contingency checklists | Authenticated |
| `/vendor-finder` | Local Vendor Finder | OpenStreetMap verified local vendor & boutique search | Authenticated |
| `/events/:id/guests` | Guest Management | Headcount, RSVP statuses, dietary preferences, invitations | Authenticated |
| `/events/:id/budget` | Smart Budget Manager | Estimated vs actual expenses, savings audit, charts | Authenticated |
| `/invitations` | Digital Invitation Maker | Couture e-invites, photo upload, high-res PDF/PNG export | Authenticated |
| `/studio` | 3D Theme Studio | Real-time Three.js 3D spatial simulation and lighting | Authenticated |
| `/events/:id/tasks` | Tasks & Timeline | Milestone checklists with countdowns to event day | Authenticated |
| `/events/:id` | Event Details | Multi-tab hub linking all operational sub-modules | Authenticated |
| `/profile` | User Profile | Host personal details, avatar selector, contact info | Authenticated |
| `/settings` | Settings & Data Export | Theme toggles, language switcher, offline JSON export, danger zone | Authenticated |

---

## 7. Technical Verification

### 7.1 Production Build Log
```bash
> planova@1.0.0 build
> tsc -b && vite build

vite v6.4.6 building for production...
transforming...
✓ 3461 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                              1.53 kB │ gzip:   0.73 kB
dist/assets/index-D8LbpmqF.css              72.30 kB │ gzip:  12.09 kB
dist/assets/purify.es-BKvm9NlY.js           31.55 kB │ gzip:  12.23 kB
dist/assets/index.es-B1ZOC2kP.js           159.85 kB │ gzip:  53.59 kB
dist/assets/vendor-react-BZF8t2Eg.js       164.00 kB │ gzip:  53.66 kB
dist/assets/html2canvas.esm-QH1iLAAe.js    202.38 kB │ gzip:  48.04 kB
dist/assets/vendor-firebase-Cy4y0RPb.js    722.34 kB │ gzip: 182.12 kB
dist/assets/vendor-three-yEuRbR-v.js       910.13 kB │ gzip: 244.01 kB
dist/assets/index-DY0YUU0e.js            1,583.03 kB │ gzip: 430.57 kB
✓ built in 32.42s
Exit Code: 0
```

### 7.2 Security Verification
- **Frontend Bundle Scanning:** Ran automated regex scanner across all `dist/assets/*.js` files for API key prefixes (`AIzaSy`). **Result: 0 matches found.**
- **Netlify Function Handler:** `netlify/functions/gemini.ts` strictly verifies that `process.env.GEMINI_API_KEY` is loaded in Node.js server runtime before dispatching requests to Google's REST endpoint.

---

## 8. College Demonstration Script (10-Minute Walkthrough)

| Minute | Stage | Demonstration Action | Key Speaking Points |
| :--- | :--- | :--- | :--- |
| **0:00 – 1:30** | **Introduction & Landing Page** | Open `https://your-site.netlify.app`. Showcase hero section, blueprint card, and click **"Explore PLANOVA Demo"**. | *"PLANOVA is an AI-powered celebration management platform architected for Indian weddings and milestone celebrations. We built this on a strict zero-cost architecture with zero paid APIs."* |
| **1:30 – 3:00** | **Sidebar & Dashboard** | Highlight the left collapsible sidebar navigation (17 routes). Inspect the preloaded "Royal Wedding – Jaipur" card. | *"Our left sidebar provides rapid access to 17 specialized modules. Clicking Explore Demo instantly loaded our complete Jaipur Royal Wedding showcase with ₹18.5 Lakhs budget and 450 guests."* |
| **3:00 – 4:30** | **AI Decoration Studio & 3D Preview** | Navigate to `/decor-studio`. Click "Generate AI Decor Concept". Show mandap specifications, lighting setup, and shopping list. Click "Launch 3D Spatial Studio". | *"Our AI Decoration Studio doesn't just write generic text—it creates architectural mandap designs, specifies 2700K warm amber par cans, calculates shopping costs, and seamlessly links to our interactive Three.js 3D studio."* |
| **4:30 – 6:00** | **Seating Arrangement Planner** | Navigate to `/seating-planner`. Show the top-down circular table layout, chair dots, and stage focal point. Demonstrate reassigning a guest between Table 1 and Table 2. | *"Seating 450 guests is usually chaotic. PLANOVA uses a spatial top-down SVG floorplan where VIPs and elders are automatically clustered near the royal stage. Notice how dragging or reassigning a guest updates capacity in real-time."* |
| **6:00 – 7:15** | **Catering & Portion Calculator** | Navigate to `/catering-planner`. Highlight the Rajasthani Royal menu and scroll to the **Commercial Raw Ingredient Requirements**. | *"Banquet food waste is a huge problem in Indian weddings. Our AI calculates exact grocery requirements—such as 90 kg of Basmati Rice and 80 kg of Paneer—to eliminate over-purchasing."* |
| **7:15 – 8:30** | **Risk Predictor & Floating NOVA** | Navigate to `/risk-predictor`. Point out the 88/100 Event Readiness gauge. Check off a contingency task to show the score increase. Click the bottom-right **NOVA AI icon** and ask a question. | *"Our Risk Predictor evaluates budget burn, upcoming winter evening temperature drops, and unconfirmed vendors. Furthermore, NOVA AI is always floating on every page, ready to answer questions with full contextual awareness."* |
| **8:30 – 9:30** | **Local Vendor Finder** | Navigate to `/vendor-finder`. Search for "Venues & Banquets" in Jaipur. Show the green **Verified OSM Location** badge and click "Add to Event". | *"Instead of hallucinating fake phone numbers, PLANOVA queries live OpenStreetMap geospatial data to discover authentic establishments and pairs them with negotiation advice."* |
| **9:30 – 10:00** | **Data Export & Zero-Cost Architecture** | Navigate to `/settings`. Click **"Export JSON"** to download the offline backup. Conclude presentation. | *"PLANOVA proves that modern web applications with 3D graphics, spatial algorithms, and AI intelligence can be built on a genuinely ₹0 budget with complete data privacy."* |

---

## 9. Netlify Deployment Checklist

1. **Push Changes to GitHub:**
   ```bash
   git add .
   git commit -m "feat: complete PLANOVA ultimate website upgrade"
   git push origin main
   ```
2. **Netlify Dashboard Configuration:**
   - Link repository to Netlify.
   - Build Command: `npm run build`
   - Publish Directory: `dist`
   - Functions Directory: `netlify/functions`
3. **Environment Variables Configuration:**
   - Under **Site configuration > Environment variables**, add:
     - `GEMINI_API_KEY`: *(Your Google AI Studio API key)*
4. **Deploy Verification:**
   - Trigger deploy.
   - Confirm `/api/gemini/generateContent` returns HTTP 200 via `netlify/functions/gemini.ts`.
   - Confirm "Explore PLANOVA Demo" launches instantly without errors.
