import { calculateSeverity } from "./severityEngine";
import { ThreatLevel } from "@/types/incident";

export { calculateSeverity } from "./severityEngine";

export const threatMap: Record<string, ThreatLevel> = {
  Murder: "Critical",
  Kidnapping: "Critical",
  "Armed Robbery": "Critical",
  "Missing Person": "High",
  Assault: "High",
  "Major Fire": "High",
  Theft: "Medium",
  Harassment: "Medium",
  "Public Disturbance": "Medium",
  Accident: "Low",
  "Suspicious Activity": "Low",
  Vandalism: "Low",
};

/**
 * Backward-compatible helper that calculates threat level using the severity engine.
 */
export const getThreatLevel = (
  incidentType: string,
  hasInjuries: boolean = false,
  location?: string,
  description?: string
): ThreatLevel => {
  const result = calculateSeverity({
    incidentType,
    hasInjuries,
    location,
    description,
  });
  return result.level;
};