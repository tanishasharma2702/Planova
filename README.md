# PLANOVA – Complete AI-Powered Event Planning Platform
> **Tagline:** *"Plan Smart. Celebrate Big."* / *"स्मार्ट प्लानिंग। भव्य उत्सव।"*

PLANOVA is a production-grade, responsive, full-stack AI event planning web application. It combines Google Gemini AI, Three.js spatial 3D visualization, Firebase Authentication, Cloud Firestore, Firebase Storage, and a centralized bilingual (English & Hindi) internationalization architecture.

## 🚀 Major Integrated Modules & Capabilities

### 1. Smart Budget Manager
- Overall event budget setting and adjustment.
- Real expense tracking across 8 categories: Venue, Decoration, Catering, Photography, Entertainment, Transportation, Shopping, and Other.
- Real calculations: Total planned budget, Total committed/spent, Remaining balance, and Budget utilization %.
- Early warnings for approaching budget (>=80%) and critical alert banner for exceeding budget (>100%).
- Interactive expense distribution visualization using **Recharts** (PieChart).
- Filter expenses by category and date.
- **NOVA AI Budget Optimization Report**: Gemini analysis of real recorded expenses identifying 5-15% cost savings, vendor bundling tips, and negotiation leverage.

### 2. Guest Management & RSVP Portal
- Comprehensive guest directory tracking name, phone, email, group, invitation status, RSVP status, plus-ones, and dietary preferences (Vegetarian, Jain, Non-Vegetarian, Vegan, None).
- Groups: Family, Friends, Relatives, College, Colleagues, Others.
- Statuses: Not Sent, Sent, Delivered, Opened; RSVPs: Accepted (Confirmed), Declined, Maybe, Pending.
- **Public Shareable RSVP Link** (`/rsvp/:eventId`): Publicly accessible responsive page where invited guests can submit their response, dietary needs, plus-ones, and wishes without having an account.
- Real-time submission handling: Updates guest record and triggers an in-app host notification.
- **NOVA AI Personalized Guest Invite**: Generates bespoke, culturally warm invitation messages tailored for individual guests and families.

### 3. Smart Task & Checklist Manager
- Milestones and checklist tracking organized into event categories.
- Real calculations: Total tasks, Completed, In Progress, Pending, and Completion Rate %.
- **Overdue Task Detection**: Highlights overdue milestones with an alert banner and badges.
- Filter tasks by status (All, Pending, In Progress, Completed, Overdue) and priority (High, Medium, Low).
- **NOVA AI Task Recommendations**: Generates 6 to 8 crucial preparation tasks with a review modal where users inspect, select, and approve tasks before saving.

### 4. Vendor Organizer & Quotation Comparison
- Vendor pipeline tracking categories: Venue, Catering, Decor, Photography, Videography, Makeup & Styling, Music & DJ, Entertainment, Transportation, Invitations & Gifts, Other.
- Statuses: Shortlisted, Contacted, Negotiating, Confirmed (Booked), Rejected.
- Store contact persons, phone numbers, quoted prices, advance paid, and booking terms.
- **Quotation Comparison View**: Compares multiple vendor quotes within each category side-by-side to assist in decision-making.

### 5. Real-Time Event Countdown
- Live real-time ticker displaying Days, Hours, Minutes, and Seconds (updating every 1000ms).
- Prominently featured on the Host Dashboard and the Event Details Hub.
- **Celebration Concluded State**: When the event date passes, displays a celebratory concluded banner.
- **Featured Countdown Selector**: Allows users to select which of their upcoming celebrations is featured in the main dashboard banner.

### 6. Event Timeline & Schedule
- Multi-day itinerary planner (Day 1, Day 2, Day 3, etc.).
- Activities with start and end times, title, location, category, and coordinator notes.
- **Overlap Conflict Detection**: Automatically detects and highlights conflicting time slots on the same day.
- **NOVA AI Schedule Recommendations**: Generates structured multi-day schedules with approval before saving.

### 7. Event Document & File Manager
- Secure file attachment to events supporting PDFs and high-resolution images (PNG, JPG, JPEG, WebP).
- Strict validation: mime type verification and 5MB maximum file size limit.
- Document preview modal (PDF viewer and image previewer), download, and deletion.

### 8. Smart In-App Notification Center
- Integrated bell icon in the Navbar with an unread badge counter and animated dropdown.
- Proactive event notifications:
  - Task deadlines approaching and overdue tasks.
  - Budget limit warnings (approaching 80%) and budget exceeded alerts.
  - Real-time RSVP responses received from the public RSVP link.
  - Celebration approaching reminders (3 days, 1 day, today).
- Mark as read, mark all as read, and direct navigation links to event tabs.

