import { SeverityFactorScore, ThreatLevel } from "@/types/incident";

export interface SeverityInput {
  incidentType: string;
  hasInjuries?: boolean;
  casualtiesCount?: number;
  isOngoing?: boolean;
  occurrenceTime?: string | number | Date | { toDate?: () => Date } | null;
  isHighDensityArea?: boolean;
  location?: string;
  description?: string;
}

// Inherent baseline severity score by category (0 - 40)
const TYPE_SEVERITY_WEIGHTS: Record<string, number> = {
  Murder: 40,
  Homicide: 40,
  Terrorism: 40,
  "Armed Robbery": 38,
  Kidnapping: 38,
  Shooting: 38,
  "Major Fire": 35,
  "Chemical Hazard": 35,
  "Natural Disaster": 34,
  "Missing Person": 32,
  Assault: 30,
  "Severe Accident": 28,
  Robbery: 26,
  "Public Disturbance": 22,
  Harassment: 20,
  Theft: 18,
  Burglary: 18,
  Accident: 16,
  Vandalism: 12,
  "Suspicious Activity": 10,
  Other: 14,
};

/**
 * Calculates explainable severity score (0 - 100) based on 4 independent factors:
 * 1. Inherent Incident Type (max 40)
 * 2. Reported Harm or Casualties (max 25)
 * 3. Immediacy of Threat (max 20)
 * 4. Public Exposure / Area Density (max 15)
 */
export function calculateSeverity(input: SeverityInput): SeverityFactorScore {
  const explanation: string[] = [];

  // 1. Inherent severity from incident type (0 - 40)
  const normalizedType = input.incidentType || "Other";
  const typeScore = TYPE_SEVERITY_WEIGHTS[normalizedType] ?? 15;
  explanation.push(`Inherent baseline threat for ${normalizedType}: ${typeScore}/40`);

  // 2. Harm or casualties (0 - 25)
  let harmScore = 0;
  if (input.casualtiesCount && input.casualtiesCount > 0) {
    harmScore = Math.min(25, 20 + input.casualtiesCount);
    explanation.push(`Casualties reported (${input.casualtiesCount}): +${harmScore}/25`);
  } else if (input.hasInjuries) {
    harmScore = 18;
    explanation.push(`Injuries reported at the scene: +18/25`);
  } else {
    // Check description for harm indicators without fabricating
    const desc = (input.description || "").toLowerCase();
    if (desc.includes("fatal") || desc.includes("killed") || desc.includes("death")) {
      harmScore = 24;
      explanation.push(`Report narrative indicates potential fatality: +24/25`);
    } else if (desc.includes("injured") || desc.includes("hospital") || desc.includes("bleeding")) {
      harmScore = 16;
      explanation.push(`Report narrative notes bodily injury: +16/25`);
    } else {
      harmScore = 0;
      explanation.push(`No verified injuries or casualties recorded: 0/25`);
    }
  }

  // 3. Immediacy of threat (0 - 20)
  let immediacyScore = 6; // default baseline for same-day report
  if (input.isOngoing) {
    immediacyScore = 20;
    explanation.push(`Active / ongoing threat in progress: +20/20`);
  } else if (input.occurrenceTime) {
    let eventDate = 0;
    if (
      typeof input.occurrenceTime === "object" &&
      input.occurrenceTime !== null &&
      "toDate" in input.occurrenceTime &&
      typeof (input.occurrenceTime as { toDate: () => Date }).toDate === "function"
    ) {
      eventDate = (input.occurrenceTime as { toDate: () => Date }).toDate().getTime();
    } else if (input.occurrenceTime instanceof Date) {
      eventDate = input.occurrenceTime.getTime();
    } else if (typeof input.occurrenceTime === "string" || typeof input.occurrenceTime === "number") {
      eventDate = new Date(input.occurrenceTime).getTime();
    }

    const now = Date.now();
    const diffHours = (now - eventDate) / (1000 * 60 * 60);

    if (diffHours <= 1) {
      immediacyScore = 18;
      explanation.push(`Immediate recency (< 1 hour ago): +18/20`);
    } else if (diffHours <= 6) {
      immediacyScore = 14;
      explanation.push(`High recency (1–6 hours ago): +14/20`);
    } else if (diffHours <= 24) {
      immediacyScore = 8;
      explanation.push(`Recent event (same day): +8/20`);
    } else {
      immediacyScore = 3;
      explanation.push(`Historical / past incident (> 24 hours): +3/20`);
    }
  } else {
    immediacyScore = 8;
    explanation.push(`Standard threat recency: +8/20`);
  }

  // 4. Public exposure / people affected (0 - 15)
  let exposureScore = 6;
  const loc = (input.location || "").toLowerCase();
  const highDensityHubs = [
    "metro", "station", "bus stand", "majestic", "market",
    "mall", "tech park", "hospital", "airport", "mg road",
    "indiranagar", "koramangala", "highway"
  ];

  if (input.isHighDensityArea || highDensityHubs.some((h) => loc.includes(h))) {
    exposureScore = 14;
    explanation.push(`High-density public corridor / transit zone: +14/15`);
  } else if (loc.includes("layout") || loc.includes("road") || loc.includes("street")) {
    exposureScore = 8;
    explanation.push(`Residential or commercial thoroughfare: +8/15`);
  } else {
    exposureScore = 5;
    explanation.push(`Localized / standard exposure: +5/15`);
  }

  const totalScore = Math.min(100, Math.max(0, typeScore + harmScore + immediacyScore + exposureScore));

  // Determine threat level tier
  let level: ThreatLevel = "Low";
  if (totalScore >= 80) {
    level = "Critical";
  } else if (totalScore >= 60) {
    level = "High";
  } else if (totalScore >= 35) {
    level = "Medium";
  } else {
    level = "Low";
  }

  return {
    typeScore,
    harmScore,
    immediacyScore,
    exposureScore,
    totalScore,
    level,
    explanation,
  };
}
