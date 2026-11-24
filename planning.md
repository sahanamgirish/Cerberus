# CERBERUS --- Master Product & Development Plan

**Status:** Active development\
**Purpose:** Master source of truth for Cerberus' product vision,
architecture, feature scope, trust model, data model, UX, development
roadmap, privacy/security approach, and future extensions.

> **Status labels:** `[CURRENT]` implemented/established, `[WIP]` in
> progress, `[PLANNED]` intended work, `[RESEARCH]` requires
> verification before implementation, `[DEFERRED]` intentionally
> postponed.

------------------------------------------------------------------------

# 1. Product Definition

## 1.1 What Cerberus is

Cerberus is a **location-aware public safety intelligence platform**
combining:

-   community incident reports;
-   publicly available local/regional news;
-   official/public-authority information where legitimately accessible;
-   geospatial visualization;
-   severity classification;
-   confidence and verification signals;
-   source transparency;
-   future AI-assisted classification, clustering, moderation and media
    redaction.

The product is **not merely a crime-reporting form**. The long-term
concept is an incident intelligence layer that answers:

> What happened? Where? When? How serious does it appear to be? Where
> did the information come from? Has it been corroborated? How fresh is
> it?

## 1.2 Core problem

Public-safety information is fragmented between news sites, public
announcements, community reports, social platforms and word-of-mouth.
These sources have different reliability, coverage and update speeds.

Cerberus addresses both:

1.  **Information fragmentation** --- bringing relevant information into
    one geographic interface.
2.  **Information trust** --- clearly distinguishing source type,
    verification state, severity and confidence.

A user report must never silently become equivalent to an official
record.

------------------------------------------------------------------------

# 2. Product Vision

> **Cerberus aims to provide a unified, location-aware view of public
> safety information by combining community reports with publicly
> available news and official information while clearly distinguishing
> source, verification, severity, confidence and geographic precision.**

The product should feel like a safety-monitoring system rather than a
static website.

------------------------------------------------------------------------

# 3. Product Principles

1.  **Source transparency:** every incident exposes its source category.
2.  **Verification transparency:** source and verification are separate
    concepts.
3.  **No false certainty:** automated classifications are estimates, not
    unquestionable facts.
4.  **Recency matters:** recent active events must not be visually
    buried by historical events.
5.  **Location matters:** approximate locations must not be presented as
    exact.
6.  **Safety over engagement:** avoid sensationalism, doxxing and
    unnecessary personal information.
7.  **No fabricated data:** demo data must be clearly synthetic; real
    incidents must have real provenance.
8.  **Graceful degradation:** one failed external service must not break
    the application.
9.  **Explainability:** important automated decisions should retain
    scores, reasons, timestamp and model/version.
10. **Privacy by design:** collect, store and expose only what is
    necessary.

------------------------------------------------------------------------

# 4. Target Users

## Primary

-   General public
-   Students and young adults
-   Commuters
-   Community reporters
-   People checking an unfamiliar locality

## Future

-   Campus security
-   Residential communities
-   NGOs
-   Institutional safety teams
-   Public authorities where genuine integrations/partnerships exist

Do not assume an official partnership exists until one actually exists.

------------------------------------------------------------------------

# 5. Current Application

## 5.1 Existing/established technology

-   Next.js
-   React
-   TypeScript
-   Tailwind CSS
-   Firebase Authentication
-   Firebase Firestore
-   Leaflet / react-leaflet
-   Firebase-backed incident subscriptions
-   custom React components
-   dedicated `/report` route

## 5.2 Current interface

### Navbar / identity --- `[CURRENT]`

Authentication is integrated and the logged-in user can be displayed.

### Hero --- `[CURRENT]`

Current positioning:

> Report. Track. Stay Safe.

### Live Incident Feed --- `[CURRENT]`

Displays incidents with threat-level filtering:

-   All
-   Critical
-   High
-   Medium
-   Low

### Live Incident Map --- `[CURRENT]`

Leaflet map with:

-   incident markers
-   popups
-   incident focus behavior
-   responsive sizing
-   scroll-wheel zoom disabled so page scrolling does not become
    accidental map zooming

### Custom markers --- `[WIP]`

Premium/custom marker visuals are being developed rather than using
generic map pins.

### Report route --- `[CURRENT]`

A dedicated `/report` page exists instead of relying only on a small
modal.

### Report wizard --- `[WIP]`

The reporting workflow is structured into progressive steps rather than
one oversized form.

Current conceptual flow:

1.  Incident
2.  Location
3.  Evidence/details
4.  Review

------------------------------------------------------------------------

# 6. The Major Product Expansion: External Safety Intelligence

A major requirement is that Cerberus should remain meaningful even when
the user community is small.

