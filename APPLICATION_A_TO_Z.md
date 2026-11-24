# CERBERUS — Complete A-Z Application & Styling Architecture Guide

> **Document Purpose:** An exhaustive, end-to-end reference of the Cerberus codebase. This guide details **what each feature does**, its operational mechanics, data flow, and provides an **exact mapping to the source code for every CSS style, Tailwind class, inline style, animation, and design token**.

---

## 📑 TABLE OF CONTENTS
1. [System Architecture & Technology Stack](#1-system-architecture--technology-stack)
2. [Global Styling, Theme & Design Tokens](#2-global-styling-theme--design-tokens)
   - [2.1 Global CSS & Font Configuration](#21-global-css--font-configuration)
   - [2.2 Design System Tokens (`src/docs/`)](#22-design-system-tokens-srcdocs)
   - [2.3 Ambient Background Glows & Canvas Styling](#23-ambient-background-glows--canvas-styling)
3. [Exhaustive Feature & Component Inventory (A to Z)](#3-exhaustive-feature--component-inventory-a-to-z)
   - [3.1 Navbar Component](#31-navbar-component)
   - [3.2 User Profile Component](#32-user-profile-component)
   - [3.3 Login Button Component](#33-login-button-component)
   - [3.4 Hero Section Component](#34-hero-section-component)
   - [3.5 Stats Bar Component](#35-stats-bar-component)
   - [3.6 Map Section & Client-Only Wrapper](#36-map-section--client-only-wrapper)
   - [3.7 Incident Map & Focus Map Controller](#37-incident-map--focus-map-controller)
   - [3.8 Map Marker Factory & Multi-Source Pin Icons](#38-map-marker-factory--multi-source-pin-icons)
   - [3.9 Incident Feed & Multi-Source Filter System](#39-incident-feed--multi-source-filter-system)
   - [3.10 Incident Card Component](#310-incident-card-component)
   - [3.11 Dedicated Report Page & Route Guard](#311-dedicated-report-page--route-guard)
   - [3.12 Multi-Step Report Wizard (Steps 1–4)](#312-multi-step-report-wizard-steps-14)
   - [3.13 Incident Detail Page & Mini-Map](#313-incident-detail-page--mini-map)
   - [3.14 Footer Component](#314-footer-component)
4. [Backend Engines, Geocoding & Business Logic](#4-backend-engines-geocoding--business-logic)
   - [4.1 Explainable Severity Classification Engine](#41-explainable-severity-classification-engine)
   - [4.2 Explainable Confidence & Verification Engine](#42-explainable-confidence--verification-engine)
   - [4.3 External News Intelligence Ingestion Pipeline](#43-external-news-intelligence-ingestion-pipeline)
   - [4.4 Spatial-Temporal Clustering & Deduplication](#44-spatial-temporal-clustering--deduplication)
   - [4.5 Evidence Privacy & Metadata Stripping Architecture](#45-evidence-privacy--metadata-stripping-architecture)
   - [4.6 Geocoding Service (OpenStreetMap Nominatim)](#46-geocoding-service-openstreetmap-nominatim)
   - [4.7 Fallback Locality Coordinate Presets](#47-fallback-locality-coordinate-presets)
   - [4.8 Firebase Authentication Service](#48-firebase-authentication-service)
   - [4.9 Firebase Firestore Service & Real-Time Sync](#49-firebase-firestore-service--real-time-sync)
   - [4.10 Firebase Storage Service](#410-firebase-storage-service)
   - [4.11 Least-Privilege Security Rules](#411-least-privilege-security-rules)
5. [Cross-Component Event Bus & Communication Flows](#5-cross-component-event-bus--communication-flows)
6. [CSS Style Quick-Finder by Visual Pattern](#6-css-style-quick-finder-by-visual-pattern)

---

## 1. System Architecture & Technology Stack

Cerberus is engineered as a modern, reactive, location-aware public safety intelligence platform.

```text
┌────────────────────────────────────────────────────────────────────────┐
│                          CERBERUS FRONTEND                             │
│      Next.js 16 (App Router) + React 19 + Tailwind CSS v4             │
│                                                                        │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────┐ │
│  │ User Profile │   │     Hero     │   │  Stats Bar   │   │  Footer  │ │
│  └──────┬───────┘   └──────┬───────┘   └──────────────┘   └──────────┘ │
│         │                  │                                           │
│         ▼                  ▼                                           │
│  ┌──────────────┐   ┌──────────────┐       focusIncident Event Bus     │
│  │ Google Auth  │   │  /report     │◀────────────────────────────────┐ │
│  │ (Protected)  │   │ (4-Step Wiz) │                                 │ │
│  └──────┬───────┘   └──────┬───────┘                                 │ │
│         │                  │                                         │ │
│         ▼                  ▼                                         │ │
│  ┌─────────────────────────────────┐   ┌───────────────────────────┐ │ │
│  │        Incident Feed            │───│      Incident Card        │─┘ │
│  │  (8 Filters + Live Search)      │   │ (Confirm, Map, & Details) │   │
│  └────────────────┬────────────────┘   └─────────────┬─────────────┘   │
│                   │                                  │                 │
│                   ▼                                  ▼                 │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │        Live Incident Map (Leaflet + Stadia Smooth Dark)         │   │
│  │   (Source Pins: Cyan/Amber/Green • Threat Rings • Auto-flyTo)   │   │
│  └────────────────────────────────┬────────────────────────────────┘   │
└───────────────────────────────────┼────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        SERVICES & CLOUD BACKEND                        │
│                                                                        │
│  ┌───────────────────────┐  ┌───────────────────────────────────────┐  │
│  │ News Ingestion Worker │  │ Firebase Firestore                    │  │
│  │ (/api/news/ingest)    │  │ - incidents collection (Real-time)    │  │
│  │ - NewsData.io / GNews │  │ - incidentSources collection          │  │
│  │ - Dev Mock Adapter    │  │ - 4-Factor Severity Engine            │  │
│  └──────────┬────────────┘  │ - 4-Factor Confidence Engine          │  │
│             ▼               │ - Duplicate-proof Verification votes  │  │
│  ┌───────────────────────┐  └───────────────────────────────────────┘  │
│  │ Spatial Deduplication │  ┌───────────────────────────────────────┐  │
│  │ (Haversine Clustering)│  │ Firebase Storage                      │  │
│  └───────────────────────┘  │ - Validated evidence uploads (10MB)   │  │
│  ┌───────────────────────┐  │ - Metadata / EXIF stripping pipeline  │  │
│  │ OpenStreetMap Geocode │  └───────────────────────────────────────┘  │
│  └───────────────────────┘                                             │
└────────────────────────────────────────────────────────────────────────┘
```

### Core Technologies:
* **Framework:** Next.js `16.2.7` (App Router with Turbopack)
* **UI Library:** React `19.2.4` & React DOM `19.2.4`
* **Language:** TypeScript `^5` (strict configuration, zero type suppressions)
* **Styling:** Tailwind CSS `^4` with `@tailwindcss/postcss`
* **Maps & Geospatial:** `leaflet` `^1.9.4`, `react-leaflet` `^5.0.0`, `@types/leaflet` `^1.9.21`
* **Tiles Provider:** Stadia Maps (*Alidade Smooth Dark* theme)
* **Geocoding:** OpenStreetMap Nominatim Geocoding API + Locality Fallback Dictionary
* **Backend, Auth & Storage:** Firebase `^12.14.0` (Auth, Firestore, Cloud Storage)
* **Security:** Least-privilege rules (`firestore.rules` and `storage.rules`)

---

## 2. Global Styling, Theme & Design Tokens

### 2.1 Global CSS & Font Configuration
* **Files:**
  - `src/app/globals.css`
  - `src/app/layout.tsx`

#### Layout CSS (`src/app/layout.tsx`):
* **Lines 28–34:**
  ```tsx
  <html
    lang="en"
    className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
  >
    <body className="min-h-full flex flex-col bg-black text-white">
      {children}
    </body>
  </html>
  ```
  - `h-full` / `min-h-full`: Forces full viewport vertical stretching without collapsed margins.
  - `flex flex-col`: Establishes vertical flex flow for sticky footer behavior.
  - `bg-black`: Sets root canvas background to pitch black (`#000000`).
  - `text-white`: Default typography color set to pure white (`#ffffff`).
  - `antialiased`: Enables subpixel font smoothing for crisp text rendering.
  - Font definitions: Google Geist Sans (`--font-geist-sans`) and Geist Mono (`--font-geist-mono`).

#### Global Stylesheet (`src/app/globals.css`):
* **Lines 1–35:**
  - `@import "tailwindcss";`: Tailwind v4 pure CSS module import.
  - `:root`: Declares default `--background: #ffffff;` and `--foreground: #171717;`.
  - `@theme inline`: Registers theme tokens mapping `--color-background`, `--color-foreground`, `--font-sans`, and `--font-mono`.
  - `@media (prefers-color-scheme: dark)`: Dark mode override variables `--background: #0a0a0a;` and `--foreground: #ededed;`.
  - `html { scroll-behavior: smooth; }`: Native browser smooth scrolling for hash jumps (e.g., `#live-map`, `#live-feed`).
  - `html, body { overflow-x: hidden; }`: Hard prevents horizontal scroll leaks across mobile devices caused by large blur orbs.

---

### 2.2 Design System Tokens (`src/docs/`)

#### A. Color Palette (`src/docs/colors.ts`)
```typescript
export const CERBERUS_COLORS = {
  background: "#0B1220",                 // Deep tactical navy canvas
  surface: "#111827",                    // Slate card and panel background
  glass: "rgba(17, 24, 39, 0.72)",       // Translucent frosted glass fill

  primary: "#2563EB",                    // Royal cobalt blue for interactive highlights
  primaryHover: "#1D4ED8",               // Deepened blue for button hover states

  success: "#22C55E",                    // Emerald green (Low Threat / Verified)
  warning: "#EAB308",                    // Amber yellow (Medium Threat / Unverified)
  danger: "#DC2626",                     // Ruby red (High Threat)
  critical: "#991B1B",                   // Crimson dark red (Critical Threat)

  text: "#F8FAFC",                       // High-contrast off-white body text
  muted: "#94A3B8",                      // Slate gray for labels, timestamps & captions

  border: "rgba(255, 255, 255, 0.08)",   // Delicate white hairline border for dark glass

  glowBlue: "rgba(37, 99, 235, 0.35)",   // Blue volumetric aura
  glowGreen: "rgba(34, 197, 94, 0.35)",  // Green volumetric aura
  glowYellow: "rgba(234, 179, 8, 0.35)", // Yellow volumetric aura
  glowRed: "rgba(220, 38, 38, 0.35)",    // Red volumetric aura
} as const;
```

#### B. Border Radius System (`src/docs/radius.ts`)
```typescript
export const CERBERUS_RADIUS = {
  sm: "10px",     // Badges, tags, miniature controls
  md: "16px",     // Buttons, inputs, dropdown selectors
  lg: "24px",     // Inner modal cards, stats widgets
  xl: "32px",     // Floating modals, main containers
  full: "999px",  // Circular avatars, status pills, filter tabs
} as const;
```

#### C. Drop Shadow & Glow System (`src/docs/shadows.ts`)
```typescript
export const CERBERUS_SHADOWS = {
  soft: "0 8px 30px rgba(0,0,0,0.25)",          // Elevation depth for floating surfaces
  glowBlue: "0 0 20px rgba(37,99,235,0.45)",     // Neon cyan/blue back-glow
  glowGreen: "0 0 20px rgba(34,197,94,0.45)",    // Neon green back-glow
  glowYellow: "0 0 20px rgba(234,179,8,0.45)",   // Neon yellow back-glow
  glowRed: "0 0 24px rgba(220,38,38,0.55)",      // Neon red emergency back-glow
} as const;
```

#### D. Typography Classes (`src/docs/typography.ts`)
```typescript
export const CERBERUS_TYPE = {
  heading: "font-bold tracking-tight",           // Page and section titles
  title: "font-semibold",                        // Card and modal headers
  body: "font-normal",                           // Descriptions and feed content
  caption: "text-sm text-slate-400",             // Metadata, counts, and status labels
} as const;
```

---

### 2.3 Ambient Background Glows & Canvas Styling
* **File:** `src/app/page.tsx`
* **Lines 10–24:**
```tsx
<div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
  {/* Top-Left Cyan Atmospheric Aura */}
  <div className="absolute top-[2%] left-[-8%] h-[38rem] w-[38rem] rounded-full bg-cyan-500/15 blur-[150px] animate-pulse" />

  {/* Center-Left Deep Blue Ambient Aura */}
  <div className="absolute top-[32%] left-[25%] h-[30rem] w-[30rem] rounded-full bg-blue-600/10 blur-[140px]" />

  {/* Mid-Right / Bottom-Right Restored Crimson Safety Ambient Glow */}
  <div className="absolute top-[48%] right-[-10%] h-[42rem] w-[42rem] rounded-full bg-red-600/18 blur-[160px] animate-pulse" />

  {/* Deep Bottom-Right Subtle Red Horizon Glow */}
  <div className="absolute bottom-[-5%] right-[5%] h-[32rem] w-[32rem] rounded-full bg-red-500/15 blur-[140px]" />
</div>
```

#### CSS Breakdown:
1. `fixed inset-0 pointer-events-none z-0`: Pinned across entire scroll viewport without intercepting clicks.
2. `bg-red-600/18`, `bg-red-500/15`: Restores the prominent crimson safety aura on the right/bottom-right.
3. `blur-[160px]`: Extreme Gaussian diffusion for ultra-soft chromatic bleeding.
4. `animate-pulse`: Organic living heartbeat rhythm.

---

## 3. Exhaustive Feature & Component Inventory (A to Z)

---

### 3.1 Navbar Component
* **Source File:** `src/components/Navbar.tsx`
* **What the Feature Does:**
  - Sticky glassmorphic top header (`sticky top-0 z-40 backdrop-blur-xl bg-black/60 border-b border-white/10`).
  - Brand mark: Square red badge (`w-8 h-8 rounded-lg bg-red-600/20 border border-red-500/40 text-red-500 font-black`) with "CERBERUS" wordmark linking to `/`.
  - Desktop nav links to Live Map (`/#live-map`), Incident Feed (`/#live-feed`), and Report Incident (`/report`).
  - Houses the compact `UserProfile` component on the right.

---

### 3.2 User Profile Component
* **Source File:** `src/components/UserProfile.tsx`
* **What the Feature Does:**
  - Real-time Firebase Auth state tracking (`onAuthStateChanged`).
  - **Compact Avatar:** Scaled down to `w-8 h-8 sm:w-9 sm:h-9` (`36px`).
  - **Image Fallback:** Implements `onError={() => setImgError(true)}` to render a styled circle with the user's uppercase initial if Google's photo URL fails to load.
  - **Truncated Display Name:** `max-w-[90px] sm:max-w-[140px] truncate text-xs sm:text-sm font-medium`.
  - **Online Status Indicator:** Green/gray status subtext.
  - **Compact Logout Action:** `text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 px-2 py-1 rounded-lg`.
  - **Logged-out State:** Renders an inline Google Sign In button with Google SVG logo.

---

### 3.3 Login Button Component
* **Source File:** `src/components/LoginButton.tsx`
* **What the Feature Does:**
  - Standalone reusable authentication trigger calling `signInWithPopup(auth, googleProvider)`.
  - Styling: `bg-white text-black px-6 py-3 rounded-2xl font-semibold hover:bg-gray-200 transition`.

---

### 3.4 Hero Section Component
* **Source File:** `src/components/Hero.tsx`
* **What the Feature Does:**
  - Main hero header: `text-5xl sm:text-8xl font-black` with gradient text clip.
  - **Authenticated Reporting Workflow:**
    - If user is authenticated: Clicking **"Report Incident"** navigates directly to `/report`.
    - If user is NOT authenticated: Clicking **"Report Incident"** triggers Google OAuth popup; upon successful authentication, immediately redirects to `/report`.
  - **Secondary Actions:**
    - "Sign In with Google" button for quick sign-in without immediate reporting.
    - "Explore Live Map" button with smooth scroll to `#live-map`.

---

### 3.5 Stats Bar Component
* **Source File:** `src/components/StatsBar.tsx`
* **What the Feature Does:**
  - 4-column glassmorphic metrics bar:
    1. Reports Today: `text-cyan-400 shadow-cyan-500/20`
    2. Verified Incidents: `text-green-400 shadow-green-500/20`
    3. Critical Alerts: `text-red-400 shadow-red-500/20`
    4. Active Watchers: `text-yellow-400 shadow-yellow-500/20`
  - Styling: `backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 shadow-2xl`.

---

### 3.6 Map Section & Client-Only Wrapper
* **Source Files:**
  - `src/components/MapSection.tsx`
  - `src/components/ClientOnlyMap.tsx`
* **What the Feature Does:**
  - `ClientOnlyMap.tsx` implements Next.js dynamic import with `{ ssr: false }` to prevent Leaflet window reference errors during server rendering.
  - Displays **Source Type Legend**:
    - Cyan dot: Community Report
    - Amber dot: News Intelligence
    - Emerald dot: Official Confirmation
  - Live radar pulse beacon.

---

### 3.7 Incident Map & Focus Map Controller
* **Source File:** `src/components/IncidentMap.tsx`
* **What the Feature Does:**
  - Leaflet MapContainer centered on Bengaluru (`12.9716, 77.5946`) with Stadia Alidade Smooth Dark tiles.
  - `scrollWheelZoom={false}`: Prevents page scroll hijacking.
  - `FocusMap`: Listens on `window.addEventListener("focusIncident", ...)` and animates the map camera via `map.flyTo([lat, lng], 15, { duration: 1.8 })`.
  - Interactive Popups: Display Category, Locality, Threat Badge, Source Type, Verification Status, and a link to `/incident/[id]`.

---

### 3.8 Map Marker Factory & Multi-Source Pin Icons
* **Source File:** `src/components/IncidentMap.tsx` (Lines 21–88)
* **What the Feature Does:**
  - Generates custom Leaflet `L.divIcon` pins with dual-attribute visual encoding:
    1. **Pin Body Color encodes Source Type:**
       - **Official:** Emerald Green (`#10b981`)
       - **News:** Amber Gold (`#f59e0b`)
       - **Community:** Electric Cyan (`#06b6d4`)
    2. **Outer Glow Ring & Inner Glyph encode Threat Severity:**
       - **Critical:** Red glow ring (`box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.9)`) + 🚨
       - **High:** Orange glow ring + ⚠️
       - **Medium:** Yellow glow ring + `!`
       - **Low:** Green glow ring + `✓`
  - Teardrop shape math: `border-radius: 50% 50% 50% 0; transform: rotate(-45deg);` with counter-rotated inner glyph container `transform: rotate(45deg);`.

---

### 3.9 Incident Feed & Multi-Source Filter System
* **Source File:** `src/components/IncidentFeed.tsx`
* **What the Feature Does:**
  - Real-time Firestore snapshot synchronization (`subscribeToIncidents`).
  - **8 Filter Tabs:**
    - `All Incidents`
    - `Critical`
    - `High`
    - `Medium`
    - `Low`
    - `Community`
    - `News Intelligence`
    - `Official Sources`
  - **Live Search Field:** Filters incidents instantly across titles, localities, and categories.
  - **Multi-criteria Sorting:** Sort by "Most Recent", "Highest Threat", or "Most Verified".
  - **Empty-State Radar Beacon:** Displays animated radar blip if selected filter has no matches.

---

### 3.10 Incident Card Component
* **Source File:** `src/components/IncidentCard.tsx`
* **What the Feature Does:**
  - **Compact Dimensions:** Reduced padding (`p-5 sm:p-6`) and heading size (`text-lg sm:text-xl font-bold`).
  - **Source Attribution Badges:** Displays `Official` (green), `News: {publisherName}` (amber), or `Community` (cyan).
  - **Threat Badges:** Color-coded threat tier tags.
  - **Duplicate-Proof Verification:** Authenticated users click "Confirm" to corroborate. Calls `verifyIncident(id, user.uid)`, preventing multiple votes from the same account.
  - **Show on Map:** Dispatches `focusIncident` custom event to fly map camera and smoothly scrolls to `#live-map`.
  - **Details Link:** Direct link to `/incident/[id]`.

---

### 3.11 Dedicated Report Page & Route Guard
* **Source File:** `src/app/report/page.tsx`
* **What the Feature Does:**
  - Primary route for incident reporting (`/report`).
  - **Route Protection Gate:** Checks Firebase authentication state.
  - **Flicker-Free Loading:** Displays loading spinner while determining auth state.
  - **Authentication Wall:** If user is not authenticated, presents an authentication card with "Sign in with Google to Continue" button, preserving intended destination.
  - Renders the `ReportWizard` once authenticated.

---

### 3.12 Multi-Step Report Wizard (Steps 1–4)
* **Source Files:**
  - `src/components/report/ReportWizard.tsx`
  - `src/components/report/IncidentStep.tsx`
  - `src/components/report/LocationStep.tsx`
  - `src/components/report/EvidenceStep.tsx`
  - `src/components/report/ReviewStep.tsx`
  - `src/components/report/StepIndicator.tsx`
  - `src/components/report/NavigationButtons.tsx`
* **What the Feature Does:**
  - **Step 1 — Incident Information:** Title input, category grid (Theft, Assault, Harassment, Accident, Fire, etc.), narrative description with character counter.
  - **Step 2 — Geographic Location:** Locality selector, street description, optional landmark, auto-detect coordinates button via OpenStreetMap Nominatim.
  - **Step 3 — Evidence & Details:** Occurrence datetime, file upload with progress bar, image preview thumbnails, remove attachments, and **two essential safety checkboxes**:
    1. *Someone was injured or requires medical attention* (`injured`)
    2. *Submit report anonymously* (`anonymous`)
  - **Step 4 — Review & Confirmation:** Full summary of entered data, edit step links, anonymous submission disclaimer, submit action.
  - **Confirmation Screen:** On write confirmation, displays a unique reference ID (e.g. `CERB-D2E84A1C`) and navigation buttons to view details or dashboard.

---

### 3.13 Incident Detail Page & Mini-Map
* **Source Files:**
  - `src/app/incident/[id]/page.tsx`
  - `src/components/IncidentMiniMap.tsx`
* **What the Feature Does:**
  - Dedicated dynamic route at `/incident/[id]`.
  - Full title, metadata, timestamps, and category badges.
  - **Interactive Mini-Map:** Client-only Leaflet map focused on the exact coordinate.
  - **Explainable Severity Score Card:** Total score out of 100 with visual progress bars for Inherent Type (/40), Harm (/25), Immediacy (/20), Exposure (/15), and bulleted explanation reasons.
  - **Explainable Confidence Score Card:** Total score out of 100 with visual progress bars for Source Reliability (/40), Corroboration (/25), Location Accuracy (/20), Freshness (/15), and explanation reasons.
  - **Supporting Source Attribution Records:** Lists all external news articles (publisher name, date, headline, summary, original link) and community confirmations.

---

### 3.14 Footer Component
* **Source File:** `src/components/Footer.tsx`
* **What the Feature Does:**
  - Platform copyright, Privacy, Safety, and Community Guidelines navigation links.

---

## 4. Backend Engines, Geocoding & Business Logic

### 4.1 Explainable Severity Classification Engine
* **Source File:** `src/lib/severityEngine.ts`
* **Formula:**
  $$\text{Severity (0–100)} = \text{Type (0–40)} + \text{Harm (0–25)} + \text{Immediacy (0–20)} + \text{Exposure (0–15)}$$
* **Thresholds:**
  - Critical: `80–100`
  - High: `60–79`
  - Medium: `35–59`
  - Low: `0–34`
* **Separation of Concerns:** Number of community reports does NOT increase severity.

---

### 4.2 Explainable Confidence & Verification Engine
* **Source File:** `src/lib/confidenceEngine.ts`
* **Formula:**
  $$\text{Confidence (0–100)} = \text{Reliability (0–40)} + \text{Corroboration (0–25)} + \text{Accuracy (0–20)} + \text{Freshness (0–15)}$$
* Distinct community confirmations increment corroboration score up to 25 points.

---

### 4.3 External News Intelligence Ingestion Pipeline
* **Source Files:**
  - `src/services/newsIngestion.ts`
  - `src/app/api/news/ingest/route.ts`
* **Capabilities:**
  - Fetches from NewsData.io or GNews if API key is present in `.env`.
  - Uses a clearly tagged Bengaluru development mock adapter if keys are omitted.
  - `isSafetyRelevant()`: Filters for public safety keywords and rejects entertainment/sports.
  - `extractBengaluruLocation()`: Extracts Bengaluru localities and coordinates.
  - **Copyright Safeguards:** Only displays publisher name, headline, short summary, and original URL. Never scrapes full text or images.
  - Ingestion endpoint: `GET /api/news/ingest` and `POST /api/news/ingest`.

---

### 4.4 Spatial-Temporal Clustering & Deduplication
* **Source File:** `src/lib/clustering.ts`
* **Logic:**
  - Uses Haversine distance formula.
  - Checks if an incoming report/article matches an existing incident of the same category within $2.5\text{ km}$ and within 24 hours.
  - If a match is found, attaches the report as an `incidentSource` and updates corroboration count rather than creating duplicate map markers.

---

### 4.5 Evidence Privacy & Metadata Stripping Architecture
* **Source File:** `src/services/evidenceService.ts`
* **Logic:**
  - `stripExifMetadata(file)`: Re-encodes images through HTML canvas to strip device GPS coordinates, serial numbers, and camera metadata prior to cloud upload.
  - Moderation states: `PENDING_SCAN`, `SAFE_AUTOMATED`, `REDACTED`, `NEEDS_MANUAL_REVIEW`, `REJECTED_SENSITIVE`.

---

### 4.6 Geocoding Service (OpenStreetMap Nominatim)
* **Source File:** `src/services/geocode.ts`
* Queries `https://nominatim.openstreetmap.org/search?format=json&q={location}, Bangalore`.

---

### 4.7 Fallback Locality Coordinate Presets
* **Source File:** `src/lib/locationCoordinates.ts`
* Presets for Koramangala, Indiranagar, MG Road, Electronic City, Whitefield, HSR, Yelahanka, Jayanagar, and KS Layout.

---

### 4.8 Firebase Authentication Service
* **Source Files:** `src/firebase/config.ts`, `src/firebase/auth.ts`
* Exports `signInWithGoogle()` and `logout()`.

---

### 4.9 Firebase Firestore Service & Real-Time Sync
* **Source File:** `src/firebase/firestore.ts`
* `createIncident()`: Computes severity and confidence scores and creates incident.
* `subscribeToIncidents()`: Real-time listener (`onSnapshot`).
* `verifyIncident(incidentId, userId)`: Prevents duplicate votes per user UID and updates confidence score.
* `getIncidentById(id)` & `getIncidentSources(id)`.

---

### 4.10 Firebase Storage Service
* **Source File:** `src/firebase/storage.ts`
* `validateEvidenceFile()`: Restricts to JPG, PNG, WEBP, MP4, WEBM $\le 10\text{MB}$.
* `uploadEvidenceFile()`: Uploads to Firebase Storage with progress tracking.

---

### 4.11 Least-Privilege Security Rules
* **Source Files:**
  - `firestore.rules`: Public read-only; authenticated creation with payload validation; update restricted to verification vote increments.
  - `storage.rules`: 10MB file limit; allowed image/video MIME types; authenticated upload.

---

## 5. Cross-Component Event Bus & Communication Flows

```text
User clicks [Map 📍] in IncidentCard.tsx
                  │
                  ▼
window.dispatchEvent(new CustomEvent("focusIncident", { detail: { latitude, longitude } }))
                  │
                  ├──────────────────────────────────────────────┐
                  ▼                                              ▼
window.addEventListener in FocusMap (IncidentMap.tsx)   document.getElementById("live-map")
                  │                                              │
                  ▼                                              ▼
   map.flyTo([lat, lng], 15, { duration: 1.8 })       scrollIntoView({ behavior: "smooth" })
```

---

## 6. CSS Style Quick-Finder by Visual Pattern

| Desired Visual Pattern | Tailwind Classes & CSS Styles | Source File Location |
| :--- | :--- | :--- |
| **Compact Dark Frosted Card** | `backdrop-blur-xl bg-black/50 border rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1` | `IncidentCard.tsx:112` |
| **Source Badge: Official (Green)** | `bg-emerald-500/15 text-emerald-300 border-emerald-500/30 px-2.5 py-0.5 rounded-full text-xs font-medium border` | `IncidentCard.tsx:64` |
| **Source Badge: News (Amber)** | `bg-amber-500/15 text-amber-300 border-amber-500/30 px-2.5 py-0.5 rounded-full text-xs font-medium border` | `IncidentCard.tsx:68` |
| **Source Badge: Community (Cyan)** | `bg-cyan-500/15 text-cyan-300 border-cyan-500/30 px-2.5 py-0.5 rounded-full text-xs font-medium border` | `IncidentCard.tsx:72` |
| **Compact 36px User Profile** | `flex items-center gap-2 backdrop-blur-xl bg-white/[0.05] border border-white/10 rounded-2xl px-2.5 py-1.5` | `UserProfile.tsx:50` |
| **Restored Red Ambient Glow** | `absolute top-[48%] right-[-10%] h-[42rem] w-[42rem] rounded-full bg-red-600/18 blur-[160px] animate-pulse` | `page.tsx:19` |
| **Multi-Source Map Pin** | `width: 34px; height: 34px; background: ${sourceColor}; border-radius: 50% 50% 50% 0; transform: rotate(-45deg);` | `IncidentMap.tsx:63` |
| **Threat Glow Ring on Pin** | `box-shadow: 0 0 0 3px ${threatRingColor}, 0 8px 20px rgba(0,0,0,0.6);` | `IncidentMap.tsx:74` |
| **Score Factor Progress Bar** | `w-full h-1.5 rounded-full bg-white/10 overflow-hidden` with `h-full bg-red-500` | `page.tsx` (detail):`180` |
| **Step Indicator Number Pill** | `w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300` | `StepIndicator.tsx:28` |
| **Primary Safety Action Button** | `bg-red-600 hover:bg-red-500 text-white font-semibold px-8 py-3.5 rounded-2xl transition active:scale-95 shadow-lg shadow-red-600/30` | `Hero.tsx:58` |
| **Secondary Radar Cyan Button** | `bg-[#112240] text-cyan-200 border border-cyan-500/30 hover:bg-[#17315c] rounded-xl px-3 py-1.5 text-xs transition` | `IncidentCard.tsx:186` |
| **Unique Reference ID Box** | `p-4 rounded-2xl bg-black/50 border border-white/10 max-w-sm mx-auto font-mono text-cyan-400` | `ReportWizard.tsx:162` |
