"use client";

import { useEffect, useState } from "react";

import IncidentCard from "./IncidentCard";

import { subscribeToIncidents } from "@/firebase/firestore";

import { Incident } from "@/types/incident";

import IncidentMap from "./IncidentMap";

import {
  doc,
  updateDoc,
  increment,
  getDoc,
} from "firebase/firestore";

export default function IncidentFeed() {

  const [incidents, setIncidents] = useState<Incident[]>([]);

  const [activeFilter, setActiveFilter] =
    useState("All");

  const filteredIncidents =
    activeFilter === "All"
      ? incidents
      : incidents.filter(
        (incident) =>
          incident.threatLevel === activeFilter
      );

  useEffect(() => {

    const unsubscribe = subscribeToIncidents(
      (liveIncidents) => {
        setIncidents(liveIncidents);
      }
    );

    return () => unsubscribe();

  }, []);

  return (
    <section className="px-6 pb-24 max-w-7xl mx-auto">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">

        <h2 className="text-3xl sm:text-4xl font-bold">
          Live Incident Feed
        </h2>

        <button className="text-red-400 hover:text-red-300 transition">
          Live Updates ●
        </button>

      </div>

      <div className="flex flex-wrap gap-3 mb-8 overflow-x-auto pb-2">

        {["All", "Critical", "High", "Medium", "Low"].map(
          (level) => (
            <button
              key={level}
              onClick={() => setActiveFilter(level)}
              className={`px-5 py-2 rounded-2xl border transition-all duration-300

${activeFilter === level
                  ? level === "All"
                    ? "bg-[#112240] border-cyan-400/40 text-cyan-200"
                    : level === "Critical"
                      ? "bg-red-500/15 border-red-500/40 text-red-300"
                      : level === "High"
                        ? "bg-orange-500/15 border-orange-500/40 text-orange-300"
                        : level === "Medium"
                          ? "bg-yellow-500/15 border-yellow-500/40 text-yellow-300"
                          : "bg-green-500/15 border-green-500/40 text-green-300"

                  : level === "Critical"
                    ? "bg-white/5 border-white/10 text-gray-400 hover:border-red-500/40 hover:text-red-300"

                    : level === "High"
                      ? "bg-white/5 border-white/10 text-gray-400 hover:border-orange-500/40 hover:text-orange-300"

                      : level === "Medium"
                        ? "bg-white/5 border-white/10 text-gray-400 hover:border-yellow-500/40 hover:text-yellow-300"

                        : level === "Low"
                          ? "bg-white/5 border-white/10 text-gray-400 hover:border-green-500/40 hover:text-green-300"

                          : "bg-white/5 border-white/10 text-gray-400 hover:border-cyan-400/40 hover:text-cyan-200"
                }`}
            >
              {level}
            </button>
          )
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">



        {filteredIncidents.length > 0 ? (

          filteredIncidents.map((incident) => (
            <IncidentCard

              key={incident.id}

              id={incident.id}

              title={incident.title}

              location={incident.location}

              threatLevel={incident.threatLevel}

              latitude={incident.latitude}

              longitude={incident.longitude}

              incidentType={incident.incidentType}

              verificationStatus={incident.verificationStatus}

              reportsCount={incident.reportsCount}

            />
          ))

        ) : (

          <div className="col-span-full">

            <div className="backdrop-blur-xl bg-black/40 border border-white/10 rounded-[28px] p-12 text-center min-h-[320px] flex flex-col items-center justify-center">

              <div className="relative w-20 h-20 mb-6 flex items-center justify-center">

                <div className="absolute inset-0 rounded-full bg-orange-500/10 animate-ping"></div>

                <div className="relative w-6 h-6 rounded-full bg-orange-500 shadow-[0_0_20px_rgba(239,68,68,0.8)]"></div>

              </div>

              <h3 className="text-2xl font-bold text-white">
                No {activeFilter} Incidents
              </h3>

              <p className="text-gray-400 mt-4 max-w-md">
                No Threat Incidents Reported in your selected filter category.

                Your area currently has no reported
                high-severity incidents.

                Stay alert. Stay safe.
              </p>

            </div>

          </div>

        )}
      </div>

    </section>
  );
}

