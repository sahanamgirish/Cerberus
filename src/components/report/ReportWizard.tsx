"use client";

import { useState } from "react";
import Link from "next/link";
import { ReportFormData } from "./types";
import { validateStep1, validateStep2, validateStep3 } from "./validation";
import StepIndicator from "./StepIndicator";
import NavigationButtons from "./NavigationButtons";
import IncidentStep from "./IncidentStep";
import LocationStep from "./LocationStep";
import EvidenceStep from "./EvidenceStep";
import ReviewStep from "./ReviewStep";
import { createIncident } from "@/firebase/firestore";
import { geocodeLocation } from "@/services/geocode";
import { locationCoordinates } from "@/lib/locationCoordinates";

export default function ReportWizard() {
  const TOTAL_STEPS = 4;
  const [currentStep, setCurrentStep] = useState(1);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<{
    referenceId: string;
    incidentId: string;
  } | null>(null);

  const [formData, setFormData] = useState<ReportFormData>({
    title: "",
    incidentType: "Theft",
    description: "",
    location: "",
    locality: "",
    landmark: "",
    latitude: null,
    longitude: null,
    incidentDate: new Date().toISOString().slice(0, 16),
    injured: false,
    anonymous: false,
    evidenceFiles: [],
    evidenceUrls: [],
  });

  const handleNext = async () => {
    setStepErrors({});

    if (currentStep === 1) {
      const v = validateStep1(formData);
      if (!v.isValid) {
        setStepErrors(v.errors);
        return;
      }
    } else if (currentStep === 2) {
      const v = validateStep2(formData);
      if (!v.isValid) {
        setStepErrors(v.errors);
        return;
      }

      // If coordinates are still missing, attempt resolution
      if (!formData.latitude || !formData.longitude) {
        const query = `${formData.location}, ${formData.locality}, Bangalore`;
        const coords = await geocodeLocation(query);
        if (coords) {
          setFormData((prev) => ({
            ...prev,
            latitude: coords.latitude,
            longitude: coords.longitude,
          }));
        } else {
          const fallback = locationCoordinates[formData.locality] || {
            latitude: 12.9716,
            longitude: 77.5946,
          };
          setFormData((prev) => ({
            ...prev,
            latitude: fallback.latitude,
            longitude: fallback.longitude,
          }));
        }
      }
    } else if (currentStep === 3) {
      const v = validateStep3(formData);
      if (!v.isValid) {
        setStepErrors(v.errors);
        return;
      }
    }

    if (currentStep < TOTAL_STEPS) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    setStepErrors({});
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleEditStep = (stepNumber: number) => {
    setStepErrors({});
    setCurrentStep(stepNumber);
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const incidentId = await createIncident({
        title: formData.title,
        description: formData.description,
        incidentType: formData.incidentType,
        location: `${formData.location}, ${formData.locality}`,
        locality: formData.locality,
        landmark: formData.landmark || undefined,
        incidentDate: formData.incidentDate,
        latitude: formData.latitude || 12.9716,
        longitude: formData.longitude || 77.5946,
        locationPrecision: formData.landmark ? "EXACT" : "LOCALITY",
        injured: formData.injured,
        anonymous: formData.anonymous,
        mediaUrls: formData.evidenceUrls,
        primarySourceType: "community",
        verificationStatus: "Unverified",
        reportsCount: 1,
      });

      const refId = `CERB-${incidentId.slice(0, 8).toUpperCase()}`;
      setSubmissionSuccess({
        referenceId: refId,
        incidentId,
      });
    } catch (err) {
      console.error("Submission failed:", err);
      alert("Failed to submit incident to database. Please check your network and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success Confirmation Screen
  if (submissionSuccess) {
    return (
      <div className="max-w-2xl mx-auto backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl p-8 sm:p-12 text-center shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/40 text-green-400 flex items-center justify-center text-3xl mx-auto mb-6 shadow-lg shadow-green-500/20">
          ✓
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">
          Report Submitted Successfully
        </h2>

        <p className="text-gray-300 text-sm max-w-md mx-auto mb-6 leading-relaxed">
          Your public safety report has been recorded in the database. It is now visible on the live map and feed as an <b>Unverified</b> community report awaiting independent corroboration.
        </p>

        <div className="p-4 rounded-2xl bg-black/50 border border-white/10 max-w-sm mx-auto mb-8">
          <span className="text-xs text-gray-400 uppercase tracking-wider block">
            Unique Reference ID
          </span>
          <span className="text-lg font-mono font-bold text-cyan-400">
            {submissionSuccess.referenceId}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href={`/incident/${submissionSuccess.incidentId}`}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm transition"
          >
            View Incident Details →
          </Link>

          <Link
            href="/"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm transition shadow-md shadow-red-600/30"
          >
            Return to Live Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl">
      <StepIndicator currentStep={currentStep} totalSteps={TOTAL_STEPS} />

      <form onSubmit={(e) => e.preventDefault()}>
        {currentStep === 1 && (
          <IncidentStep
            formData={formData}
            setFormData={setFormData}
            errors={stepErrors}
          />
        )}

        {currentStep === 2 && (
          <LocationStep
            formData={formData}
            setFormData={setFormData}
            errors={stepErrors}
          />
        )}

        {currentStep === 3 && (
          <EvidenceStep
            formData={formData}
            setFormData={setFormData}
            errors={stepErrors}
          />
        )}

        {currentStep === 4 && (
          <ReviewStep
            formData={formData}
            onEditStep={handleEditStep}
          />
        )}

        <NavigationButtons
          currentStep={currentStep}
          totalSteps={TOTAL_STEPS}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </form>
    </div>
  );
}