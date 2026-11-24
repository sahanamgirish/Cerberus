# CERBERUS — Master Strategic Product Blueprint & Implementation Truth

**Current Status:** Active & Audited Production Readiness  
**Target Focus:** India-First (Bengaluru / Karnataka Metro Area)  
**Vision:** A location-aware, multi-source public safety intelligence platform transforming fragmented community submissions, regional news alerts, and official bulletins into actionable, transparent, explainable safety insights.  
**Tech Stack:** Next.js 16 (App Router) • React 19 • TypeScript • Tailwind CSS v4 • Firebase 12 (Auth, Firestore, Storage) • Leaflet & React-Leaflet • Stadia Maps Dark Theme • OpenStreetMap Nominatim  

---

## 🧭 DOMAIN 1: PRODUCT VISION & TRUST MODEL

### 1.1 Core Identity
Cerberus is an **incident intelligence platform**, answering six core questions:
1. *What happened?* (Structured categorization & verified narrative)
2. *Where?* (Locality/landmark coordinates with privacy precision control)
3. *When?* (Freshness decay & occurrence timestamps)
4. *How serious is it?* (Explainable 4-factor Severity Engine, independent of vote counts)
5. *Who reported it?* (Source attribution: Community, News, Official)
6. *Is it verified?* (Explainable 4-factor Confidence Engine & duplicate-proof corroboration)

### 1.2 Trust Model (Non-Negotiable Principles)
* **Source Transparency `[DONE]`:** Every incident explicitly displays its origin (`Community`, `News`, or `Official`).
* **Verification $\neq$ Severity `[DONE]`:** A Critical incident can be Unverified; a Low incident can be Verified.
* **Separation of Concerns `[DONE]`:** Community confirmations increase confidence and corroboration, but never directly inflate severity scores.
* **Duplicate-Proof Corroboration `[DONE]`:** Verification votes require user authentication and are tracked by user UID (`verifiedByUserIds`) to prevent vote manipulation.
* **Location Privacy `[DONE]`:** High-precision GPS is generalized to locality centroids for residential and privacy-sensitive reports.
* **Safety over Engagement `[DONE]`:** No sensationalism; native anonymous reporting protects submitter identity.

---

## 🧠 DOMAIN 2: INTELLIGENCE, SEVERITY & CONFIDENCE ENGINES

### 2.1 Explainable Severity Classification Engine (`src/lib/severityEngine.ts`) `[DONE]`
Calculates a 0–100 severity score based on 4 independent, explainable factors:
1. **Inherent Incident Type (Max 40):** Baseline threat derived from severity categories (e.g., Murder: 40, Armed Robbery: 38, Fire: 35, Assault: 30, Theft: 18, Accident: 16, Suspicious Activity: 10).
2. **Reported Harm / Casualties (Max 25):** Evaluates recorded injuries, hospitalizations, or casualties without fabrication.
3. **Immediacy of Threat (Max 20):** Active ongoing events (+20), <1 hour (+18), 1–6 hours (+14), same day (+8), past (+3).
4. **Public Exposure (Max 15):** High-density public corridors / transit hubs (+14), thoroughfares (+8), localized (+5).
* **Tier Thresholds:** Critical (80–100), High (60–79), Medium (35–59), Low (0–34).

### 2.2 Explainable Confidence & Verification Engine (`src/lib/confidenceEngine.ts`) `[DONE]`
Calculates a 0–100 confidence score based on 4 independent factors:
1. **Source Reliability (Max 40):** Official agency (+40), Identifiable news publisher (+32), Authenticated community user (+20).
2. **Independent Corroboration (Max 25):** Cross-validation across multiple distinct publishers or $\ge 5$ community confirmations (+20 to +25).
3. **Location Accuracy (Max 20):** Exact GPS coordinate (+20), Locality centroid (+14), City-wide (+8).
4. **Information Freshness (Max 15):** <2 hours old (+15), 2–12 hours (+11), 12–24 hours (+7).
* **Status Mapping:** `Officially-Confirmed`, `Corroborated`, `News-Reported`, `Community-Reported`, `Unverified`, `Disputed`, `Moderation-Reviewed`.

### 2.3 Spatial-Temporal Clustering & Deduplication (`src/lib/clustering.ts`) `[DONE]`
* Uses Haversine distance calculations ($\le 2.5$ km) and category matching within a 24-hour time window.
* When a matching event is identified, incoming reports/news articles are attached as supporting `incidentSources` to the existing incident entity rather than creating duplicate map markers.

---

## 💾 DOMAIN 3: DATA ARCHITECTURE & LIFECYCLE

### 3.1 Active Firestore Schema (`incidents/` collection) `[DONE]`
```typescript
interface Incident {
  id: string;
  title: string;
  description?: string;
  location: string;
  locality?: string;
  landmark?: string;
  incidentType: string;
  threatLevel: "Critical" | "High" | "Medium" | "Low";
  severityScore?: SeverityFactorScore;
  verificationStatus: VerificationStatus;
  confidenceScore?: ConfidenceFactorScore;
  primarySourceType: "community" | "news" | "official";
  reportsCount: number;
  sourcesCount?: number;
  verifiedByUserIds?: string[];
  createdAt?: Timestamp | Date | string | null;
  updatedAt?: Timestamp | Date | string | null;
  incidentDate?: string;
  latitude?: number | null;
  longitude?: number | null;
  locationPrecision?: "EXACT" | "LOCALITY" | "CITY" | "UNKNOWN";
  injured?: boolean;
  anonymous?: boolean;
  mediaUrls?: string[];
  isClustered?: boolean;
}
```