Without external information, a demo could look like a static map with
no incidents.

Therefore the platform should also ingest **publicly available,
legitimately accessible safety-related information** from sources such
as:

-   local/regional news;
-   permitted RSS feeds;
-   licensed news APIs;
-   publisher-provided APIs;
-   public official feeds/announcements where accessible and permitted;
-   other approved sources.

## Important

"Inshorts-like" should describe the **experience**, not imply that
Cerberus has an official Inshorts API.

Do **not** assume an API exists for any provider. Verify current API
availability, licensing, attribution requirements, quotas, terms and
technical restrictions before integrating a source.

------------------------------------------------------------------------

# 7. Three Primary Source Classes

Every incident should have a source category.

## 7.1 Community Report

Information submitted through Cerberus.

Example:

> Community Report --- Theft reported near Koramangala.

Initial state should normally be unverified.

## 7.2 Official/Public Source

Information from a legitimate public-authority source.

Example:

> Official Source --- public authority announces a road closure.

The source itself should be stored and attributable.

## 7.3 News Report

Information reported by an approved news publisher.

Example:

> News Report --- local publisher reports a fire in Peenya.

Display publisher and original article link.

------------------------------------------------------------------------

# 8. Multi-Source Incident Model

A real-world event may have multiple source records.

Example:

``` text
INCIDENT
 ├── Community Report
 ├── News Article A
 └── Official Announcement
```

Therefore separate:

-   **Incident entity** = the real-world event Cerberus is representing.
-   **Source record** = one piece of evidence/information about that
    event.

This is critical for corroboration, deduplication and source
transparency.

------------------------------------------------------------------------

# 9. Proposed Data Flow

``` text
Community report ───────┐
                        │
News source ────────────┤
                        ├──> Normalize
Official source ────────┘
                              ↓
                         Relevance filter
                              ↓
                         Extract event
                              ↓
                         Extract location
                              ↓
                         Classify severity
                              ↓
                         Estimate confidence
                              ↓
                         Deduplicate/cluster
                              ↓
                         Store incident
                              ↓
                    Map + Feed + News cards
```

------------------------------------------------------------------------

# 10. News Ingestion Pipeline

``` text
Approved source
    ↓
Fetcher
    ↓
Raw metadata
    ↓
Parser
    ↓
Safety relevance filter
    ↓
Incident extraction
    ↓
Location extraction
    ↓
Severity engine
    ↓
Confidence engine
    ↓
Deduplication / clustering
    ↓
Firestore
    ↓
Map + Feed + News UI
```

The fetcher must respect source terms, rate limits, licensing and
applicable restrictions.

Do not unnecessarily copy entire copyrighted articles.

------------------------------------------------------------------------

# 11. News Metadata

Store metadata such as:

``` text
sourceId
publisher
originalUrl
headline
summary
publishedAt
fetchedAt
author (if available)
imageUrl (if permitted)
sourceType
language
locationText
```

The public UI should provide attribution and a link to the original
source.

------------------------------------------------------------------------

# 12. Safety Relevance Classification

Not every local article is a safety incident.

Example:

> "Bengaluru FC wins match"

is local but not a public-safety incident.

Potential relevant categories:

-   crime
-   theft/robbery
-   assault/violence
-   accident
-   fire
-   disaster
-   public hazard
-   missing person
-   infrastructure hazard
-   transport disruption
-   weather emergency
-   emergency response
-   public health emergency
-   other safety event

The classifier should first answer:

> Is this relevant to Cerberus?

Only then should it become a candidate incident.

------------------------------------------------------------------------

# 13. Location Extraction

Extract, where supported:

-   country
-   state
-   city
-   district
-   locality
-   landmark
-   approximate coordinates

Possible precision:

``` text
EXACT
STREET
LOCALITY
CITY
DISTRICT
STATE
UNKNOWN
```

If an article only establishes "Bengaluru", do not invent an exact
street coordinate.

Geocoding failures should fall back to manual/less precise location
representation.

------------------------------------------------------------------------

# 14. Severity System

The visible levels remain:

``` text
CRITICAL
HIGH
MEDIUM
LOW
```

Severity must not be determined by one keyword.

Bad:

``` text
"attack" → CRITICAL
```

Better:

``` text
impact
+ immediacy
+ scale
+ vulnerability/context
+ emergency response
+ infrastructure disruption
+ recency
```

------------------------------------------------------------------------

# 15. Proposed Severity Formula

Use a normalized 0--100 score.

``` text
Severity Score =
    Impact
  + Immediacy
  + Scale
  + Vulnerability/Context
  + Emergency Response
  + Infrastructure Disruption
  + Recency Modifier
```

Initial engineering thresholds:

