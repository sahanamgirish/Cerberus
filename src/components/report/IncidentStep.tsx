"use client";

import { INCIDENT_CATEGORIES } from "./constants";
import { ReportFormData } from "./types";

interface IncidentStepProps {
  formData: ReportFormData;
  setFormData: React.Dispatch<React.SetStateAction<ReportFormData>>;
  errors?: Record<string, string>;
}

export default function IncidentStep({ formData, setFormData, errors = {} }: IncidentStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-white mb-1">
          Step 1: Incident Information
        </h3>
        <p className="text-xs sm:text-sm text-gray-400">
          Provide factual, accurate information regarding what occurred.
        </p>
      </div>

      {/* Title */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
          Incident Title <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          placeholder="e.g. Motorcycle theft near 80 Feet Road"
          value={formData.title}
          onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
          className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition ${
            errors.title ? "border-red-500 ring-1 ring-red-500/50" : "border-white/10 focus:border-red-500"
          }`}
        />
        {errors.title && (
          <p className="text-xs text-red-400 mt-1">{errors.title}</p>
        )}
      </div>

      {/* Incident Category */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
          Incident Category <span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {INCIDENT_CATEGORIES.map((cat) => {
            const isSelected = formData.incidentType === cat;
            return (
              <button
                type="button"
                key={cat}
                onClick={() => setFormData((prev) => ({ ...prev, incidentType: cat }))}
                className={`py-2 px-3 rounded-xl text-xs font-medium border text-left transition ${
                  isSelected
                    ? "bg-red-500/20 text-red-300 border-red-500/60 shadow-sm shadow-red-500/20"
                    : "bg-white/[0.03] text-gray-400 border-white/10 hover:border-white/20 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
        {errors.incidentType && (
          <p className="text-xs text-red-400 mt-1">{errors.incidentType}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
          Detailed Description <span className="text-red-400">*</span>
        </label>
        <textarea
          rows={4}
          placeholder="Describe what happened, any visible vehicle details, suspect descriptions, direction of movement, etc. Avoid sensationalism or personal doxxing."
          value={formData.description}
          onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
          className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition resize-none ${
            errors.description ? "border-red-500 ring-1 ring-red-500/50" : "border-white/10 focus:border-red-500"
          }`}
        />
        <div className="flex justify-between items-center text-[11px] text-gray-500 mt-1">
          <span>Minimum 15 characters</span>
          <span>{formData.description.length} chars</span>
        </div>
        {errors.description && (
          <p className="text-xs text-red-400 mt-0.5">{errors.description}</p>
        )}
      </div>
    </div>
  );
}