### 9. AI Event Insights & Health Audit
- One-click comprehensive AI audit powered by Gemini.
- Analyzes actual recorded data: budget, expenses, tasks, guests, and timeline.
- Overall readiness score (0-100) and status badge (Excellent, Good, Needs Attention).
- Actionable high-impact recommendations, urgent risk detection, budget observation, and RSVP capacity analysis.

### 10. Event Export & Reports
- One-click print-ready PDF event dossier generation using **jsPDF**.
- Styled in PLANOVA's official brand palette (`#724319`, `#D88180`, `#CAD182`).
- Compiles event overview, financial and budget summary with itemized expenses, guest RSVP attendance breakdown, task completion rate, and itinerary milestones.

---

## 🎨 Official Brand Identity & Color Palette

The entire platform adheres strictly to the official PLANOVA design system:
- **Deep Brown (`#724319`)**: Primary brand anchor, grand headings, navigation headers, and text accents.
- **Muted Rose (`#D88180`)**: Primary interactive buttons, focus states, active pills, and vibrant highlights.
- **Soft Pink (`#F7B1B0`)**: Subtle cards, border accents, and secondary decorative highlights.
- **Warm Cream (`#FEEAC7`)**: Background surfaces, content sections, and chip backdrops.
- **Soft Olive Green (`#CAD182`)**: Secondary accents, success states, and celebratory details.
- **Dark Theme Palette**: Carefully calibrated deep warm charcoals (`#1C1613`, `#29211C`, `#362C26`) that maintain the brand tone without cold blue-slate tones.

---

## 🏗️ Technical Architecture & Directory Layout

```
planova/
├── firestore.rules                        # Firebase Firestore security rules (per-user isolation)
├── storage.rules                          # Firebase Storage rules (avatar & event media security)
├── .env.example                           # Template for Firebase and Gemini API keys
├── functions/                             # Firebase Cloud Functions (Secure Serverless Backend)
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       └── index.ts                       # Server-side Gemini API proxy, event plan generator, cascade delete
├── public/
│   └── planova-logo.svg                   # Official celebratory brand mark & typography
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx                 # Dynamic navbar with bilingual switcher, auth pill & navigation
│   │   │   ├── Footer.tsx                 # Multi-column footer with contact, categories & legal
│   │   │   └── ProtectedRoute.tsx         # Route protection for private application features
│   │   └── ui/
│   │       ├── Badge.tsx                  # Pill badges (olive, rose, brown, cream, pink)
│   │       ├── Button.tsx                 # Button with variants, sizes & loading states
│   │       ├── Card.tsx                   # Warm-toned cards & glassmorphism containers
│   │       ├── Modal.tsx                  # Accessible modal dialog with backdrop blur & key listeners
│   │       └── SectionHeading.tsx         # Standardized typography with badge, title & subtitle
│   ├── context/
│   │   └── AuthContext.tsx                # Auth state, login, register, profile, theme & language sync
│   ├── data/
│   │   ├── categoriesData.ts              # 8 Indian & global event categories & ceremony chips
│   │   ├── themesData.ts                  # 11 Curated ready-made 3D themes (Royal, Floral, Boho, Vedic, etc.)
│   │   └── invitationTemplates.ts         # Digital invitation templates with default styles
│   ├── features/
│   │   ├── auth/
│   │   │   └── AuthModal.tsx              # Tabbed registration & login modal (avatars, camera & upload)
│   │   ├── landing/                       # 10 Landing page section components from Phase 1
│   │   └── studio3d/
│   │       ├── Scene3D.tsx                # Three.js meshes: stage, chandeliers, balloon arch, backdrops, furniture
│   │       └── Studio3DCanvas.tsx         # React Three Fiber Canvas with OrbitControls & lighting sliders
│   ├── locales/
│   │   ├── en.json                        # Comprehensive English translations
│   │   └── hi.json                        # Comprehensive Hindi (हिन्दी) translations
│   ├── pages/
│   │   ├── LandingPage.tsx                # Public landing page with access control
│   │   ├── DashboardPage.tsx              # Personalized dashboard with real metrics & countdowns
│   │   ├── AiEventPlannerPage.tsx         # 3-step AI Event Planner with Indian categories & Gemini generation
│   │   ├── ThemeStudioPage.tsx            # Theme & 3D Decoration Studio with live customization & AI suggestions
│   │   ├── InvitationMakerPage.tsx        # Couture digital invitation maker with PNG/JPG/PDF exports
│   │   ├── NovaChatPage.tsx               # Dedicated NOVA AI assistant chat with full PLANOVA knowledge base
│   │   ├── ProfilePage.tsx                # Profile management with photo/avatar updates & real event stats
│   │   ├── SettingsPage.tsx               # Theme mode (Light/Dark/System), language, notifications, delete account
│   │   ├── EventBudgetPage.tsx            # Smart Budget Manager with Recharts category analytics
│   │   ├── EventGuestsPage.tsx            # Guest list with RSVP tracking, dietary preferences & search/filter
│   │   └── EventTasksPage.tsx             # Milestone checklist, progress tracker & vendor organizer
│   ├── services/
│   │   ├── firebase.ts                    # Firebase App, Auth, Firestore & Storage initialization
│   │   ├── dataService.ts                 # Full CRUD operations for users, events, expenses, guests, tasks, vendors
│   │   ├── geminiService.ts               # Google Gemini API integration & structured knowledge base
│   │   └── i18n.ts                        # Centralized i18next configuration
│   ├── types/                             # Complete TypeScript data contracts & models
│   ├── utils/
│   │   └── cn.ts                          # Utility for Tailwind class merging
│   ├── App.tsx                            # React Router tree & application shell
│   ├── index.css                          # Tailwind layers & custom warm styling
│   └── main.tsx                           # React entry point
└── package.json
```

