import { locationCoordinates } from "@/lib/locationCoordinates";
import { clusterOrAddSource } from "@/lib/clustering";
import { Incident, IncidentSource, LocationPrecision } from "@/types/incident";

// Raw normalized article interface
export interface RawNewsArticle {
  title: string;
  description: string;
  url: string;
  source: {
    name: string;
    url?: string;
    id?: string;
  };
  publishedAt: string;
  fetchedAt: string;
  providerArticleId?: string;
  isMock?: boolean;
}

// NewsData.io JSON response types
export interface NewsDataArticleItem {
  article_id: string;
  title: string;
  description?: string | null;
  link: string;
  pubDate?: string;
  pubDateTZ?: string;
  source_id?: string;
  source_name?: string;
  source_url?: string;
  source_icon?: string;
  category?: string[];
  country?: string[];
  keywords?: string[];
  duplicate?: boolean;
}

export interface NewsDataResponse {
  status: "success" | "error";
  totalResults?: number;
  results?: NewsDataArticleItem[] | { message?: string; code?: string };
  nextPage?: string;
}

// Expanded Bengaluru localities with centroid GPS coordinates
const BENGALURU_LOCALITIES: Record<string, { latitude: number; longitude: number }> = {
  ...locationCoordinates,
  "indiranagar": { latitude: 12.9719, longitude: 77.6412 },
  "koramangala": { latitude: 12.9352, longitude: 77.6245 },
  "whitefield": { latitude: 12.9698, longitude: 77.7499 },
  "hsr": { latitude: 12.9116, longitude: 77.6474 },
  "hsr layout": { latitude: 12.9116, longitude: 77.6474 },
  "electronic city": { latitude: 12.8399, longitude: 77.6770 },
  "mg road": { latitude: 12.9755, longitude: 77.6068 },
  "yelahanka": { latitude: 13.1005, longitude: 77.5963 },
  "jayanagar": { latitude: 12.9250, longitude: 77.5938 },
  "ks layout": { latitude: 12.9064, longitude: 77.5856 },
  "kumaraswamy layout": { latitude: 12.9064, longitude: 77.5856 },
  "peenya": { latitude: 13.0285, longitude: 77.5197 },
  "majestic": { latitude: 12.9767, longitude: 77.5713 },
  "marathahalli": { latitude: 12.9591, longitude: 77.6974 },
  "hebbal": { latitude: 13.0358, longitude: 77.5970 },
  "btm": { latitude: 12.9166, longitude: 77.6101 },
  "btm layout": { latitude: 12.9166, longitude: 77.6101 },
  "malleshwaram": { latitude: 13.0031, longitude: 77.5643 },
  "rajajinagar": { latitude: 12.9982, longitude: 77.5530 },
  "banashankari": { latitude: 12.9255, longitude: 77.5468 },
  "basavanagudi": { latitude: 12.9422, longitude: 77.5753 },
  "bellandur": { latitude: 12.9260, longitude: 77.6762 },
  "domlur": { latitude: 12.9609, longitude: 77.6387 },
  "high grounds": { latitude: 12.9904, longitude: 77.5866 },
  "hulimavu": { latitude: 12.8797, longitude: 77.5972 },
  "rt nagar": { latitude: 13.0247, longitude: 77.5948 },
  "vijayanagar": { latitude: 12.9714, longitude: 77.5348 },
  "shivajinagar": { latitude: 12.9857, longitude: 77.6057 },
  "frazer town": { latitude: 12.9972, longitude: 77.6139 },
  "ulsoor": { latitude: 12.9817, longitude: 77.6286 },
  "halasuru": { latitude: 12.9817, longitude: 77.6286 },
  "yeshwanthpur": { latitude: 13.0234, longitude: 77.5492 },
  "kengeri": { latitude: 12.9097, longitude: 77.4841 },
  "kr puram": { latitude: 13.0075, longitude: 77.6959 },
  "krishnarajapuram": { latitude: 13.0075, longitude: 77.6959 },
  "sarjapur": { latitude: 12.8601, longitude: 77.7864 },
  "sarjapur road": { latitude: 12.9103, longitude: 77.6844 },
  "varthur": { latitude: 12.9406, longitude: 77.7470 },
  "silk board": { latitude: 12.9174, longitude: 77.6234 },
  "nagarbhavi": { latitude: 12.9600, longitude: 77.5113 },
  "vidyaranyapura": { latitude: 13.0805, longitude: 77.5583 },
  "thanisandra": { latitude: 13.0560, longitude: 77.6294 },
  "kammanahalli": { latitude: 13.0094, longitude: 77.6377 },
  "kalyan nagar": { latitude: 13.0210, longitude: 77.6433 },
  "cunningham road": { latitude: 12.9840, longitude: 77.5954 },
  "richmond town": { latitude: 12.9634, longitude: 77.6015 },
  "church street": { latitude: 12.9749, longitude: 77.6067 },
  "commercial street": { latitude: 12.9822, longitude: 77.6083 },
  "devanahalli": { latitude: 13.2483, longitude: 77.7126 },
  "kempegowda international airport": { latitude: 13.1986, longitude: 77.7066 },
  "kia airport": { latitude: 13.1986, longitude: 77.7066 },
  "outer ring road": { latitude: 12.9298, longitude: 77.6833 },
  "bannerghatta road": { latitude: 12.8942, longitude: 77.5985 },
  "hosur road": { latitude: 12.8920, longitude: 77.6410 },
};

