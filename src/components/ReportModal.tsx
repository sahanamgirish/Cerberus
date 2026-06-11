"use client";

import { useState } from "react";
import { createIncident } from "@/firebase/firestore";
import { geocodeLocation } from "@/services/geocode";
import { getThreatLevel } from "@/lib/threatLevel";

export default function ReportModal() {

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [incidentType, setIncidentType] = useState("Theft");

  const handleSubmit = async () => {

    if (!title || !location) {
      alert("Please fill all fields");
      return;
    }

    const coordinates = await geocodeLocation(location);

    const threatLevel = getThreatLevel(incidentType);

    await createIncident({
      title,
      incidentType,
      location,
      threatLevel,
      verificationStatus: "Unverified",
      reportsCount: 1,

      latitude: coordinates?.latitude || null,
      longitude: coordinates?.longitude || null,
    });

    alert("Incident reported successfully!");

    setTitle("");
    setLocation("");
    setIncidentType("Theft");
  };

  return (
    <section
      id="report-section"
      className="min-h-[85vh] flex items-center justify-center px-6 py-20"
    >
      <div className="max-w-2xl mx-auto backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8">

        <h2 className="text-4xl font-bold mb-8">
          Report Incident
        </h2>

        <div className="space-y-6">

          <input
            type="text"
            placeholder="Incident title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 outline-none focus:border-red-500"
          />

          <input
            type="text"
            placeholder="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 outline-none focus:border-red-500"
          />

          <div className="relative">

            <select
              value={incidentType}
              onChange={(e) => setIncidentType(e.target.value)}
              className="
    w-full
    appearance-none
    bg-zinc-950/80
    border border-white/10
    rounded-2xl
    px-5 py-4
    text-white
    outline-none
    focus:border-red-500
    focus:ring-2
    focus:ring-red-500/20
    transition
    backdrop-blur-xl
    "
            >
              <option>Theft</option>
              <option>Assault</option>
              <option>Harassment</option>
              <option>Accident</option>
              <option>Suspicious Activity</option>
              <option>Missing Person</option>
              <option>Vandalism</option>
              <option>Murder</option>
              <option>Kidnapping</option>
            </select>

            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
              ▼
            </div>

          </div>


          <button
            onClick={handleSubmit}
            className="w-full bg-red-500 hover:bg-red-600 transition py-4 rounded-2xl font-bold"
          >
            Submit Report
          </button>

        </div>
      </div>
    </section>
  );
}