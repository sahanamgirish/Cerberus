"use client";

import { useState } from "react";
import Link from "next/link";
import { verifyIncident } from "@/firebase/firestore";
import { auth } from "@/firebase/auth";
import { IncidentSourceType, ThreatLevel } from "@/types/incident";
import {
  MapPin,
  ExternalLink,
  Check,
  ShieldCheck,
  Newspaper,
  MessageSquare,
  AlertCircle,
} from "lucide-react";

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
  locationPrecision?: string;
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
  locationPrecision,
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

  // Backward-compatible source determination:
  // Community reports may lack primarySourceType; check publisherName/articleUrl, else community
  const effectiveSourceType: IncidentSourceType =
    (primarySourceType as IncidentSourceType) ||
    (articleUrl || publisherName ? "news" : "community");

  const effectiveVerificationStatus = verificationStatus || "Unverified";
  const effectiveReportsCount = reportsCount || 1;

  // Source badge styling with dedicated source colors and Lucide icons (no emojis)
  const sourceBadgeConfig = {
    official: {
      label: "Official",
      Icon: ShieldCheck,
      className: "bg-slate-100/15 text-slate-100 border-slate-200/30",
    },
    news: {
      label: publisherName ? `News: ${publisherName}` : "News Report",
      Icon: Newspaper,
      className: "bg-violet-500/15 text-violet-300 border-violet-500/30",
    },
    community: {
      label: "Community",
      Icon: MessageSquare,
      className: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    },
  }[effectiveSourceType] || {
    label: "Community",
    Icon: MessageSquare,
    className: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  };

  // Threat level badge styling (strictly independent of source colors)
  const threatBadgeConfig = {
    Critical: "bg-red-500/20 text-red-400 border-red-500/40",
    High: "bg-orange-500/20 text-orange-400 border-orange-500/40",
    Medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/40",
    Low: "bg-green-500/20 text-green-400 border-green-500/40",
  }[threatLevel] || "bg-blue-500/20 text-blue-400 border-blue-500/40";

  const isApproximate = locationPrecision === "CITY";
  const SourceIcon = sourceBadgeConfig.Icon;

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
        {/* Top Badges Row: consistent min-height for uniform title baseline across cards in the row */}
        <div className="flex items-start justify-between gap-2.5 min-h-[52px] sm:min-h-[56px] mb-3">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0 flex-1">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border max-w-[200px] sm:max-w-[240px] truncate shrink-0 ${sourceBadgeConfig.className}`}
              title={sourceBadgeConfig.label}
            >
              <SourceIcon className="w-3 h-3 shrink-0" />
              <span className="truncate">{sourceBadgeConfig.label}</span>
            </span>

            {isApproximate && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-amber-500/15 text-amber-300 border-amber-500/30 shrink-0"
                title="Approximate city-level centroid coordinates"
              >
                <AlertCircle className="w-2.5 h-2.5" />
                <span>Approximate Location</span>
              </span>
            )}

            <span className="text-xs text-gray-400 truncate shrink-0">
              {incidentType}
            </span>
          </div>

          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border shrink-0 self-start ${threatBadgeConfig}`}
          >
            {threatLevel}
          </span>
        </div>

        {/* Title: consistent height container so metadata lines up horizontally */}
        <Link href={`/incident/${id}`} className="group block min-h-[3.25rem] sm:min-h-[3.5rem] flex items-start">
          <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-red-400 transition-colors leading-snug line-clamp-2">
            {title}
          </h3>
        </Link>

        {/* Location & Time */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-2">
          <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span className="truncate">{location}</span>
          <span className="shrink-0">•</span>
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
      <div className="mt-5 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 text-xs shrink-0">
          <span
            className={`font-medium ${
              effectiveVerificationStatus === "Verified" || effectiveVerificationStatus === "Officially-Confirmed"
                ? "text-green-400"
                : effectiveVerificationStatus === "Corroborated"
                ? "text-cyan-400"
                : effectiveVerificationStatus === "News-Reported"
                ? "text-violet-400"
                : "text-amber-400"
            }`}
          >
            {effectiveVerificationStatus}
          </span>
          <span className="text-gray-500">•</span>
          <span className="text-gray-400 whitespace-nowrap">
            {effectiveReportsCount} {effectiveReportsCount === 1 ? "report" : "reports"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          {articleUrl && (
            <a
              href={articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs px-2.5 py-1.5 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 text-violet-300 border border-violet-500/25 transition-all whitespace-nowrap inline-flex items-center gap-1 shrink-0"
              title="Read original source"
            >
              <span>Source</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}

          <button
            onClick={handleVerify}
            disabled={isVerifying || verifiedState}
            className={`text-xs px-2.5 py-1.5 rounded-xl border transition-all whitespace-nowrap shrink-0 flex items-center gap-1 ${
              verifiedState
                ? "bg-green-500/20 text-green-300 border-green-500/40"
                : "bg-white/5 hover:bg-white/10 text-gray-200 border-white/10"
            }`}
          >
            {verifiedState ? (
              <>
                <Check className="w-3 h-3" />
                <span>Confirmed</span>
              </>
            ) : isVerifying ? (
              "Saving..."
            ) : (
              "Confirm"
            )}
          </button>

          {latitude && longitude && (
            <button
              onClick={() => {
                const isRegional =
                  locationPrecision === "CITY" ||
                  latitude < 12.7 ||
                  latitude > 13.3 ||
                  longitude < 77.3 ||
                  longitude > 77.9;

                const targetScope = isRegional ? "karnataka" : "bengaluru";

                window.dispatchEvent(
                  new CustomEvent("focusIncident", {
                    detail: {
                      id,
                      latitude,
                      longitude,
                      locationPrecision,
                      location,
                      scope: targetScope,
                    },
                  })
                );
                document.getElementById("live-map")?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }}
              className="text-xs px-2.5 py-1.5 rounded-xl bg-[#112240] text-cyan-200 border border-cyan-500/30 hover:bg-[#17315c] transition-all whitespace-nowrap shrink-0 flex items-center gap-1"
              title={isApproximate ? "Focus approximate city location on map" : "Focus location on map"}
            >
              <MapPin className="w-3 h-3" />
              <span>Map</span>
            </button>
          )}

          <Link
            href={`/incident/${id}`}
            className="text-xs px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium transition whitespace-nowrap shrink-0"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