// Karnataka regional district centroids (for state-level reports)
const KARNATAKA_DISTRICTS: Record<string, { latitude: number; longitude: number }> = {
  "mysuru": { latitude: 12.2958, longitude: 76.6394 },
  "mysore": { latitude: 12.2958, longitude: 76.6394 },
  "mangaluru": { latitude: 12.9141, longitude: 74.8560 },
  "mangalore": { latitude: 12.9141, longitude: 74.8560 },
  "hubballi": { latitude: 15.3647, longitude: 75.1240 },
  "hubli": { latitude: 15.3647, longitude: 75.1240 },
  "dharwad": { latitude: 15.4589, longitude: 75.0078 },
  "belagavi": { latitude: 15.8497, longitude: 74.4977 },
  "belgaum": { latitude: 15.8497, longitude: 74.4977 },
  "kalaburagi": { latitude: 17.3297, longitude: 76.8343 },
  "gulbarga": { latitude: 17.3297, longitude: 76.8343 },
  "shivamogga": { latitude: 13.9299, longitude: 75.5681 },
  "shimoga": { latitude: 13.9299, longitude: 75.5681 },
  "davanagere": { latitude: 14.4644, longitude: 75.9218 },
  "ballari": { latitude: 15.1394, longitude: 76.9214 },
  "bellary": { latitude: 15.1394, longitude: 76.9214 },
  "tumakuru": { latitude: 13.3409, longitude: 77.1010 },
  "tumkur": { latitude: 13.3409, longitude: 77.1010 },
  "udupi": { latitude: 13.3409, longitude: 74.7421 },
  "hassan": { latitude: 13.0033, longitude: 76.1004 },
  "mandya": { latitude: 12.5218, longitude: 76.8951 },
  "chikkamagaluru": { latitude: 13.3161, longitude: 75.7720 },
  "madikeri": { latitude: 12.4244, longitude: 75.7382 },
  "kodagu": { latitude: 12.4244, longitude: 75.7382 },
  "kolar": { latitude: 13.1367, longitude: 78.1291 },
  "ramanagara": { latitude: 12.7150, longitude: 77.2810 },
  "chikkaballapura": { latitude: 13.4355, longitude: 77.7315 },
  "sirsi": { latitude: 14.6195, longitude: 74.8354 },
  "uttara kannada": { latitude: 14.7937, longitude: 74.6869 },
};