``` text
0–24    LOW
25–49   MEDIUM
50–74   HIGH
75–100  CRITICAL
```

These are **starting engineering thresholds**, not objective truths.
They must be tested against labeled examples and adjusted.

------------------------------------------------------------------------

# 16. Severity Dimensions

## Impact

Signals may include:

-   fatalities reported
-   serious injuries
-   immediate physical danger
-   active threat
-   substantial damage

## Immediacy

Questions:

-   Is it currently occurring?
-   Is an active threat described?
-   Is immediate action potentially required?

## Scale

Consider:

-   people affected
-   area affected
-   number of locations
-   public infrastructure involved

## Vulnerability/context

Consider:

-   schools
-   hospitals
-   public transport
-   crowded venues
-   residential areas
-   critical infrastructure

This is contextual, not an automatic severity upgrade.

## Emergency response

Signals:

-   emergency services deployed
-   evacuation
-   rescue operation
-   emergency warning
-   road closure

## Infrastructure disruption

Examples:

-   major road closure
-   bridge/rail/airport disruption
-   power/water emergency

------------------------------------------------------------------------

# 17. Confidence Must Be Separate From Severity

Example:

``` text
Severity: CRITICAL
Confidence: 54%
```

means the event appears potentially critical but evidence is incomplete.

Confidence can incorporate:

``` text
Source reliability
+ independent source count
+ source agreement
+ location confidence
+ time confidence
+ extraction confidence
- contradictions
```

Normalize to 0--100%.

------------------------------------------------------------------------

# 18. Source Reliability

Use source reliability as a configurable prior, not an absolute truth.

Conceptual order:

``` text
Official/public authority
Established news publisher
Verified institutional source
Community report
Unknown/unverified external source
```

This does **not** mean every official statement is automatically correct
or every user report is false.

It is simply one input to the trust model.

------------------------------------------------------------------------

# 19. Independent Sources

Do not count ten copies of one wire story as ten independent
confirmations.

Deduplication should identify:

-   same URL
-   same publisher
-   syndicated copy
-   near-identical text
-   same underlying agency story

Independent corroboration should mean genuinely separate information
where possible.

------------------------------------------------------------------------

# 20. Deduplication and Clustering

Two articles can describe the same event using different wording.

Candidate clustering features:

-   geographic proximity
-   event time
-   incident type
-   named entities
-   headline similarity
-   semantic similarity
-   source relationships
-   publication time

Clustering must be conservative.

False merging is potentially worse than showing two similar incidents.

------------------------------------------------------------------------

# 21. Map Design

Map information should distinguish:

-   severity
-   source
-   verification
-   active/resolved state

Do not rely only on color.

Use combinations of:

-   shape
-   icon
-   border
-   badge
-   label
-   color
-   animation where appropriate

Potential layers:

``` text
Community
News
Official
Multi-source
```

------------------------------------------------------------------------

# 22. Map Popup

Conceptual:

``` text
EVENT TITLE

Severity: HIGH

Source: NEWS REPORT

Verification: MULTI-SOURCE

Location: Whitefield, Bengaluru

Occurred: 18 min ago
Updated: 8 min ago

Sources: 3

[View incident]
[Read original]
```

Community reports should show their verification state.

------------------------------------------------------------------------

# 23. Feed Cards

Example:

``` text
CRITICAL

Fire reported near Peenya

NEWS REPORT

Peenya, Bengaluru
18 min ago

3 independent sources

[View incident]
```

Community:

``` text
HIGH

Theft reported near HSR Layout

COMMUNITY REPORT

Not independently verified
4 min ago

[View incident]
```

------------------------------------------------------------------------

# 24. User Reporting Workflow

## Step 1 --- Incident

Fields:

-   title
-   incident type
-   description

Possible types:

-   theft
-   robbery
-   assault
-   harassment
-   accident
-   fire
-   vandalism
-   suspicious activity
-   missing person
-   infrastructure hazard
-   other

## Step 2 --- Location

Fields/options:

-   current location
-   choose on map
-   manual location
-   landmark
-   approximate location

## Step 3 --- Details/Evidence

Potential:

-   incident date
-   incident time
-   injury status
-   additional details
-   photo/video evidence
-   supporting information

## Step 4 --- Review

Show all information before submission.

------------------------------------------------------------------------

# 25. Anonymous Reporting

Keep the two-checkbox concept:

-   someone was injured
-   submit anonymously

Be precise about what "anonymous" means.

Possible product model:

> Anonymous to the public, while Cerberus retains internal account
> information for abuse prevention where appropriate.

Do not promise absolute anonymity unless the architecture actually
provides it.

------------------------------------------------------------------------

# 26. Evidence Upload

Users should eventually be able to attach:

-   photos
-   short videos