---

## ⚡ Features & Modules Implemented

### 1. User Registration & Authentication (Phase 2)
- Complete account creation using Firebase Authentication.
- Form fields: Full name, age, email address, residential address, state, city, password, confirm password.
- **Profile Picture Options**:
  1. **Predefined Avatar Gallery**: 8 high-res celebratory avatars (Royal Host, Lotus Flower, Peacock Grace, Royal Lion, Celebration Star, Nature Serenity, Festive Joy, Classic Elegance).
  2. **Device File Upload**: Upload user-selected image.
  3. **Device Camera Capture**: WebRTC camera stream with permission request, photo snap and preview before saving.
- Secure login, logout, password change, and full account deletion with confirmation modal.
- Protected private routes: unauthenticated visitors cannot access the dashboard, planner, 3D studio, or invitations.

### 2. Centralized English & Hindi Language System (Phase 3)
- Fully centralized internationalization using `i18next`.
- **Entire website switches dynamically**: Navigation, buttons, forms, labels, error messages, confirmation modals, dashboard cards, 3D studio, and invitation templates.
- Language preference is stored in the user profile and restored upon re-login.

### 3. Light, Dark, and System Theme Switching (Phase 3)
- Default theme is **Light**.
- Theme selector is **exclusively inside Settings**, as mandated.
- Three options: **Light**, **Dark**, **System** (follows device appearance using `window.matchMedia`).
- Dark theme preserves the PLANOVA brand palette without harsh cold tones.

### 4. User Profile & Settings (Phase 3)
- Dedicated Profile page showing full name, age, email, residential address, verified host badge, and **actual calculated celebration statistics** (Total, Upcoming, Completed).
- Settings page with:
  - Theme mode selector.
  - Bilingual language selector.
  - Notification toggles (Email updates, milestone countdown alerts, budget overspend alerts).
  - Privacy toggles.
  - Help, Support, and Experience Centre contact info.
  - Confirmation modals for Logout and Permanent Account Deletion.

### 5. Personalized Event Dashboard (Phase 4)
- Personalized welcome greeting with user's chosen profile photo/avatar.
- **Real Metrics Summary**: Total events, Upcoming events, In Planning, Completed, Total Planned Budget, Nearest Event Countdown (e.g. "18 Days Remaining").
- **Strict Data Integrity**: Absolutely **no fake data, dummy reviews, or fabricated numbers**.
- **Genuine Empty States**: When a new user has no events, a clean, inviting empty state guides them to create their first celebration.
- **My Events in 3 Sections**: Upcoming Events, Planning in Progress, and Completed Events.
- Event actions: Edit details, mark as completed, delete with confirmation modal, and direct links to Budget, Guests, 3D Decor, and Invitations.

### 6. NOVA AI Assistant & Chatbot (Phase 5)
- Dedicated chat interface communicating in **English, Hindi, and Hinglish**.
- Powered by **Google Gemini API** (`gemini-1.5-flash`).
- **Structured PLANOVA Knowledge Base**: Explains every feature, 3D studio, budget manager, invitations, troubleshooting, and FAQs.
- Conversational event assistance: Suggests regional catering menus, Mehendi themes, Indian city rate-cards, entertainment, and volunteer run-sheets.
- Understands follow-up questions and maintains conversational memory.

### 7. AI Event Planner (Phase 6)
- **Step 1: Event Selection**: Searchable Indian categories (Wedding, Personal, Religious, Family, College, Professional, Social, and custom **OTHER** with text input).
- **Step 2: Event Details**: Collects event title, date, duration, city/location, indoor/outdoor, guest headcount, total budget, decor preferences, food preferences, and dynamic questions tailored to the category.
- **Step 3: Gemini Plan Generation**: Produces a comprehensive plan with overview, day-of timeline, preparation checklist by phase, catering suggestions, decoration ideas, entertainment, and an itemized budget breakdown with percentages.
- Users can edit, regenerate, or save the plan directly to their dashboard. Saving automatically populates the event's initial budget expenses and milestone tasks!