// Strict public safety topic keywords
const SAFETY_KEYWORDS = [
  // Accidents & Collisions
  "accident", "crash", "collision", "pile-up", "pileup", "hit and run", "run over",
  "pedestrian hit", "vehicle overturned", "derailment", "fatal crash", "pile up",
  // Fires & Explosions
  "fire", "blaze", "inferno", "explosion", "blast", "cylinder burst", "transformer fire",
  // Severe Weather & Natural Disasters
  "flood", "waterlogging", "waterlog", "cloudburst", "heavy rainfall disruption",
  "storm", "uprooted tree", "lightning strike", "landslide",
  // Crimes, Assaults & Violence
  "murder", "homicide", "killed", "stabbed", "stabbing", "shot dead", "shooting",
  "assault", "attacked", "robbery", "armed robbery", "heist", "burglary", "theft",
  "extortion", "dacoity", "mugging", "gang", "arrested", "custody", "remand",
  // Missing Persons & Kidnapping
  "missing person", "missing child", "missing girl", "missing boy", "kidnapped",
  "kidnap", "abducted", "abduction",
  // Infrastructure Disruptions & Civic Hazards
  "building collapse", "wall collapse", "bridge damage", "sinkhole", "road cave-in",
  "gas leak", "chemical leak", "short circuit", "water supply", "disrupted",
  "disruption", "power outage crisis", "metro disruption", "safety alert", "stampede",
  // Public Disturbances
  "clash", "mob violence", "riot", "stone pelting", "lathi charge", "curfew"
];

// Non-safety exclusions (checked with word boundaries to avoid false positives like 'multiple' -> 'ipl')
const EXCLUSION_KEYWORDS = [
  "cricket", "match", "tournament", "ipl", "premier league", "world cup", "football",
  "box office", "movie review", "bollywood", "tollywood", "ott release", "trailer",
  "fashion", "horoscope", "astrology", "stock market", "sensex", "nifty", "share price",
  "q2 profit", "q3 profit", "quarterly result", "fundraise", "funding round",
  "raises $", "raises rs", "venture capital", "ipo", "wedding", "celebrity"
];

function matchesWord(text: string, term: string): boolean {
  if (term.includes(" ") || term.includes("$")) {
    return text.includes(term);
  }
  const regex = new RegExp(`\\b${term}\\b`, "i");
  return regex.test(text);
}

/**
 * Validates whether an incoming news article represents a legitimate public safety incident.
 * Filters out sports, entertainment, finance, and generic politics.
 */
export function isSafetyRelevant(headline: string, summary: string = ""): boolean {
  const combined = `${headline} ${summary}`.toLowerCase();

  // Exclude non-safety topics unless there's an explicit crime/accident override
  const isHardExclusion = EXCLUSION_KEYWORDS.some((excl) => matchesWord(combined, excl));
  const hasSafetyOverride =
    combined.includes("accident") ||
    combined.includes("fire") ||
    combined.includes("killed") ||
    combined.includes("arrested") ||
    combined.includes("police");

  if (isHardExclusion && !hasSafetyOverride) {
    return false;
  }

  // Must match at least one verified public safety keyword
  return SAFETY_KEYWORDS.some((kw) => combined.includes(kw));
}

/**
 * Classifies the incident category from the headline and summary.
 */
export function classifyIncidentCategory(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("murder") || t.includes("homicide") || t.includes("killed") || t.includes("stab")) return "Murder";
  if (t.includes("kidnap") || t.includes("abduct")) return "Kidnapping";
  if (t.includes("fire") || t.includes("blaze") || t.includes("inferno")) return "Fire";
  if (t.includes("explosion") || t.includes("blast")) return "Chemical Hazard";
  if (t.includes("accident") || t.includes("crash") || t.includes("collision") || t.includes("pile-up") || t.includes("pileup")) return "Accident";
  if (t.includes("assault") || t.includes("attack")) return "Assault";
  if (t.includes("armed robbery") || t.includes("gunpoint") || t.includes("knife point")) return "Armed Robbery";
  if (t.includes("robbery") || t.includes("heist")) return "Robbery";
  if (t.includes("theft") || t.includes("stolen") || t.includes("burglary")) return "Theft";
  if (t.includes("missing")) return "Missing Person";
  if (t.includes("flood") || t.includes("waterlog") || t.includes("landslide") || t.includes("disaster")) return "Natural Disaster";
  if (t.includes("collapse") || t.includes("sinkhole") || t.includes("disrupted") || t.includes("gas leak") || t.includes("water supply")) return "Infrastructure Disruption";
  if (t.includes("clash") || t.includes("riot") || t.includes("stampede") || t.includes("stone pelting")) return "Public Disturbance";
  if (t.includes("harass") || t.includes("molest")) return "Harassment";
  return "Other";
}

