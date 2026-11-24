export interface ReportFormData {
  title: string;
  incidentType: string;
  description: string;
  location: string;
  locality: string;
  landmark: string;
  latitude: number | null;
  longitude: number | null;
  incidentDate: string;
  injured: boolean;
  anonymous: boolean;
  evidenceFiles: File[];
  evidenceUrls: string[];
}

export interface StepValidation {
  isValid: boolean;
  errors: Record<string, string>;
}