The exact file size/count/duration limits should be chosen after
testing.

Potential validation:

-   MIME type
-   extension
-   size
-   duration
-   upload count

------------------------------------------------------------------------

# 27. Media Privacy Pipeline

Potential sensitive information:

-   faces
-   vehicle number plates
-   phone numbers
-   addresses
-   documents
-   screens
-   children
-   medical information
-   private conversations

Proposed architecture:

``` text
Upload
 ↓
File validation
 ↓
Metadata handling
 ↓
Sensitive-content detection
 ↓
Face/plate/text detection
 ↓
Redaction/blur
 ↓
Moderation
 ↓
Processed public-safe media
```

Automated redaction is **risk reduction, not a guarantee**.

For uncertain cases, reject, quarantine or send to moderation.

------------------------------------------------------------------------

# 28. Original vs Public Media

Separate:

``` text
Original upload
    ↓
Private/controlled storage
    ↓
Processed public-safe version
```

Do not automatically expose raw originals.

Consider removing EXIF metadata such as GPS/device information from
public media.

------------------------------------------------------------------------

# 29. Verification States

A useful lifecycle:

``` text
UNVERIFIED
UNDER_REVIEW
PARTIALLY_CORROBORATED
CORROBORATED
OFFICIALLY_CONFIRMED
DISPUTED
REJECTED
RESOLVED
```

Severity and verification are separate fields.

------------------------------------------------------------------------

# 30. Verification Signals

Possible signals:

-   independent user reports
-   matching news reports
-   official source
-   moderator review
-   evidence
-   temporal consistency
-   location consistency

Raw report count should not be treated as proof because repeated reports
can be copies of the same rumor.

------------------------------------------------------------------------

# 31. Incident Status

Separate from severity:

``` text
ACTIVE
DEVELOPING
RESOLVED
EXPIRED
DISPUTED
REMOVED
```

Severity:

``` text
LOW
MEDIUM
HIGH
CRITICAL
```

------------------------------------------------------------------------

# 32. Freshness

Potential states:

``` text
FRESH
RECENT
AGING
STALE
ARCHIVED
```

A historical incident should not visually compete with a current active
incident.

Store:

-   occurredAt
-   reportedAt
-   publishedAt
-   fetchedAt
-   updatedAt

------------------------------------------------------------------------

# 33. Incident Data Model

Conceptual Firestore model:

``` text
users/{userId}

incidents/{incidentId}

incidentSources/{sourceId}

reports/{reportId}

media/{mediaId}

newsArticles/{articleId}

moderationQueue/{itemId}
```

An implementation can consolidate collections if appropriate; this is
the conceptual separation.

------------------------------------------------------------------------

# 34. Incident Fields

``` text
id
title
incidentType
description

location:
  latitude
  longitude
  city
  state
  country
  locality
  landmark
  precision

severity
severityScore
severityConfidence

sourceType
verificationStatus
verificationConfidence

occurredAt
reportedAt
updatedAt
status

createdBy
anonymousPublic

sourceCount
```

------------------------------------------------------------------------

# 35. Source Record Fields

``` text
id
incidentId
sourceType
publisher
sourceName
originalUrl
publishedAt
fetchedAt
title
summary
sourceReliability
sourceConfidence
contentHash
clusterId
```

------------------------------------------------------------------------

# 36. Media Fields

``` text
id
incidentId
uploaderId
originalStoragePath
processedStoragePath
mediaType
fileSize
processingStatus
redactionStatus
createdAt
```

------------------------------------------------------------------------

# 37. Incident Lifecycle

External data:

``` text
INGESTED
 ↓
NORMALIZED
 ↓
RELEVANCE CHECK
 ↓
GEOLOCATED
 ↓
CLASSIFIED
 ↓
DEDUPLICATED
 ↓
PUBLISHED
 ↓
CORROBORATED
 ↓
RESOLVED/EXPIRED
```

Community report:

``` text
SUBMITTED
 ↓
VALIDATED
 ↓
MEDIA PROCESSED
 ↓
PUBLISHED
 ↓
CORROBORATED/DISPUTED/REJECTED
 ↓
RESOLVED
```

------------------------------------------------------------------------

# 38. Homepage Information Architecture

Target mature homepage:

``` text
Navbar
 ↓
Hero
 ↓
Live Safety Overview / Stats Bar
 ↓
Live Incident Map
 ↓
Filters
 ↓
Incident Feed
 ↓
Local Safety News
 ↓
Report Incident CTA
 ↓
Safety/disclaimer information
 ↓
Footer
```

Do not fabricate statistics.

------------------------------------------------------------------------

# 39. Stats Bar

Potential real metrics:

-   active incidents
-   critical incidents
-   community reports
-   news incidents
-   multi-source incidents