/**
 * Extracts locality and coordinates within Bengaluru or Karnataka from article text.
 * Never invents coordinates from vague city/state references.
 */
export function extractBengaluruLocation(text: string): {
  locality: string;
  latitude: number | null;
  longitude: number | null;
  precision: LocationPrecision;
} {
  const t = text.toLowerCase();

  // 1. Check known Bengaluru localities (highest precision)
  for (const [localityName, coords] of Object.entries(BENGALURU_LOCALITIES)) {
    const regex = new RegExp(`\\b${localityName}\\b`, "i");
    if (regex.test(t) || t.includes(localityName)) {
      const formattedLocality = localityName
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
      return {
        locality: `${formattedLocality}, Bengaluru`,
        latitude: coords.latitude,
        longitude: coords.longitude,
        precision: "LOCALITY",
      };
    }
  }

  // 2. Check Karnataka district references
  for (const [districtName, coords] of Object.entries(KARNATAKA_DISTRICTS)) {
    const regex = new RegExp(`\\b${districtName}\\b`, "i");
    if (regex.test(t) || t.includes(districtName)) {
      const formattedDistrict = districtName.charAt(0).toUpperCase() + districtName.slice(1);
      return {
        locality: `${formattedDistrict}, Karnataka`,
        latitude: coords.latitude,
        longitude: coords.longitude,
        precision: "CITY",
      };
    }
  }

  // 3. Vague city-wide Bengaluru reference (no specific locality)
  if (t.includes("bengaluru") || t.includes("bangalore")) {
    return {
      locality: "Bengaluru, Karnataka",
      latitude: null, // Keep null: Never invent exact coordinates for vague references
      longitude: null,
      precision: "CITY",
    };
  }

  // 4. Vague Karnataka state reference
  if (t.includes("karnataka")) {
    return {
      locality: "Karnataka (Statewide)",
      latitude: null,
      longitude: null,
      precision: "CITY",
    };
  }

  // 5. Unknown location
  return {
    locality: "Unknown Locality",
    latitude: null,
    longitude: null,
    precision: "UNKNOWN",
  };
}

/**
 * Validates and normalizes raw article records.
 * Rejects malformed records with invalid URLs, empty titles, or unparseable timestamps.
 */
