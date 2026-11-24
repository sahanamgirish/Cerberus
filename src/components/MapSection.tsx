"use client";

import { useEffect, useState } from "react";
import { Incident } from "@/types/incident";
import { subscribeToIncidents } from "@/firebase/firestore";
import IncidentMap from "./ClientOnlyMap";
import { Layers, Globe, MapPin } from "lucide-react";

export type MapScope = "bengaluru" | "karnataka";

export default function MapSection() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [activeScope, setActiveScope] = useState<MapScope>("bengaluru");

  useEffect(() => {
    const unsubscribe = subscribeToIncidents((liveIncidents) => {
      setIncidents(liveIncidents);
    });

    return () => unsubscribe();
  }, []);

  // Listen for focusIncident custom event to sync scope if targeting regional coordinates
  useEffect(() => {
    interface FocusEventDetail {
      id?: string;
      latitude?: number;
      longitude?: number;
      locationPrecision?: string;
      scope?: MapScope;
    }

    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<FocusEventDetail>;
      const { latitude, longitude, locationPrecision, scope } = customEvent.detail || {};

      if (!latitude || !longitude) return;

      if (scope) {
        setActiveScope(scope);
        return;
      }

      const isRegional =
        locationPrecision === "CITY" ||
        latitude < 12.7 ||
        latitude > 13.3 ||
        longitude < 77.3 ||
        longitude > 77.9;

      setActiveScope(isRegional ? "karnataka" : "bengaluru");
    };

    window.addEventListener("focusIncident", handler);
    return () => {
      window.removeEventListener("focusIncident", handler);
    };
  }, []);

  return (
    <section className="scroll-mt-20 px-4 sm:px-6 lg:px-10 py-8 max-w-7xl mx-auto w-full">
      <div id="live-map" className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-red-400 uppercase tracking-widest text-xs font-semibold">
              Geospatial Intelligence
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-white">
            Live Incident Map
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Scope Selector: Bengaluru Metro vs Karnataka Regional */}
          <div className="flex items-center gap-1 bg-white/[0.04] border border-white/10 rounded-2xl p-1 backdrop-blur-md">
            <button
              onClick={() => setActiveScope("bengaluru")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                activeScope === "bengaluru"
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/20"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Bengaluru Metro</span>
            </button>

            <button
              onClick={() => setActiveScope("karnataka")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                activeScope === "karnataka"
                  ? "bg-violet-500/20 text-violet-300 border border-violet-500/40 shadow-sm shadow-violet-500/20"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Karnataka Regional</span>
            </button>
          </div>

          {/* Clean Legend for Source Markers (No Emojis) */}
          <div className="flex items-center gap-3 text-xs bg-white/[0.04] border border-white/10 rounded-2xl px-4 py-2 self-start sm:self-auto backdrop-blur-md flex-wrap">
            <span className="text-gray-400 font-medium">Sources:</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4] shadow-sm shadow-[#06B6D4]/50" />
              <span className="text-gray-300 font-medium">Community</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A78BFA] shadow-sm shadow-[#A78BFA]/50" />
              <span className="text-gray-300 font-medium">News</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0] shadow-sm shadow-white/50" />
              <span className="text-gray-300 font-medium">Official</span>
            </div>
            <span className="text-gray-600 hidden sm:inline">|</span>
            <div className="flex items-center gap-1 text-gray-400 text-[11px] hidden sm:flex">
              <Layers className="w-3 h-3 text-gray-400" />
              <span>Auto-spiderfies on zoom</span>
            </div>
          </div>
        </div>
      </div>

      <IncidentMap
        incidents={incidents}
        activeScope={activeScope}
        onScopeChange={setActiveScope}
      />
    </section>
  );
}