Only display numbers backed by actual data.

------------------------------------------------------------------------

# 40. Search

Future search should support:

-   city
-   locality
-   landmark
-   incident
-   source

Results should distinguish:

-   current
-   historical
-   community
-   news
-   official

------------------------------------------------------------------------

# 41. Incident Detail Page

Future:

``` text
Title
Severity
Source
Verification
Map
What happened?
Timeline
Sources
Evidence
Last updated
Related incidents
```

------------------------------------------------------------------------

# 42. Incident Timeline

For evolving events:

``` text
10:04 — Community report submitted
10:11 — News source detected
10:17 — Second source detected
10:21 — Official source detected
10:25 — Severity recalculated
```

This is a strong demonstration of the intelligence concept.

------------------------------------------------------------------------

# 43. AI Role

AI can assist with:

-   safety relevance classification
-   incident extraction
-   location extraction
-   summarization
-   duplicate detection
-   semantic clustering
-   severity scoring
-   confidence estimation
-   moderation assistance
-   media redaction assistance

AI should not be treated as an unquestionable authority.

------------------------------------------------------------------------

# 44. Hybrid Intelligence Architecture

Use deterministic code for deterministic tasks:

-   schema validation
-   file validation
-   URL validation
-   timestamps
-   basic rules

Use ML/LLM systems for semantic tasks:

``` text
Rules
 +
semantic extraction
 +
source metadata
 +
cross-source corroboration
 ↓
classification engine
 ↓
score + confidence + reasons
```

------------------------------------------------------------------------

# 45. Explainable Classification

Internally retain:

``` text
severityScore
severity
confidence
reasons
timestamp
modelVersion
```

Example:

``` text
Severity: 78
Confidence: 82%

Signals:
+ active emergency response
+ reported injuries
+ infrastructure disruption
+ multiple independent sources
```

Public UI can show a simplified explanation.

------------------------------------------------------------------------

# 46. AI Safety Rules

AI must never invent:

-   casualties
-   locations
-   dates
-   victims
-   official statements
-   sources

If information is unavailable:

``` text
Unknown
```

Use provenance and confidence.

------------------------------------------------------------------------

# 47. News Summary Policy

Prefer:

-   short summary
-   headline
-   publisher
-   timestamp
-   original link

rather than reproducing entire articles.

Source integration must comply with publisher terms and applicable
licensing.

------------------------------------------------------------------------

# 48. India-First Scope

Initial target:

> India

Initial development/demo focus:

> Bengaluru / Karnataka

This keeps:

-   source selection manageable
-   geocoding manageable
-   testing manageable
-   demonstration coherent

Potential expansion:

``` text
Bengaluru
 ↓
Karnataka
 ↓
Major Indian cities
 ↓
India
 ↓
Other countries
```

------------------------------------------------------------------------

# 49. Mobile-First Design

Must work on:

-   mobile
-   tablet
-   desktop

Important areas:

-   navbar
-   profile menu
-   map
-   filters
-   incident cards
-   report wizard
-   uploads
-   popups
-   detail pages

The map must not trap page scrolling.

------------------------------------------------------------------------

# 50. Visual Direction

Desired feel:

-   premium
-   modern
-   dark
-   technical
-   safety-oriented
-   trustworthy

Avoid:

-   generic dashboard appearance
-   excessive decoration
-   generic default map pins
-   template-like AI styling

Use the existing dark/red visual language while adding
source/verification semantics.

------------------------------------------------------------------------

# 51. Accessibility

Eventually support:

-   keyboard navigation
-   visible focus
-   semantic controls
-   accessible labels
-   form errors
-   adequate contrast
-   non-color severity cues
-   screen-reader-friendly status information

------------------------------------------------------------------------

# 52. Security

Firestore and Storage must not remain publicly writable.

Conceptual access:

``` text
Public:
  read published incidents

Authenticated users:
  create reports
  read published data

Owners:
  access/manage appropriate own data

Moderators:
  moderation actions

Admins:
  system administration
```

Exact production rules must be tested.

The project has already encountered the expired/public Firestore rule
issue; production rules must not use that development configuration.

------------------------------------------------------------------------

# 53. Authentication

Current:

-   Firebase Authentication
-   Google sign-in

Future options only if required:

-   email/password
-   phone verification
-   institutional accounts

Do not add unnecessary auth complexity before the core workflow works.

------------------------------------------------------------------------

# 54. Privacy

Potential sensitive information:

-   identity
-   exact location
-   photos/videos
-   faces
-   number plates
-   phone numbers
-   victim details
-   incident descriptions

Principles:

-   data minimization
-   least privilege
-   controlled storage
-   public-safe media
-   appropriate retention
-   location precision control

