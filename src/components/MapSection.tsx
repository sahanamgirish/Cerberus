"use client";

import { useEffect, useState } from "react";
import { Incident } from "@/types/incident";
import { subscribeToIncidents } from "@/firebase/firestore";
import IncidentMap from "./ClientOnlyMap";

export default function MapSection() {
  const [incidents, setIncidents] = useState<Incident[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToIncidents((liveIncidents) => {
      setIncidents(liveIncidents);
    });

    return () => unsubscribe();
  }, []);

  return (
    <section className="scroll-mt-20 px-4 sm:px-6 lg:px-10 py-8 max-w-7xl mx-auto w-full">
      <div id="live-map" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-red-400 uppercase tracking-widest text-xs font-semibold">
              Real-time Geospatial Intelligence
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-white">
            Live Incident Map
          </h2>
        </div>

        {/* Legend for Source Markers */}
        <div className="flex items-center gap-3 text-xs bg-white/[0.04] border border-white/10 rounded-2xl px-4 py-2 self-start sm:self-auto backdrop-blur-md">
          <span className="text-gray-400 font-medium">Sources:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span className="text-gray-300">Community</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="text-gray-300">News</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="text-gray-300">Official</span>
          </div>
        </div>
      </div>

      <IncidentMap incidents={incidents} />
    </section>
  );
}