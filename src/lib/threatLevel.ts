export const threatMap: Record<string, string> = {
  Theft: "Medium",
  Assault: "High",
  Harassment: "Medium",
  Accident: "Low",
  "Suspicious Activity": "Low",
  "Missing Person": "Critical",
  Vandalism: "Low",
  Murder: "Critical",
  Kidnapping: "Critical",
};

export const getThreatLevel = (
  incidentType: string,
  reportsCount: number = 1
) => {

  let baseThreat = threatMap[incidentType] || "Low";

  // Escalate threat if many reports occur
  if (
    reportsCount >= 5 &&
    baseThreat === "Medium"
  ) {
    baseThreat = "High";
  }

  if (
    reportsCount >= 10 &&
    baseThreat === "High"
  ) {
    baseThreat = "Critical";
  }

  return baseThreat;
};