------------------------------------------------------------------------

# 55. Sensitive Location Handling

Some events may need location fuzzing.

Concept:

``` text
Exact internal coordinate
        ↓
Approximate public coordinate
```

Particularly relevant for:

-   victims
-   private residences
-   vulnerable individuals

------------------------------------------------------------------------

# 56. Legal/Ethical Research Before Public Launch

Verify:

-   privacy/data-protection obligations
-   news/API licensing
-   publisher terms
-   scraping restrictions
-   copyright
-   user-generated content moderation
-   defamation risks
-   media processing
-   data retention
-   emergency-service claims

Cerberus should not claim to be an official emergency service unless
that relationship genuinely exists.

------------------------------------------------------------------------

# 57. Emergency Messaging

The product should clearly communicate that Cerberus is an
information/reporting platform and does not replace emergency services.

Any Indian emergency-service information shown in the UI should be
verified before production.

------------------------------------------------------------------------

# 58. External Data Reliability

When external ingestion fails:

``` text
News unavailable
Last synchronized: X minutes ago
```

Do not break the application.

When geocoding fails:

-   preserve manual input;
-   retain text location;
-   use lower location precision.

When AI fails:

-   use deterministic fallback where possible;
-   otherwise queue the item.

------------------------------------------------------------------------

# 59. Caching and Cost Control

Potential expensive areas:

-   Firestore reads/writes
-   Firebase Storage
-   geocoding
-   map services
-   news APIs
-   AI/LLM calls
-   image/video processing

Use:

-   caching
-   deduplication
-   rule-based prefilters
-   model escalation only for ambiguous cases
-   semantic caching where useful
-   batch processing

Do not repeatedly process the same article.

------------------------------------------------------------------------

# 60. Moderation Dashboard --- Future

Potential queues:

``` text
Pending reports
Flagged media
Unverified reports
High-risk reports
Conflicting reports
Low-confidence AI classifications
```

Actions:

-   approve
-   reject
-   mark disputed
-   resolve
-   remove unsafe media
-   correct classification
-   review source

Maintain an audit trail.

------------------------------------------------------------------------

# 61. Demo Strategy

A strong demo should show the complete loop.

## Scenario A --- User report

Sign in → report → review → submit → Firestore → live map/feed.

## Scenario B --- External news

Ingestion → relevance classification → location extraction → severity →
source card/map marker.

## Scenario C --- Corroboration

Second independent source → same event clustered →
verification/confidence updated.

## Scenario D --- Filters

All / severity / source filters update map and feed.

## Scenario E --- Incident detail

Open an incident and see:

-   what happened
-   source
-   severity
-   confidence
-   verification
-   timeline
-   original sources

------------------------------------------------------------------------

# 62. Demo Data Rules

Never fabricate a real-world incident and present it as real.

Acceptable:

-   real permitted public source with attribution;
-   clearly labelled synthetic demo data;
-   controlled test fixtures.

------------------------------------------------------------------------

# 63. MVP Definition

MVP is complete when a user can:

1.  Sign in.
2.  Open `/report`.
3.  Complete structured incident fields.
4.  Provide location.
5.  Optionally attach evidence.
6.  Review the report.
7.  Submit it.
8.  Store it securely.
9.  See it in the feed.
10. See it on the map.
11. See source and verification state.
12. Filter incidents.

For the final demo, the MVP should also have a working prototype of
external-news ingestion if that feature remains in scope.

------------------------------------------------------------------------

# 64. Development Phases

## Phase 1 --- Reporting

-   [ ] Finish Incident step
-   [ ] Finish Location step
-   [ ] Finish Details/Evidence step
-   [ ] Finish Review step
-   [ ] Validation
-   [ ] Submit handler
-   [ ] Firestore write
-   [ ] Success/error states
-   [ ] Redirect after submission

## Phase 2 --- Evidence

-   [ ] Firebase Storage
-   [ ] image upload
-   [ ] video upload
-   [ ] file validation
-   [ ] size/count limits
-   [ ] progress
-   [ ] Storage security rules
-   [ ] metadata strategy
-   [ ] processed/public-safe media architecture

## Phase 3 --- Live System

-   [ ] report → Firestore
-   [ ] Firestore → feed
-   [ ] Firestore → map
-   [ ] source badge
-   [ ] verification badge
-   [ ] timestamps
-   [ ] incident detail

## Phase 4 --- UI/UX

-   [ ] navbar/profile sizing
-   [ ] fallback avatar
-   [ ] mobile navigation
-   [ ] premium custom markers
-   [ ] stats bar
-   [ ] responsive cards
-   [ ] responsive map
-   [ ] loading states
-   [ ] empty states
-   [ ] error states
-   [ ] accessibility