### 8. Theme & Decoration Studio (Phase 7)
- 11 Curated ready-made themes (Royal Heritage Wedding, Blushing Floral Mandap, Minimalist Ivory Zen, Crystal Chandelier Gala, Vibrant Bollywood Sangeet, Pastel Birthday, Princess Fairytale, Wild Safari Botanical, Boho Sunset Meadow, Vedic Sanctum Puja, Executive Lumina).
- Category filters and search bar.
- **Gemini AI Theme Architect**: Enter a natural language description (e.g., *"Lakefront Mehendi with terracotta pots and pampas grass under ₹3 Lakhs"*), and Gemini translates it into colors and 3D spatial parameters!

### 9. Interactive 3D Decoration Preview (Phase 8)
- Real interactive 3D spatial studio built with **Three.js**, **React Three Fiber**, and **Drei**.
- **Interactive Controls**:
  - Full 3D camera rotation and zoom via `OrbitControls`.
  - Color pickers for primary drapery, secondary accents, floor ground, and carpet runner.
  - Lighting atmosphere selector (Warm, Cool, Golden, Dramatic, Festive) with intensity slider.
  - Backdrop structures: Royal Curtains, Dense Floral Wall, Wooden Arch, Concert LED Screen, Fairy Lights.
  - Furniture styles: Carved Royal Thrones, Traditional Baithak floor gaddi/bolsters, Modern Lounge sofa, Banquet tables.
  - Toggles for Crystal Chandeliers, Balloon Arches, and Carpet Runners.
  - Reset camera view and Fullscreen mode.
  - Save 3D configuration directly to any user event.

### 10. AI Digital Invitation Maker & Download (Phase 9)
- Couture invitation designer supporting Weddings, Birthdays, Anniversaries, Religious Pujas, College Fests, and Corporate Galas.
- **Gemini AI Wording**: Generates celebratory headlines, poetic messages, and RSVP phrasing in English or Hindi.
- Live editor for fonts (Serif, Sans, Regal Display, Devanagari), background colors, decorative borders, floral vignettes, and sacred symbols.
- **High-Resolution Exports**:
  - **PNG** (via `html-to-image`)
  - **JPG** (via `html-to-image`)
  - **PDF** (via `jsPDF` + `html-to-image`)
- Save and link invitations to the user's event.

### 11. Smart Budget Manager (Phase 10)
- Track total budget, estimated expenses, actual payments, and remaining balance.
- Category breakdowns: Venue, Decoration, Catering, Photography, Entertainment, Transport, Invitations, Miscellaneous.
- **Recharts Interactive Pie Chart** visualizing real expenditure distribution.
- Add, edit, mark paid, and delete individual expense items.

### 12. Guest Management & RSVPs (Phase 10)
- Add guests with contact details (email, phone), family/group affiliation, plus-ones, and dietary preferences (Pure Vegetarian, Jain, Non-Veg, Vegan).
- RSVP status tracking: Attending, Pending, Declined.
- Real-time attendance headcount calculations.
- Search and filter by RSVP status or group.

### 13. Smart Checklist, Milestones & Vendor Organizer (Phase 10)
- Chronological milestone checklist with priorities (High, Medium, Low), deadlines, and progress completion bar.
- **Vendor & Venue Organizer**: Store vendor names, categories, contact persons, phone numbers, emails, and quoted prices.

---

## 🔒 Security Architecture & Rules

- **Firebase Firestore Rules (`firestore.rules`)**: Strict document isolation ensuring users can only read, write, or query their own records (`request.auth.uid == userId`).
- **Firebase Storage Rules (`storage.rules`)**: File size restrictions (<5MB for profile photos, <10MB for event media) and image content-type validation.
- **Firebase Cloud Functions (`functions/src/index.ts`)**: Server-side proxy for Gemini API calls, keeping `GEMINI_API_KEY` stored securely in environment secrets without client exposure.
- **Persistent Local Fallback**: When running before the user configures live Firebase credentials, an in-browser indexed engine guarantees that all features, registration, event creation, and data modifications work seamlessly without crashing.

---

## 🚀 How to Run the Application

### Prerequisites
- Node.js v18+ (tested on Node v22)
- npm or pnpm

### 1. Configure Environment Secrets
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Add your credentials:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_FIREBASE_API_KEY=your_firebase_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```
*(If Firebase credentials are not yet added, the platform automatically activates its persistent storage adapter so every feature, form, 3D studio, and planner can be tested immediately!)*

### 2. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for Production
```bash
npm run build
npm run preview
```
*(Verified: TypeScript compiles with 0 errors and bundles cleanly).*
