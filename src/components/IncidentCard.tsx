"use client";

import { useState } from "react";
import Link from "next/link";
import { verifyIncident } from "@/firebase/firestore";
import { auth } from "@/firebase/auth";
import { IncidentSourceType, ThreatLevel } from "@/types/incident";

interface IncidentCardProps {
  id: string;
  title: string;
  description?: string;
  location: string;
  threatLevel: ThreatLevel | string;
  incidentType: string;
  verificationStatus: string;
  reportsCount: number;
  primarySourceType?: IncidentSourceType | string;
  publisherName?: string;
  articleUrl?: string;
  createdAt?: { toDate?: () => Date } | Date | string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export default function IncidentCard({
  id,
  title,
  description,
  location,
  threatLevel = "Medium",
  incidentType,
  verificationStatus,
  reportsCount,
  primarySourceType = "community",
  publisherName,
  articleUrl,
  createdAt,
  latitude,
  longitude,
}: IncidentCardProps) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedState, setVerifiedState] = useState(false);

  const handleVerify = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentUser = auth.currentUser;
    if (!currentUser) {
      alert("Please sign in to verify or corroborate this incident.");
      return;
    }

    setIsVerifying(true);
    const result = await verifyIncident(id, currentUser.uid);
    setIsVerifying(false);

    if (result.alreadyVerified) {
      alert("You have already confirmed this incident.");
    } else if (result.success) {
      setVerifiedState(true);
    }
  };

  let formattedDate = "Recently reported";
  if (
    typeof createdAt === "object" &&
    createdAt !== null &&
    "toDate" in createdAt &&
    typeof (createdAt as { toDate: () => Date }).toDate === "function"
  ) {
    formattedDate = (createdAt as { toDate: () => Date }).toDate().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } else if (createdAt instanceof Date) {
    formattedDate = createdAt.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } else if (typeof createdAt === "string") {
    formattedDate = createdAt;
  }

  // Source badge styling
  const sourceBadgeConfig = {
    official: {
      label: "Official",
      className: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    },
    news: {
      label: publisherName ? `News: ${publisherName}` : "News Report",
      className: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    },
    community: {
      label: "Community",
      className: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    },
  }[primarySourceType as "official" | "news" | "community"] || {
    label: "Community",
    className: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  };

  // Threat level badge styling
  const threatBadgeConfig = {
    Critical: "bg-red-500/20 text-red-400 border-red-500/40",
    High: "bg-orange-500/20 text-orange-400 border-orange-500/40",
    Medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/40",
    Low: "bg-green-500/20 text-green-400 border-green-500/40",
  }[threatLevel] || "bg-blue-500/20 text-blue-400 border-blue-500/40";

  return (
    <div
      className={`backdrop-blur-xl bg-black/50 border rounded-2xl p-5 sm:p-6 flex flex-col justify-between
      transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl
      ${
        threatLevel === "Critical"
          ? "border-red-500/30 hover:border-red-500/60 hover:shadow-red-500/10"
          : threatLevel === "High"
          ? "border-orange-500/30 hover:border-orange-500/60 hover:shadow-orange-500/10"
          : threatLevel === "Medium"
          ? "border-yellow-500/30 hover:border-yellow-500/60 hover:shadow-yellow-500/10"
          : "border-green-500/30 hover:border-green-500/60 hover:shadow-green-500/10"
      }`}
    >
      <div>
        {/* Top Badges Row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${sourceBadgeConfig.className}`}
            >
              {sourceBadgeConfig.label}
            </span>
            <span className="text-xs text-gray-400">
              {incidentType}
            </span>
          </div>

          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${threatBadgeConfig}`}
          >
            {threatLevel}
          </span>
        </div>

        {/* Title */}
        <Link href={`/incident/${id}`} className="group block">
          <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-red-400 transition-colors leading-snug line-clamp-2">
            {title}
          </h3>
        </Link>

        {/* Location & Time */}
        <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
          <span className="truncate">📍 {location}</span>
          <span>•</span>
          <span className="shrink-0">{formattedDate}</span>
        </div>

        {/* Description snippet if available */}
        {description && (
          <p className="text-xs sm:text-sm text-gray-300 mt-3 line-clamp-2 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {/* Footer Details & Action Bar */}
      <div className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`font-medium ${
              verificationStatus === "Verified" || verificationStatus === "Officially-Confirmed"
                ? "text-green-400"
                : verificationStatus === "Corroborated"
                ? "text-cyan-400"
                : "text-amber-400"
            }`}
          >
            {verificationStatus}
          </span>
          <span className="text-gray-500">•</span>
          <span className="text-gray-400">
            {reportsCount} {reportsCount === 1 ? "report" : "reports"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {articleUrl && (
            <a
              href={articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 transition"
              title="Read original source"
            >
              Source ↗
            </a>
          )}

          <button
            onClick={handleVerify}
            disabled={isVerifying || verifiedState}
            className={`text-xs px-3 py-1.5 rounded-xl border transition-all ${
              verifiedState
                ? "bg-green-500/20 text-green-300 border-green-500/40"
                : "bg-white/5 hover:bg-white/10 text-gray-200 border-white/10"
            }`}
          >
            {verifiedState ? "Confirmed ✓" : isVerifying ? "Saving..." : "Confirm"}
          </button>

          {latitude && longitude && (
            <button
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("focusIncident", {
                    detail: { latitude, longitude },
                  })
                );
                document.getElementById("live-map")?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }}
              className="text-xs px-3 py-1.5 rounded-xl bg-[#112240] text-cyan-200 border border-cyan-500/30 hover:bg-[#17315c] transition-all"
              title="Show on Map"
            >
              Map 📍
            </button>
          )}

          <Link
            href={`/incident/${id}`}
            className="text-xs px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium transition"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}