## Phase 5 --- News Intelligence

-   [ ] choose permitted source strategy
-   [ ] ingestion worker
-   [ ] metadata storage
-   [ ] safety relevance classifier
-   [ ] location extraction
-   [ ] severity engine
-   [ ] confidence engine
-   [ ] deduplication
-   [ ] clustering
-   [ ] attribution
-   [ ] news cards
-   [ ] news map markers

## Phase 6 --- Trust/Moderation

-   [ ] verification states
-   [ ] moderation queue
-   [ ] report flagging
-   [ ] corroboration
-   [ ] media moderation
-   [ ] audit trail

## Phase 7 --- Production

-   [ ] Firestore security audit
-   [ ] Storage security audit
-   [ ] secret/API audit
-   [ ] rate limiting
-   [ ] privacy review
-   [ ] source/copyright review
-   [ ] accessibility review
-   [ ] mobile QA
-   [ ] monitoring
-   [ ] deployment

------------------------------------------------------------------------

# 65. Testing Strategy

## Unit tests

-   severity calculations
-   confidence calculations
-   validation
-   date handling
-   location parsing
-   source classification
-   deduplication

## Integration tests

-   authentication
-   report submission
-   Firestore write
-   Storage upload
-   news ingestion
-   map update
-   feed update

## UI tests

-   mobile
-   tablet
-   desktop
-   report wizard
-   filters
-   map
-   popups
-   detail page

## Security tests

-   unauthorized Firestore write
-   unauthorized reads
-   malicious uploads
-   oversized files
-   unsupported formats
-   spam
-   abuse/rate limiting
-   permission boundaries

------------------------------------------------------------------------

# 66. Observability

Production monitoring should track:

-   ingestion failures
-   classification failures
-   upload failures
-   Firestore errors
-   API latency
-   duplicate rate
-   moderation backlog
-   source freshness
-   processing queue failures

Do not log unnecessary personal information.

------------------------------------------------------------------------

# 67. Future Features

Potential later additions:

-   notifications
-   nearby critical-event alerts
-   user-selected home/college/work areas
-   route incident awareness
-   historical trends
-   heatmaps
-   multilingual support
-   institutional dashboards
-   source coverage dashboard
-   data-quality dashboard
-   internal user reputation signals
-   advanced analytics

These are future ideas, not MVP requirements.

------------------------------------------------------------------------

# 68. Route Awareness --- Future

Possible feature:

> Show incidents along/near a selected route.

The UI should report information rather than claim that a route is
objectively "safe" or "unsafe".

------------------------------------------------------------------------

# 69. Historical Trends --- Future

Potential analytics:

-   incidents by time
-   incident types
-   source distribution
-   recurring locations
-   resolution time

Interpret carefully because reporting density can reflect population and
user activity rather than actual underlying incident rates.

------------------------------------------------------------------------

# 70. Heatmaps --- Future

A heatmap can show incident density, but must account for:

-   reporting bias
-   population density
-   source coverage
-   duplicates
-   data availability

A dense map does not automatically mean an area is objectively more
dangerous.

------------------------------------------------------------------------

# 71. Engineering Traceability

For important automated decisions store:

``` text
decision
score
confidence
reasons
timestamp
model/version
```

Model/version examples:

``` text
severityModelVersion
sourceClassifierVersion
locationExtractorVersion
deduplicationVersion
```

This is essential for debugging and reproducibility.

------------------------------------------------------------------------

# 72. Final Architecture

``` text
                       CERBERUS
                          │
        ┌─────────────────┴─────────────────┐
        │                                   │
   COMMUNITY                            EXTERNAL
    REPORTS                              SOURCES
        │                                   │
      Users                       ┌─────────┴─────────┐
                                  │                   │
                                NEWS              OFFICIAL
                                  │                   │
        └─────────────────────────┴───────────────────┘
                          │
                  NORMALIZATION
                          │
               SAFETY RELEVANCE
                          │
                 LOCATION EXTRACTION
                          │
                 SEVERITY ENGINE
                          │
                CONFIDENCE ENGINE
                          │
             DEDUPLICATION/CLUSTERING
                          │
                  INCIDENT STORE
                          │
       ┌──────────────────┼──────────────────┐
       │                  │                  │
      MAP                FEED             NEWS
       │                  │                CARDS
       └──────────────────┼──────────────────┘
                          │
                 INCIDENT DETAIL
                          │
                 CORROBORATION/
                   UPDATES
```

------------------------------------------------------------------------

# 73. The Core Product Differentiator

Do not describe Cerberus merely as:

> "A website where users report crimes."

A more accurate long-term description is:

> **Cerberus is a location-aware public safety intelligence platform
> that combines community reports with publicly available news and
> official information while preserving source transparency,
> verification state, severity, confidence and geographic context.**

