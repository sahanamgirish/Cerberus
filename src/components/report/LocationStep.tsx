"use client";

import { useState } from "react";
import { ReportFormData } from "./types";
import { BENGALURU_LOCALITIES } from "./constants";
import { geocodeLocation } from "@/services/geocode";
import { locationCoordinates } from "@/lib/locationCoordinates";
import { MapPin } from "lucide-react";

interface LocationStepProps {
  formData: ReportFormData;
  setFormData: React.Dispatch<React.SetStateAction<ReportFormData>>;
  errors?: Record<string, string>;
}

export default function LocationStep({ formData, setFormData, errors = {} }: LocationStepProps) {
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [geocodeMsg, setGeocodeMsg] = useState("");

  const handleResolveCoordinates = async () => {
    const fullQuery = `${formData.location}, ${formData.locality}, Bangalore`;
    setIsGeocoding(true);
    setGeocodeMsg("Resolving coordinates via OpenStreetMap...");

    const coords = await geocodeLocation(fullQuery);
    setIsGeocoding(false);

    if (coords) {
      setFormData((prev) => ({
        ...prev,
        latitude: coords.latitude,
        longitude: coords.longitude,
      }));
      setGeocodeMsg(`Resolved: [${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}]`);
    } else {
      // Check fallback dictionary
      const fallback = locationCoordinates[formData.locality];
      if (fallback) {
        setFormData((prev) => ({
          ...prev,
          latitude: fallback.latitude,
          longitude: fallback.longitude,
        }));
        setGeocodeMsg(`Using locality centroid for ${formData.locality}`);
      } else {
        setGeocodeMsg("Could not pinpoint exact GPS coordinates. Using Bengaluru center centroid.");
        setFormData((prev) => ({
          ...prev,
          latitude: 12.9716,
          longitude: 77.5946,
        }));
      }
    }
  };

  const handleLocalityChange = (loc: string) => {
    setFormData((prev) => ({
      ...prev,
      locality: loc,
      location: prev.location || loc,
    }));

    const preset = locationCoordinates[loc];
    if (preset) {
      setFormData((prev) => ({
        ...prev,
        latitude: preset.latitude,
        longitude: preset.longitude,
      }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-white mb-1">
          Step 2: Geographic Location
        </h3>
        <p className="text-xs sm:text-sm text-gray-400">
          Specify where the incident took place. Street names are preserved, but exact residential numbers are obscured for reporter privacy.
        </p>
      </div>

      {/* Locality Selector */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
          Neighbourhood / Locality <span className="text-red-400">*</span>
        </label>
        <select
          value={formData.locality}
          onChange={(e) => handleLocalityChange(e.target.value)}
          className={`w-full bg-zinc-900 border rounded-xl px-4 py-3 text-sm text-white outline-none transition ${
            errors.locality ? "border-red-500" : "border-white/10 focus:border-red-500"
          }`}
        >
          <option value="">-- Select Locality in Bengaluru --</option>
          {BENGALURU_LOCALITIES.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
        {errors.locality && (
          <p className="text-xs text-red-400 mt-1">{errors.locality}</p>
        )}
      </div>

      {/* Street / Area Details */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
          Specific Street / Area Description <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          placeholder="e.g. 100 Feet Road, near Sony World Signal"
          value={formData.location}
          onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
          className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition ${
            errors.location ? "border-red-500 ring-1 ring-red-500/50" : "border-white/10 focus:border-red-500"
          }`}
        />
        {errors.location && (
          <p className="text-xs text-red-400 mt-1">{errors.location}</p>
        )}
      </div>

      {/* Landmark */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
          Prominent Landmark (Optional)
        </label>
        <input
          type="text"
          placeholder="e.g. Opposite Metro Pillar 142, near Apollo Pharmacy"
          value={formData.landmark}
          onChange={(e) => setFormData((prev) => ({ ...prev, landmark: e.target.value }))}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-red-500 transition"
        />
      </div>

      {/* Coordinates Resolver Box */}
      <div className="backdrop-blur-md bg-white/[0.03] border border-white/10 rounded-2xl p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-gray-300 block">
              Spatial Coordinates:
            </span>
            <span className="text-xs text-cyan-300 font-mono">
              {formData.latitude && formData.longitude
                ? `Latitude: ${formData.latitude.toFixed(4)}, Longitude: ${formData.longitude.toFixed(4)}`
                : "Coordinates pending resolution"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleResolveCoordinates}
            disabled={isGeocoding || !formData.location}
            className="text-xs px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-medium transition disabled:opacity-40 shrink-0 flex items-center gap-1.5"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{isGeocoding ? "Resolving..." : "Auto-Detect Coordinates"}</span>
          </button>
        </div>

        {geocodeMsg && (
          <p className="text-[11px] text-gray-400 mt-2 font-mono">
            {geocodeMsg}
          </p>
        )}
      </div>
    </div>
  );
}