### 3.2 Security Rules (`firestore.rules` & `storage.rules`) `[DONE]`
* **Firestore:** Public read-only; authenticated creation with strict payload validation; updates restricted to verification increments without title/coordinate tampering.
* **Storage:** 10MB file limit; allowed image/video MIME types only; authenticated upload; public read for verified assets.

---

## 🎨 DOMAIN 4: USER EXPERIENCE & INTERFACE ARCHITECTURE

| Surface | File Location | Status | Implementation Details |
| :--- | :--- | :--- | :--- |
| **Navbar** | `src/components/Navbar.tsx` | `[DONE]` | Integrated brand mark, desktop navigation, and compact user profile. |
| **User Profile** | `src/components/UserProfile.tsx` | `[DONE]` | 36px compact avatar, Google image 404 fallback, truncated username, online badge, compact logout. |
| **Hero Section** | `src/components/Hero.tsx` | `[DONE]` | Authenticated routing flow (unauthenticated $\rightarrow$ Google OAuth $\rightarrow$ redirect to `/report`; authenticated $\rightarrow$ direct to `/report`). |
| **Atmospheric Lighting** | `src/app/page.tsx` | `[DONE]` | Restored deep crimson safety ambient glow in bottom-right with soft pulse, alongside cyan and blue ambient orbs. |
| **Stats Bar** | `src/components/StatsBar.tsx` | `[DONE]` | 4 live metric tiles with custom colored atmospheric halos. |
| **Live Map** | `src/components/IncidentMap.tsx`<br>`src/components/MapSection.tsx` | `[DONE]` | Stadia Dark tiles, visual differentiation by source (Cyan/Amber/Green), threat glow rings, source legend, interactive popups, and `focusIncident` camera flyTo. |
| **Incident Feed** | `src/components/IncidentFeed.tsx` | `[DONE]` | 8 filter tabs (`All`, `Critical`, `High`, `Medium`, `Low`, `Community`, `News`, `Official`), live text search, and recency/severity/corroboration sorting. |
| **Incident Card** | `src/components/IncidentCard.tsx` | `[DONE]` | Compact padding (`p-5 sm:p-6`), refined typography (`text-xl font-bold`), source badges, threat tags, duplicate-proof confirmation button, and detail page links. |
| **Reporting Wizard** | `src/components/report/ReportWizard.tsx`<br>`src/app/report/page.tsx` | `[DONE]` | Protected 4-step wizard: Step 1 (Incident Info), Step 2 (Location + Geocoding), Step 3 (Evidence + 2 Checkboxes), Step 4 (Review + Unique Reference ID). |
| **Incident Detail Route** | `src/app/incident/[id]/page.tsx` | `[DONE]` | Full provenance overview, interactive mini-map, explainable severity score bars, explainable confidence score bars, and supporting sources list. |
| **Footer** | `src/components/Footer.tsx` | `[DONE]` | Responsive footer with copyright and policy links. |

---

## 📰 DOMAIN 5: EXTERNAL NEWS INTELLIGENCE

### 5.1 Ingestion Pipeline (`src/services/newsIngestion.ts`) `[DONE]`
* **API Providers Supported:** NewsData.io (`NEWSDATA_API_KEY`) and GNews (`GNEWS_API_KEY`).
* **Development Adapter:** Clearly identified fallback adapter for Bengaluru testing when API credentials are not supplied in `.env`.
* **Copyright Safeguards:** Only extracts permitted publisher names, headlines, brief summaries, and original article URLs. Never scrapes full article text or images.
* **Safety Relevance Classification:** Keyword and exclusion filter ensuring non-safety news (sports, entertainment) is rejected.
* **Location Extraction:** Resolves Bengaluru localities and assigns coordinates without inventing street addresses.
* **Scheduled API Endpoint:** `/api/news/ingest` for cron-based background execution.

---

## 🛡️ DOMAIN 6: PRIVACY & MODERATION

### 6.1 Evidence Privacy Pipeline (`src/services/evidenceService.ts`) `[DONE]`
* **EXIF Metadata Stripping:** Client-side HTML canvas re-encoding strips camera metadata, serial numbers, and device GPS prior to cloud storage persistence.
* **Moderation Pipeline:** Moderation states (`PENDING_SCAN`, `SAFE_AUTOMATED`, `REDACTED`, `NEEDS_MANUAL_REVIEW`, `REJECTED_SENSITIVE`) ensure unvetted evidence is never exposed publicly.

---

## 🚀 ROADMAP & COMPLETION AUDIT

- [x] **Navbar Profile Sizing & Image Fallback** `[DONE]`
- [x] **Red Ambient Glow Restoration** `[DONE]`
- [x] **Protected `/report` Routing & Auth Flow** `[DONE]`
- [x] **Complete 4-Step Reporting Wizard** `[DONE]`
- [x] **Compact Incident Card Dimensions & Badging** `[DONE]`
- [x] **Unified Multi-Source Incident Schema** `[DONE]`
- [x] **4-Factor Severity Classification Engine** `[DONE]`
- [x] **4-Factor Confidence & Verification Engine** `[DONE]`
- [x] **External News Ingestion Pipeline & `/api/news/ingest`** `[DONE]`
- [x] **Spatial-Temporal Clustering & Deduplication Engine** `[DONE]`
- [x] **Unified Incident Feed (8 Filters, Search & Sorting)** `[DONE]`
- [x] **Unified Live Incident Map with Source-Color Coding** `[DONE]`
- [x] **Dedicated Incident Detail Page (`/incident/[id]`)** `[DONE]`
- [x] **Evidence Privacy & Metadata Stripping Architecture** `[DONE]`
- [x] **Production Firestore & Storage Security Rules** `[DONE]`
- [x] **Production Build & TypeScript Verification (0 Errors)** `[DONE]`