The report form is one input.

The map is the primary spatial interface.

The incident engine is the intelligence layer.

The source/verification model is the trust layer.

------------------------------------------------------------------------

# 74. The Most Important UX Rule

A user should always be able to answer:

> **Why am I seeing this incident?**

Example:

``` text
WHY THIS IS SHOWN

Source:
Local News Report

Severity:
HIGH

Confidence:
81%

Corroboration:
2 independent sources

Location:
Whitefield, Bengaluru

Last updated:
8 minutes ago
```

For a community report:

``` text
WHY THIS IS SHOWN

Source:
Community Report

Verification:
Not independently verified

Reported:
4 minutes ago
```

This transparency is central to Cerberus.

------------------------------------------------------------------------

# 75. Complete Event Lifecycle

The long-term system should support:

``` text
A real-world event occurs
        ↓
Community member reports it
        OR
Public/news source reports it
        ↓
Cerberus ingests the information
        ↓
Safety relevance determined
        ↓
Location/time/type extracted
        ↓
Severity estimated
        ↓
Confidence estimated
        ↓
Duplicate/correlated events identified
        ↓
Incident published
        ↓
Map/feed/cards update
        ↓
Additional sources appear
        ↓
Confidence/verification can change
        ↓
Severity can be recalculated
        ↓
Incident resolves/expires
```

------------------------------------------------------------------------

# 76. Non-Negotiable Rules

1.  Never invent real-world incidents.
2.  Never present an unverified community report as an official fact.
3.  Never fabricate source attribution.
4.  Never assume a provider has an API without verifying it.
5.  Never copy entire copyrighted articles without appropriate rights.
6.  Never expose sensitive user information unnecessarily.
7.  Never treat automated severity as absolute truth.
8.  Never use color alone for severity.
9.  Never claim "LIVE" when the underlying data is stale.
10. Never claim exact location when only approximate location is known.
11. Never rely on AI output without provenance/confidence.
12. Never leave production Firestore/Storage publicly writable.
13. Never imply automated privacy redaction is guaranteed.
14. Never use fake demo incidents without clearly identifying them.
15. Preserve enough provenance to explain important automated decisions.

------------------------------------------------------------------------

# 77. Definition of Done

A feature is not complete merely because the UI renders.

A feature is considered done when:

-   UI works;
-   data flow works;
-   errors are handled;
-   mobile layout works;
-   security is considered;
-   source/status is correct;
-   relevant edge cases are tested;
-   a meaningful Git commit exists;
-   the development log is updated.

------------------------------------------------------------------------

# 78. Development Documentation

Recommended repository documentation:

``` text
README.md
planning.md
CHANGELOG.md
development-log/
```

`planning.md` = long-term blueprint.

Daily logs = what actually happened.

Do not dump all previous work into a fake daily history. Preserve the
actual development journey going forward.

Suggested daily entry:

``` text
# YYYY-MM-DD

## Planned
- ...

## Completed
- ...

## Not Completed
- ...

## Problems
- ...

## Decisions
- ...

## Git
- commit: ...

## Next Session
- ...
```

------------------------------------------------------------------------

# 79. Current Priority

Do not build every item in this document simultaneously.

The immediate order is:

``` text
Finish report wizard
        ↓
Validation
        ↓
Firestore submission
        ↓
Feed/map real-time update
        ↓
Evidence upload
        ↓
Responsive/mobile polish
        ↓
Source + verification model
        ↓
External-news prototype
        ↓
Severity + confidence engine
        ↓
Deduplication/corroboration
        ↓
Moderation + privacy hardening
        ↓
Production readiness
```

This prevents Cerberus from becoming a polished frontend with
disconnected backend features.

------------------------------------------------------------------------

# 80. Final Success Criteria

Cerberus is technically successful when:

-   reporting works end-to-end;
-   incidents update live;
-   external data can be ingested safely;
-   source types are clearly distinguished;
-   severity is explainable;
-   confidence is separate from severity;
-   duplicate events can be clustered;
-   media is handled safely;
-   Firestore/Storage permissions are secure;
-   mobile and desktop layouts work;
-   the map remains usable as data grows;
-   external-service failures do not destroy the experience.

Cerberus is product-wise successful when a new user can immediately
understand:

> **What is happening around me, where is it happening, how serious does
> it appear to be, and where did this information come from?**

------------------------------------------------------------------------

# 81. Document Maintenance

Update this master plan when:

-   major architecture changes;
-   features are added/removed;
-   data model changes;
-   product scope changes;
-   severity model changes;
-   source strategy changes;
-   security/privacy decisions change.

Use daily logs to preserve the real development history.

**End of master plan.**