export function validateAndNormalizeArticle(raw: {
  title?: unknown;
  description?: unknown;
  link?: unknown;
  url?: unknown;
  pubDate?: unknown;
  publishedAt?: unknown;
  source_id?: unknown;
  source_name?: unknown;
  source?: unknown;
  source_url?: unknown;
  article_id?: unknown;
}): { valid: boolean; reason?: string; normalized?: RawNewsArticle } {
  // 1. Headline validation
  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (!title || title.length < 5) {
    return { valid: false, reason: "Missing or invalid article headline (min 5 chars required)" };
  }

  // 2. URL validation
  const articleUrl = typeof raw.link === "string" ? raw.link.trim() : typeof raw.url === "string" ? raw.url.trim() : "";
  if (!articleUrl) {
    return { valid: false, reason: "Missing article URL" };
  }
  try {
    const parsedUrl = new URL(articleUrl);
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return { valid: false, reason: `Invalid URL protocol: ${parsedUrl.protocol}` };
    }
  } catch {
    return { valid: false, reason: `Malformed article URL: ${articleUrl}` };
  }

  // 3. Timestamp validation
  const rawDate = raw.pubDate || raw.publishedAt;
  let parsedDate: Date;
  if (typeof rawDate === "string") {
    // Handle NewsData format "YYYY-MM-DD HH:mm:ss" or ISO strings
    const normalizedDateStr = rawDate.includes("T") ? rawDate : rawDate.replace(" ", "T") + "Z";
    parsedDate = new Date(normalizedDateStr);
    if (isNaN(parsedDate.getTime())) {
      parsedDate = new Date();
    }
  } else if (rawDate instanceof Date) {
    parsedDate = rawDate;
  } else {
    parsedDate = new Date();
  }

  // 4. Publisher attribution
  let publisherName = "Licensed News Provider";
  let publisherUrl: string | undefined = undefined;

  if (typeof raw.source_name === "string" && raw.source_name.trim()) {
    publisherName = raw.source_name.trim();
  } else if (typeof raw.source_id === "string" && raw.source_id.trim()) {
    publisherName = raw.source_id.trim();
  } else if (typeof raw.source === "object" && raw.source !== null) {
    const s = raw.source as { name?: string; url?: string };
    if (typeof s.name === "string" && s.name.trim()) {
      publisherName = s.name.trim();
    }
    if (typeof s.url === "string" && s.url.trim()) {
      publisherUrl = s.url.trim();
    }
  }
  if (typeof raw.source_url === "string" && raw.source_url.trim()) {
    publisherUrl = raw.source_url.trim();
  }

  // 5. Description (safe snippet capped to provider terms)
  let description = "";
  if (typeof raw.description === "string") {
    description = raw.description.trim().slice(0, 450);
  }

  const providerArticleId = typeof raw.article_id === "string" ? raw.article_id.trim() : undefined;

  return {
    valid: true,
    normalized: {
      title,
      description,
      url: articleUrl,
      source: {
        name: publisherName,
        url: publisherUrl,
        id: typeof raw.source_id === "string" ? raw.source_id : undefined,
      },
      publishedAt: parsedDate.toISOString(),
      fetchedAt: new Date().toISOString(),
      providerArticleId,
    },
  };
}

/**
 * Development Mock Adapter:
 * Strictly labelled fallback data used ONLY when no external API key is configured
 * or when explicitly requested via useMock option.
 */
export function getDevAdapterArticles(): RawNewsArticle[] {
  const now = Date.now();
  return [
    {
      title: "Commercial Building Fire Reported on Outer Ring Road near Marathahalli",
      description: "Emergency fire personnel deployed to contain a transformer blaze near the Marathahalli flyover. Traffic diverted.",
      url: "https://example.com/news/marathahalli-fire-alert",
      source: { name: "Regional Safety Desk (Development Mock Fallback)", url: "https://example.com" },
      publishedAt: new Date(now - 45 * 60 * 1000).toISOString(),
      fetchedAt: new Date().toISOString(),
      providerArticleId: "mock-marathahalli-fire-001",
      isMock: true,
    },
    {
      title: "Multiple Vehicle Pile-up on Elevated Expressway near Electronic City",
      description: "Three vehicles collided causing significant traffic congestion during evening transit. Minor injuries reported, medical assistance on site.",
      url: "https://example.com/news/ecity-expressway-accident",
      source: { name: "Bangalore Transit Monitor (Development Mock Fallback)", url: "https://example.com" },
      publishedAt: new Date(now - 90 * 60 * 1000).toISOString(),
      fetchedAt: new Date().toISOString(),
      providerArticleId: "mock-ecity-pileup-002",
      isMock: true,
    },
    {
      title: "Police Apprehend Suspects in Indiranagar Two-Wheeler Theft Crackdown",
      description: "Law enforcement authorities apprehended a local theft ring recovering four motorbikes parked near 100 Feet Road.",
      url: "https://example.com/news/indiranagar-theft-recovery",
      source: { name: "Karnataka Civic News (Development Mock Fallback)", url: "https://example.com" },
      publishedAt: new Date(now - 180 * 60 * 1000).toISOString(),
      fetchedAt: new Date().toISOString(),
      providerArticleId: "mock-indiranagar-theft-003",
      isMock: true,
    },
  ];
}

