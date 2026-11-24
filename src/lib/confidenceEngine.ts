import {
  ConfidenceFactorScore,
  IncidentSource,
  IncidentSourceType,
  LocationPrecision,
  VerificationStatus,
} from "@/types/incident";

export interface ConfidenceInput {
  primarySourceType: IncidentSourceType;
  sources?: IncidentSource[];
  sourcesCount?: number;
  independentSourcesCount?: number;
  distinctPublishersCount?: number;
  distinctUserVerificationsCount?: number;
  locationPrecision?: LocationPrecision;
  hasCoordinates?: boolean;
  publishedOrReportedAt?: string | number | Date | { toDate?: () => Date } | null;
  isOfficialAgency?: boolean;
  isModerationReviewed?: boolean;
  isDisputed?: boolean;
}

/**
 * Calculates explainable confidence score (0 - 100) based on 4 independent factors:
 * 1. Source Reliability (max 40)
 * 2. Independent Corroboration (max 25)
 * 3. Location Accuracy (max 20)
 * 4. Information Freshness (max 15)
 */
export function calculateConfidence(input: ConfidenceInput): ConfidenceFactorScore {
  const explanation: string[] = [];

  // 1. Source Reliability (0 - 40)
  let reliabilityScore = 15;
  if (input.isOfficialAgency || input.primarySourceType === "official") {
    reliabilityScore = 40;
    explanation.push(`Verified official public safety agency source: 40/40`);
  } else if (input.primarySourceType === "news") {
    reliabilityScore = 32;
    explanation.push(`Identifiable news publisher reporting: 32/40`);
  } else {
    // Community reporter
    reliabilityScore = 20;
    explanation.push(`Authenticated community user submission: 20/40`);
  }

  // 2. Independent Corroboration (0 - 25)
  let corroborationScore = 0;
  const distinctPublishers = input.distinctPublishersCount ?? 0;
  const userVerifications = input.distinctUserVerificationsCount ?? 0;

  if (input.isOfficialAgency && distinctPublishers > 0) {
    corroborationScore = 25;
    explanation.push(`Cross-validated by official authority and news publishers: 25/25`);
  } else if (distinctPublishers >= 2) {
    corroborationScore = 24;
    explanation.push(`Independently corroborated by ${distinctPublishers} distinct news outlets: 24/25`);
  } else if (userVerifications >= 5) {
    corroborationScore = 20;
    explanation.push(`Corroborated by ${userVerifications} unique community verifications: 20/25`);
  } else if (userVerifications >= 2) {
    corroborationScore = 14;
    explanation.push(`Supported by ${userVerifications} community confirmations: 14/25`);
  } else {
    corroborationScore = 4;
    explanation.push(`Initial single-source submission awaiting further corroboration: 4/25`);
  }

  // 3. Location Accuracy (0 - 20)
  let accuracyScore = 5;
  if (input.locationPrecision === "EXACT" || (input.hasCoordinates && input.locationPrecision !== "CITY")) {
    accuracyScore = 20;
    explanation.push(`Precise geocoded spatial coordinates resolved: 20/20`);
  } else if (input.locationPrecision === "LOCALITY") {
    accuracyScore = 14;
    explanation.push(`Identified neighbourhood / locality centroid: 14/20`);
  } else if (input.locationPrecision === "CITY") {
    accuracyScore = 8;
    explanation.push(`Broad city-level boundary only: 8/20`);
  } else {
    accuracyScore = 4;
    explanation.push(`Approximate location descriptor: 4/20`);
  }

  // 4. Information Freshness (0 - 15)
  let freshnessScore = 8;
  if (input.publishedOrReportedAt) {
    let reportTime = 0;
    if (
      typeof input.publishedOrReportedAt === "object" &&
      input.publishedOrReportedAt !== null &&
      "toDate" in input.publishedOrReportedAt &&
      typeof (input.publishedOrReportedAt as { toDate: () => Date }).toDate === "function"
    ) {
      reportTime = (input.publishedOrReportedAt as { toDate: () => Date }).toDate().getTime();
    } else if (input.publishedOrReportedAt instanceof Date) {
      reportTime = input.publishedOrReportedAt.getTime();
    } else if (typeof input.publishedOrReportedAt === "string" || typeof input.publishedOrReportedAt === "number") {
      reportTime = new Date(input.publishedOrReportedAt).getTime();
    }

    const now = Date.now();
    const diffHours = (now - reportTime) / (1000 * 60 * 60);

    if (diffHours <= 2) {
      freshnessScore = 15;
      explanation.push(`High information freshness (< 2 hours old): 15/15`);
    } else if (diffHours <= 12) {
      freshnessScore = 11;
      explanation.push(`Moderate freshness (2–12 hours old): 11/15`);
    } else if (diffHours <= 24) {
      freshnessScore = 7;
      explanation.push(`Same-day information (12–24 hours old): 7/15`);
    } else {
      freshnessScore = 3;
      explanation.push(`Older report (> 24 hours): 3/15`);
    }
  } else {
    freshnessScore = 8;
    explanation.push(`Standard recency window: 8/15`);
  }

  const totalScore = Math.min(100, Math.max(0, reliabilityScore + corroborationScore + accuracyScore + freshnessScore));

  let level: "Low" | "Medium" | "High" | "Verified" = "Low";
  if (totalScore >= 80) {
    level = "Verified";
  } else if (totalScore >= 60) {
    level = "High";
  } else if (totalScore >= 40) {
    level = "Medium";
  } else {
    level = "Low";
  }

  return {
    reliabilityScore,
    corroborationScore,
    accuracyScore,
    freshnessScore,
    totalScore,
    level,
    explanation,
  };
}

/**
 * Evaluates appropriate VerificationStatus string based on sources, authorities, and moderation.
 */
export function determineVerificationStatus(input: ConfidenceInput): VerificationStatus {
  if (input.isDisputed) {
    return "Disputed";
  }
  if (input.isModerationReviewed) {
    return "Moderation-Reviewed";
  }
  if (input.isOfficialAgency || input.primarySourceType === "official") {
    return "Officially-Confirmed";
  }
  if ((input.distinctPublishersCount ?? 0) >= 2 || (input.distinctUserVerificationsCount ?? 0) >= 5) {
    return "Corroborated";
  }
  if (input.primarySourceType === "news") {
    return "News-Reported";
  }
  if ((input.distinctUserVerificationsCount ?? 0) >= 1) {
    return "Community-Reported";
  }
  return "Unverified";
}
