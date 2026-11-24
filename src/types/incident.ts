export type IncidentSourceType = "community" | "news" | "official";

export type ThreatLevel = "Critical" | "High" | "Medium" | "Low";

export type VerificationStatus =
  | "Unverified"
  | "Community-Reported"
  | "News-Reported"
  | "Corroborated"
  | "Officially-Confirmed"
  | "Disputed"
  | "Moderation-Reviewed"
  | "Verified";

export type LocationPrecision = "EXACT" | "LOCALITY" | "CITY" | "UNKNOWN";

export interface SeverityFactorScore {
  typeScore: number;         // 0 - 40
  harmScore: number;         // 0 - 25
  immediacyScore: number;    // 0 - 20
  exposureScore: number;     // 0 - 15
  totalScore: number;        // 0 - 100
  level: ThreatLevel;
  explanation: string[];
}

export interface ConfidenceFactorScore {
  reliabilityScore: number;   // 0 - 40
  corroborationScore: number; // 0 - 25
  accuracyScore: number;      // 0 - 20
  freshnessScore: number;     // 0 - 15
  totalScore: number;         // 0 - 100
  level: "Low" | "Medium" | "High" | "Verified";
  explanation: string[];
}

export interface IncidentSource {
  id: string;
  incidentId: string;
  sourceType: IncidentSourceType;
  publisherName?: string;
  publisherUrl?: string;
  articleUrl?: string;
  author?: string;
  headline?: string;
  summary?: string;
  submittedBy?: string;
  isAnonymous?: boolean;
  publishedAt: string;
  fetchedAt?: string;
  mediaUrls?: string[];
  providerArticleId?: string;
  isSyndicated?: boolean;
}

export interface Incident {
  id: string;
  title: string;
  description?: string;
  location: string;
  locality?: string;
  landmark?: string;
  incidentType: string;
  threatLevel: ThreatLevel;
  severityScore?: SeverityFactorScore;
  verificationStatus: VerificationStatus;
  confidenceScore?: ConfidenceFactorScore;
  primarySourceType: IncidentSourceType;
  reportsCount: number;
  sourcesCount?: number;
  sourceIds?: string[];
  verifiedByUserIds?: string[];
  createdAt?: { toDate?: () => Date } | Date | string | null;
  updatedAt?: { toDate?: () => Date } | Date | string | null;
  incidentDate?: string;
  latitude?: number | null;
  longitude?: number | null;
  locationPrecision?: LocationPrecision;
  injured?: boolean;
  anonymous?: boolean;
  mediaUrls?: string[];
  isClustered?: boolean;
  articleUrl?: string;
  publisherName?: string;
}