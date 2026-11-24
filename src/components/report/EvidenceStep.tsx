"use client";

import { useState } from "react";
import { ReportFormData } from "./types";
import { validateEvidenceFile, uploadEvidenceFile } from "@/firebase/storage";
import { Camera, X } from "lucide-react";

interface EvidenceStepProps {
  formData: ReportFormData;
  setFormData: React.Dispatch<React.SetStateAction<ReportFormData>>;
  errors?: Record<string, string>;
}

export default function EvidenceStep({ formData, setFormData, errors = {} }: EvidenceStepProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");

  const handleFileSelection = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError("");
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const validation = validateEvidenceFile(file);

    if (!validation.valid) {
      setUploadError(validation.error || "File validation failed.");
      return;
    }

    // Add to local state
    setFormData((prev) => ({
      ...prev,
      evidenceFiles: [...prev.evidenceFiles, file],
    }));

    // Initiate upload to Firebase Storage
    setIsUploading(true);
    setUploadProgress(10);

    try {
      const downloadUrl = await uploadEvidenceFile(file, "draft-reports", (pct) => {
        setUploadProgress(pct);
      });

      setFormData((prev) => ({
        ...prev,
        evidenceUrls: [...prev.evidenceUrls, downloadUrl],
      }));
    } catch (err: unknown) {
      console.warn("Storage upload notice (continuing with local file reference):", err);
      // Even if cloud storage fails or offline, create a local preview URL
      const localUrl = URL.createObjectURL(file);
      setFormData((prev) => ({
        ...prev,
        evidenceUrls: [...prev.evidenceUrls, localUrl],
      }));
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const removeEvidence = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      evidenceFiles: prev.evidenceFiles.filter((_, i) => i !== index),
      evidenceUrls: prev.evidenceUrls.filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-white mb-1">
          Step 3: Evidence & Safety Information
        </h3>
        <p className="text-xs sm:text-sm text-gray-400">
          Upload optional photos/videos and indicate critical safety parameters.
        </p>
      </div>

      {/* Incident Date & Time */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
          Date & Time of Occurrence <span className="text-red-400">*</span>
        </label>
        <input
          type="datetime-local"
          value={formData.incidentDate}
          onChange={(e) => setFormData((prev) => ({ ...prev, incidentDate: e.target.value }))}
          className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-sm text-white outline-none transition ${
            errors.incidentDate ? "border-red-500 ring-1 ring-red-500/50" : "border-white/10 focus:border-red-500"
          }`}
        />
        {errors.incidentDate && (
          <p className="text-xs text-red-400 mt-1">{errors.incidentDate}</p>
        )}
      </div>

      {/* Two Essential Safety Checkboxes */}
      <div className="backdrop-blur-md bg-white/[0.03] border border-white/10 rounded-2xl p-5 space-y-4">
        {/* Injured Checkbox */}
        <label className="flex items-start gap-3.5 cursor-pointer group">
          <input
            type="checkbox"
            checked={formData.injured}
            onChange={(e) => setFormData((prev) => ({ ...prev, injured: e.target.checked }))}
            className="w-4 h-4 mt-0.5 rounded accent-red-500 cursor-pointer"
          />
          <div>
            <span className="text-sm font-semibold text-white group-hover:text-red-400 transition-colors">
              Someone was injured or requires medical attention
            </span>
            <p className="text-xs text-gray-400 mt-0.5">
              Check this if there were visible bodily injuries or casualties at the scene.
            </p>
          </div>
        </label>

        {/* Anonymous Checkbox */}
        <label className="flex items-start gap-3.5 cursor-pointer group">
          <input
            type="checkbox"
            checked={formData.anonymous}
            onChange={(e) => setFormData((prev) => ({ ...prev, anonymous: e.target.checked }))}
            className="w-4 h-4 mt-0.5 rounded accent-red-500 cursor-pointer"
          />
          <div>
            <span className="text-sm font-semibold text-white group-hover:text-red-400 transition-colors">
              Submit report anonymously
            </span>
            <p className="text-xs text-gray-400 mt-0.5">
              Your Google username and profile picture will NOT be attached to the public report.
            </p>
          </div>
        </label>
      </div>

      {/* Evidence Attachments Upload */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
          Evidence Photos / Videos (Optional)
        </label>

        <div className="border-2 border-dashed border-white/15 rounded-2xl p-6 text-center hover:border-red-500/40 transition">
          <input
            type="file"
            id="evidence-upload"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
            onChange={handleFileSelection}
            disabled={isUploading}
            className="hidden"
          />
          <label htmlFor="evidence-upload" className="cursor-pointer flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-2">
              <Camera className="w-5 h-5 text-gray-300" />
            </div>
            <span className="text-sm font-semibold text-white hover:text-red-400 transition">
              {isUploading ? "Uploading..." : "Click to select photo or video"}
            </span>
            <span className="text-xs text-gray-500 mt-1">
              Supports JPG, PNG, WEBP, MP4 up to 10MB
            </span>
          </label>
        </div>

        {uploadProgress > 0 && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Uploading evidence...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-red-500 transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {uploadError && (
          <p className="text-xs text-red-400 mt-2">{uploadError}</p>
        )}

        {/* Selected Evidence Previews */}
        {formData.evidenceUrls.length > 0 && (
          <div className="mt-4">
            <span className="text-xs font-medium text-gray-400 block mb-2">
              Attached Evidence ({formData.evidenceUrls.length}):
            </span>
            <div className="flex flex-wrap gap-3">
              {formData.evidenceUrls.map((url, idx) => (
                <div key={idx} className="relative group w-20 h-20 rounded-xl overflow-hidden border border-white/20">
                  <img
                    src={url}
                    alt={`Evidence preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeEvidence(idx)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow"
                    title="Remove attachment"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}