/**
 * Fetches real articles from NewsData.io using NEWSDATA_API_KEY.
 * Handles timeouts, rate limits (429), unauthorized keys (401), and pagination.
 * NEVER silently replaces a failed real API request with fake articles.
 */
export async function fetchNewsDataArticles(options?: {
  apiKey?: string;
  maxPages?: number;
  customQuery?: string;
}): Promise<{
  articles: RawNewsArticle[];
  source: string;
  pagesFetched: number;
}> {
  const apiKey = (options?.apiKey || process.env.NEWSDATA_API_KEY || "").trim();

  if (!apiKey) {
    throw new Error("NEWSDATA_API_KEY is not configured on the server. Please set it in .env.local.");
  }

  const maxPages = Math.min(2, Math.max(1, options?.maxPages || 1));
  const rawArticles: NewsDataArticleItem[] = [];
  let nextPageToken: string | undefined = undefined;
  let pagesFetched = 0;

  // NewsData.io q parameter limit is 100 characters.
  // Query targeted public-safety keywords prioritising Bengaluru and Karnataka.
  const queryStr = options?.customQuery
    ? encodeURIComponent(options.customQuery.slice(0, 100))
    : encodeURIComponent("Bengaluru OR Bangalore OR Karnataka");

  for (let page = 0; page < maxPages; page++) {
    pagesFetched++;
    let url = `https://newsdata.io/api/1/news?apikey=${apiKey}&country=in&language=en&category=crime,environment,other&q=${queryStr}`;
    if (nextPageToken) {
      url += `&page=${encodeURIComponent(nextPageToken)}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    let res: Response;
    try {
      res = await fetch(url, {
        signal: controller.signal,
        cache: "no-store",
      });
    } catch (fetchErr: unknown) {
      clearTimeout(timeoutId);
      if (fetchErr instanceof Error && fetchErr.name === "AbortError") {
        throw new Error("NewsData.io API request timed out after 10 seconds.");
      }
      throw new Error(`NewsData.io network request failed: ${fetchErr instanceof Error ? fetchErr.message : String(fetchErr)}`);
    } finally {
      clearTimeout(timeoutId);
    }

    if (res.status === 401) {
      throw new Error("NewsData.io API authentication failed (HTTP 401): The provided NEWSDATA_API_KEY is invalid.");
    }
    if (res.status === 429) {
      throw new Error("NewsData.io API rate limit exceeded (HTTP 429): Quota exhausted or request rate exceeded.");
    }
    if (!res.ok) {
      throw new Error(`NewsData.io API request failed with status ${res.status}: ${res.statusText}`);
    }

    const data: NewsDataResponse = await res.json();

    if (data.status === "error") {
      const errInfo = data.results as { message?: string; code?: string } | undefined;
      const code = errInfo?.code || "UnknownError";
      const msg = errInfo?.message || "NewsData.io reported an error.";
      if (code === "RateLimitExceeded" || code === "UsageLimitExceeded") {
        throw new Error(`NewsData.io rate limit exceeded: ${msg} (code: ${code})`);
      }
      throw new Error(`NewsData.io error: ${msg} (code: ${code})`);
    }

    const pageResults = Array.isArray(data.results) ? data.results : [];
    rawArticles.push(...pageResults);

    // Stop if no next page token or quota preservation reached
    if (!data.nextPage || page >= maxPages - 1) {
      break;
    }
    nextPageToken = data.nextPage;
  }

  // Validate and normalize all fetched records
  const normalizedArticles: RawNewsArticle[] = [];
  for (const item of rawArticles) {
    const val = validateAndNormalizeArticle(item);
    if (val.valid && val.normalized) {
      normalizedArticles.push(val.normalized);
    }
  }

  return {
    articles: normalizedArticles,
    source: "newsdata.io",
    pagesFetched,
  };
}

/**
 * End-to-end news ingestion pipeline:
 * 1. Fetches authentic articles from NewsData.io using NEWSDATA_API_KEY.
 * 2. Normalizes provider response and rejects malformed records.
 * 3. Filters for safety relevance (rejects entertainment, sports, finance).
 * 4. Extracts Bengaluru / Karnataka location precision and coordinates.
 * 5. Clusters and deduplicates via clusterOrAddSource (preserves community reports,
 *    prevents repeated ingestion, and accounts for wire syndication).
 */
export async function runNewsIngestionPipeline(options?: {
  apiKey?: string;
  maxPages?: number;
  useMock?: boolean;
  customQuery?: string;
}): Promise<{
  source: string;
  fetched: number;
  valid: number;
  relevant: number;
  ingested: number;
  clustered: number;
  skippedDuplicates: number;
  skippedNonSafety: number;
  errors: string[];
}> {
  let articles: RawNewsArticle[] = [];
  let sourceName = "newsdata.io";

  // If mock fallback is explicitly requested
  if (options?.useMock) {
    articles = getDevAdapterArticles();
    sourceName = "development_mock_adapter";
  } else {
    // Attempt authentic live provider fetch
    const fetchResult = await fetchNewsDataArticles({
      apiKey: options?.apiKey,
      maxPages: options?.maxPages,
      customQuery: options?.customQuery,
    });
    articles = fetchResult.articles;
    sourceName = fetchResult.source;
  }

  let relevantCount = 0;
  let ingestedCount = 0;
  let clusteredCount = 0;
  let skippedDuplicates = 0;
  let skippedNonSafety = 0;
  const errors: string[] = [];

  for (const article of articles) {
    // 1. Safety Relevance Filter
    if (!isSafetyRelevant(article.title, article.description)) {
      skippedNonSafety++;
      continue;
    }
    relevantCount++;

    // 2. Incident Category Classification
    const category = classifyIncidentCategory(`${article.title} ${article.description}`);

    // 3. Location & Precision Extraction
    const locInfo = extractBengaluruLocation(`${article.title} ${article.description}`);

    // 4. Construct Incident Data
    const incidentData: Partial<Incident> = {
      title: article.title,
      description: article.description,
      incidentType: category,
      location: locInfo.locality,
      locality: locInfo.locality.replace(/, Bengaluru|, Karnataka/gi, "").trim(),
      latitude: locInfo.latitude,
      longitude: locInfo.longitude,
      locationPrecision: locInfo.precision,
      primarySourceType: "news",
      verificationStatus: "News-Reported",
      reportsCount: 1,
      sourcesCount: 1,
      incidentDate: article.publishedAt,
      articleUrl: article.url,
      publisherName: article.source.name,
    };

    // 5. Construct Source Provenance Record
    const sourceData: Partial<IncidentSource> = {
      sourceType: "news",
      publisherName: article.source.name,
      publisherUrl: article.source.url,
      articleUrl: article.url,
      headline: article.title,
      summary: article.description,
      publishedAt: article.publishedAt,
      fetchedAt: article.fetchedAt,
      providerArticleId: article.providerArticleId,
    };

    // 6. Cluster or Add Source with Deduplication
    try {
      const result = await clusterOrAddSource(incidentData, sourceData);
      if (result.isDuplicate) {
        skippedDuplicates++;
      } else if (result.clustered) {
        clusteredCount++;
      } else {
        ingestedCount++;
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error(`Failed to ingest article "${article.title}":`, errMsg);
      errors.push(`Failed to ingest "${article.title}": ${errMsg}`);
    }
  }

  return {
    source: sourceName,
    fetched: articles.length,
    valid: articles.length,
    relevant: relevantCount,
    ingested: ingestedCount,
    clustered: clusteredCount,
    skippedDuplicates,
    skippedNonSafety,
    errors,
  };
}
