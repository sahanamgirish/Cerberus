"use client";

import { ReportFormData } from "./types";
import { Shield } from "lucide-react";

interface ReviewStepProps {
  formData: ReportFormData;
  onEditStep: (stepNumber: number) => void;
}

export default function ReviewStep({ formData, onEditStep }: ReviewStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-white mb-1">
          Step 4: Review & Confirm Submission
        </h3>
        <p className="text-xs sm:text-sm text-gray-400">
          Carefully review all details before submitting. All reports enter the system as <b>Unverified</b> community reports until corroborated.
        </p>
      </div>

      <div className="space-y-4">
        {/* Incident Info Summary */}
        <div className="backdrop-blur-md bg-white/[0.03] border border-white/10 rounded-2xl p-5">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">
              1. Incident Details
            </span>
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="text-xs text-cyan-400 hover:text-cyan-300 transition"
            >
              Edit
            </button>
          </div>

          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-400 text-xs block">Title</span>
              <span className="font-semibold text-white">{formData.title}</span>
            </div>
            <div className="flex gap-4">
              <div>
                <span className="text-gray-400 text-xs block">Category</span>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 text-xs font-medium border border-red-500/40 mt-0.5">
                  {formData.incidentType}
                </span>
              </div>
            </div>
            <div>
              <span className="text-gray-400 text-xs block">Description</span>
              <p className="text-gray-300 text-xs sm:text-sm leading-relaxed mt-0.5">
                {formData.description}
              </p>
            </div>
          </div>
        </div>

        {/* Location Summary */}
        <div className="backdrop-blur-md bg-white/[0.03] border border-white/10 rounded-2xl p-5">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">
              2. Geographic Location
            </span>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="text-xs text-cyan-400 hover:text-cyan-300 transition"
            >
              Edit
            </button>
          </div>

          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-400 text-xs block">Neighbourhood / Locality</span>
              <span className="font-semibold text-white">{formData.locality}</span>
            </div>
            <div>
              <span className="text-gray-400 text-xs block">Street / Area</span>
              <span className="text-gray-300">{formData.location}</span>
            </div>
            {formData.landmark && (
              <div>
                <span className="text-gray-400 text-xs block">Nearest Landmark</span>
                <span className="text-gray-300">{formData.landmark}</span>
              </div>
            )}
            <div className="text-xs text-cyan-300 font-mono">
              Coordinates: [{formData.latitude?.toFixed(4) || "Auto"}, {formData.longitude?.toFixed(4) || "Auto"}]
            </div>
          </div>
        </div>

        {/* Evidence & Details Summary */}
        <div className="backdrop-blur-md bg-white/[0.03] border border-white/10 rounded-2xl p-5">
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">
              3. Evidence & Parameters
            </span>
            <button
              type="button"
              onClick={() => onEditStep(3)}
              className="text-xs text-cyan-400 hover:text-cyan-300 transition"
            >
              Edit
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div>
              <span className="text-gray-400 text-xs block">Occurrence Time</span>
              <span className="text-white font-medium">
                {formData.incidentDate ? new Date(formData.incidentDate).toLocaleString() : "Not specified"}
              </span>
            </div>

            <div>
              <span className="text-gray-400 text-xs block">Injuries / Casualties</span>
              <span className={formData.injured ? "text-red-400 font-semibold" : "text-gray-300"}>
                {formData.injured ? "Yes — Injuries Reported" : "None Reported"}
              </span>
            </div>

            <div>
              <span className="text-gray-400 text-xs block">Reporting Privacy</span>
              <span className={formData.anonymous ? "text-amber-400 font-semibold" : "text-gray-300"}>
                {formData.anonymous ? "Anonymous (Identity Hidden)" : "Attributed to Account"}
              </span>
            </div>

            <div>
              <span className="text-gray-400 text-xs block">Evidence Files Attached</span>
              <span className="text-white font-medium">
                {formData.evidenceUrls.length} attachment(s)
              </span>
            </div>
          </div>
        </div>

        {/* Anonymous Explanation Banner */}
        {formData.anonymous && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-start gap-2">
            <Shield className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <div>
              <b>Anonymous Submission Notice:</b> Your name, email, and Google profile photo will not be published. Only the factual incident narrative and location coordinates will be visible to the community.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}