import { ReportFormData, StepValidation } from "./types";

export function validateStep1(data: ReportFormData): StepValidation {
  const errors: Record<string, string> = {};

  if (!data.title.trim()) {
    errors.title = "Incident title is required.";
  } else if (data.title.trim().length < 5) {
    errors.title = "Title must be at least 5 characters.";
  }

  if (!data.incidentType) {
    errors.incidentType = "Please select an incident category.";
  }

  if (!data.description.trim()) {
    errors.description = "Detailed incident description is required.";
  } else if (data.description.trim().length < 15) {
    errors.description = "Please provide more details (at least 15 characters).";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateStep2(data: ReportFormData): StepValidation {
  const errors: Record<string, string> = {};

  if (!data.location.trim()) {
    errors.location = "Incident location/street is required.";
  }

  if (!data.locality.trim()) {
    errors.locality = "Please specify the neighbourhood or locality.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateStep3(data: ReportFormData): StepValidation {
  const errors: Record<string, string> = {};

  if (!data.incidentDate) {
    errors.incidentDate = "Please specify approximate date and time of incident.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
