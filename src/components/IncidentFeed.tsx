"use client";

import { useEffect, useState, useMemo } from "react";
import IncidentCard from "./IncidentCard";
import { subscribeToIncidents } from "@/firebase/firestore";
import { Incident } from "@/types/incident";
import { X } from "lucide-react";

const threatOrder: Record<string, number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

export default function IncidentFeed() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"recent" | "severity" | "corroboration">("recent");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToIncidents((liveIncidents) => {
      setIncidents(liveIncidents);
    });

    return () => unsubscribe();
  }, []);

  const filteredAndSortedIncidents = useMemo(() => {
    return incidents
      .filter((incident) => {
        // Query search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = incident.title?.toLowerCase().includes(q);
          const matchesLoc = incident.location?.toLowerCase().includes(q);
          const matchesType = incident.incidentType?.toLowerCase().includes(q);
          if (!matchesTitle && !matchesLoc && !matchesType) return false;
        }

        // Active filter pill
        if (activeFilter === "All") return true;
        const effectiveSourceType =
          incident.primarySourceType ||
          (incident.articleUrl || incident.publisherName ? "news" : "community");
        if (activeFilter === "Community") return effectiveSourceType === "community";
        if (activeFilter === "News") return effectiveSourceType === "news";
        if (activeFilter === "Official") return effectiveSourceType === "official";
        return incident.threatLevel === activeFilter;
      })
      .sort((a, b) => {
        if (sortBy === "severity") {
          const scoreA = threatOrder[a.threatLevel] || 0;
          const scoreB = threatOrder[b.threatLevel] || 0;
          if (scoreB !== scoreA) return scoreB - scoreA;
        }
        if (sortBy === "corroboration") {
          return (b.reportsCount || 1) - (a.reportsCount || 1);
        }
        // default: recent
        const getMs = (val: unknown): number => {
          if (!val) return 0;
          if (typeof val === "object" && val !== null && "toDate" in val && typeof (val as { toDate: () => Date }).toDate === "function") {
            return (val as { toDate: () => Date }).toDate().getTime();
          }
          if (val instanceof Date) return val.getTime();
          if (typeof val === "string" || typeof val === "number") return new Date(val).getTime() || 0;
          return 0;
        };
        const timeA = getMs(a.createdAt);
        const timeB = getMs(b.createdAt);
        return timeB - timeA;
      });
  }, [incidents, activeFilter, sortBy, searchQuery]);

  // Clean filter tabs with zero emojis
  const filterTabs = [
    { id: "All", label: "All Incidents" },
    { id: "Critical", label: "Critical" },
    { id: "High", label: "High" },
    { id: "Medium", label: "Medium" },
    { id: "Low", label: "Low" },
    { id: "Community", label: "Community" },
    { id: "News", label: "News Intelligence" },
    { id: "Official", label: "Official Sources" },
  ];

  return (
    <section className="px-4 sm:px-6 pb-24 max-w-7xl mx-auto">
      {/* Feed Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Unified Incident Feed
            </h2>
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          </div>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Real-time multi-source intelligence: Community reports, news alerts, and official bulletins.
          </p>
        </div>

        {/* Search and Sort controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <input
              type="text"
              placeholder="Search location or type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-3.5 py-1.5 text-xs sm:text-sm text-white placeholder-gray-500 outline-none focus:border-red-500/60 w-48 sm:w-64 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "recent" | "severity" | "corroboration")}
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-gray-300 outline-none focus:border-red-500/60 transition"
          >
            <option value="recent" className="bg-gray-900 text-white">Sort: Most Recent</option>
            <option value="severity" className="bg-gray-900 text-white">Sort: Highest Threat</option>
            <option value="corroboration" className="bg-gray-900 text-white">Sort: Most Verified</option>
          </select>
        </div>
      </div>

      {/* Filter Tabs Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar">
        {filterTabs.map((tab) => {
          const isActive = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium border whitespace-nowrap transition-all duration-200 ${
                isActive
                  ? tab.id === "Critical"
                    ? "bg-red-500/20 text-red-300 border-red-500/40 shadow-sm shadow-red-500/20"
                    : tab.id === "High"
                    ? "bg-orange-500/20 text-orange-300 border-orange-500/40 shadow-sm shadow-orange-500/20"
                    : tab.id === "Medium"
                    ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/40"
                    : tab.id === "Low"
                    ? "bg-green-500/20 text-green-300 border-green-500/40"
                    : tab.id === "Official"
                    ? "bg-slate-100/20 text-slate-100 border-slate-200/40 shadow-sm shadow-white/10"
                    : tab.id === "News"
                    ? "bg-violet-500/20 text-violet-300 border-violet-500/40 shadow-sm shadow-violet-500/20"
                    : tab.id === "Community"
                    ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-sm shadow-cyan-500/20"
                    : "bg-white/15 text-white border-white/30"
                  : "bg-white/[0.03] text-gray-400 border-white/10 hover:border-white/20 hover:text-gray-200"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredAndSortedIncidents.length > 0 ? (
          filteredAndSortedIncidents.map((incident) => (
            <IncidentCard
              key={incident.id}
              id={incident.id}
              title={incident.title}
              description={incident.description}
              location={incident.location}
              threatLevel={incident.threatLevel}
              incidentType={incident.incidentType}
              verificationStatus={incident.verificationStatus}
              reportsCount={incident.reportsCount || 1}
              primarySourceType={incident.primarySourceType}
              publisherName={incident.publisherName}
              articleUrl={incident.articleUrl}
              latitude={incident.latitude}
              longitude={incident.longitude}
              locationPrecision={incident.locationPrecision}
              createdAt={incident.createdAt}
            />
          ))
        ) : (
          <div className="col-span-full">
            <div className="backdrop-blur-xl bg-white/[0.02] border border-white/10 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[260px]">
              <div className="relative w-12 h-12 mb-4 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-red-500/10 animate-ping" />
                <div className="relative w-4 h-4 rounded-full bg-red-500 shadow-md shadow-red-500/50" />
              </div>
              <h3 className="text-lg font-bold text-white">
                No incidents in &quot;{activeFilter}&quot;
              </h3>
              <p className="text-xs sm:text-sm text-gray-400 mt-2 max-w-sm">
                No active public safety incidents reported matching this filter.
                Stay vigilant and report any safety threats in your area.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
