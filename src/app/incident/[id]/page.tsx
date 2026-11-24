import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import IncidentMiniMap from "@/components/IncidentMiniMap";
import { getIncidentById, getIncidentSources } from "@/firebase/firestore";
import { calculateSeverity } from "@/lib/severityEngine";
import { calculateConfidence } from "@/lib/confidenceEngine";
import { IncidentSource, IncidentSourceType } from "@/types/incident";
import {
  MapPin,
  Clock,
  ExternalLink,
  ShieldCheck,
  Newspaper,
  MessageSquare,
  AlertTriangle,
  Check,
  Activity,
  FileText,
  Compass,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";

interface IncidentDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function IncidentDetailPage({ params }: IncidentDetailPageProps) {
  const { id } = await params;

  // Concurrent Firestore retrieval: run independent queries in parallel to eliminate sequential latency
  const [incident, rawSources] = await Promise.all([
    getIncidentById(id),
    getIncidentSources(id),
  ]);

  if (!incident) {
    notFound();
  }

  // Backward-compatible source determination:
  // Older community incidents do not have primarySourceType stored.
  // We identify news incidents by publisherName or articleUrl; otherwise strictly default to community.
  const effectiveSourceType: IncidentSourceType =
    incident.primarySourceType ||
    (incident.articleUrl || incident.publisherName ? "news" : "community");

  // Safe fallbacks for missing legacy fields
  const effectiveTitle = incident.title || "Incident Report";
  const effectiveLocation = incident.location || incident.locality || "Location recorded in dispatch";
  const effectiveThreatLevel = incident.threatLevel || "Medium";
  const effectiveVerificationStatus = incident.verificationStatus || "Unverified";
  const effectiveReportsCount = incident.reportsCount || 1;
  const effectivePrecision =
    incident.locationPrecision ||
    (incident.latitude && incident.longitude ? "LOCALITY" : "UNKNOWN");

  // Compute or format severity breakdown with safe fallbacks
  const severity = incident.severityScore || calculateSeverity({
    incidentType: incident.incidentType || "Other",
    hasInjuries: incident.injured,
    location: effectiveLocation,
    description: incident.description || "",
  });

  // Compute or format confidence breakdown with safe fallbacks
  const confidence = incident.confidenceScore || calculateConfidence({
    primarySourceType: effectiveSourceType,
    sourcesCount: rawSources.length || incident.sourcesCount || 1,
    distinctPublishersCount: rawSources.filter((s) => s.sourceType === "news").length,
    hasCoordinates: Boolean(incident.latitude && incident.longitude),
    locationPrecision: effectivePrecision,
    distinctUserVerificationsCount: effectiveReportsCount,
  });

  // Format primary date with safe handling of null/undefined
  let formattedDate = incident.incidentDate || "Recently recorded";
  if (
    typeof incident.createdAt === "object" &&
    incident.createdAt !== null &&
    "toDate" in incident.createdAt &&
    typeof (incident.createdAt as { toDate: () => Date }).toDate === "function"
  ) {
    const d = (incident.createdAt as { toDate: () => Date }).toDate();
    formattedDate = d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } else if (incident.createdAt instanceof Date) {
    formattedDate = incident.createdAt.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // Source badge configuration (clean Lucide line icons, zero emojis)
  const sourceBadgeConfig = {
    official: {
      label: "Official",
      Icon: ShieldCheck,
      className: "bg-slate-100/15 text-slate-100 border-slate-200/30",
    },
    news: {
      label: incident.publisherName ? `News: ${incident.publisherName}` : "News Report",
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

  // Threat badge configuration
  const threatBadgeConfig = {
    Critical: "bg-red-500/20 text-red-400 border-red-500/40",
    High: "bg-orange-500/20 text-orange-400 border-orange-500/40",
    Medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/40",
    Low: "bg-green-500/20 text-green-400 border-green-500/40",
  }[effectiveThreatLevel] || "bg-blue-500/20 text-blue-400 border-blue-500/40";

  // Verification badge configuration
  const verificationBadgeConfig: Record<string, string> = {
    "Officially-Confirmed": "bg-green-500/15 text-green-300 border-green-500/30",
    "Verified": "bg-green-500/15 text-green-300 border-green-500/30",
    "Corroborated": "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    "News-Reported": "bg-violet-500/15 text-violet-300 border-violet-500/30",
    "Community-Reported": "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    "Moderation-Reviewed": "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    "Disputed": "bg-red-500/15 text-red-300 border-red-500/30",
    "Unverified": "bg-amber-500/15 text-amber-300 border-amber-500/30",
  };
  const currentVerificationBadge =
    verificationBadgeConfig[effectiveVerificationStatus] || "bg-white/10 text-gray-300 border-white/20";

  // Build chronological timeline events
  interface TimelineItem {
    id: string;
    timestamp: string;
    title: string;
    description: string;
    sourceType: "news" | "official" | "community" | "corroboration";
  }

  const timelineItems: TimelineItem[] = [];

  // 1. Initial Intake Event (safely calls toUpperCase on normalized effectiveSourceType)
  timelineItems.push({
    id: "initial-intake",
    timestamp: formattedDate,
    title: `Initial Intake: ${effectiveSourceType.toUpperCase()} Report`,
    description:
      effectiveSourceType === "news"
        ? `Original dispatch published by ${incident.publisherName || "News Provider"} and ingested via automated news intelligence pipeline.`
        : effectiveSourceType === "official"
        ? "Official safety bulletin published by civic administrative or emergency response authorities."
        : "Eyewitness community incident report submitted directly via Cerberus field reporting interface.",
    sourceType: effectiveSourceType,
  });

  // 2. Corroborating Sources
  rawSources.forEach((src: IncidentSource, idx: number) => {
    let srcDate = "Corroborating record";
    if (src.publishedAt) {
      const d = new Date(src.publishedAt);
      if (!isNaN(d.getTime())) {
        srcDate = d.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        });
      }
    }
    const resolvedType = (src.sourceType as "news" | "official" | "community") || "community";
    timelineItems.push({
      id: `source-${src.id || idx}`,
      timestamp: srcDate,
      title: src.publisherName
        ? `Corroboration: ${src.publisherName}`
        : `Corroborating ${resolvedType} Record`,
      description:
        src.headline ||
        src.summary ||
        `Additional corroboration linked to primary event cluster #${id.slice(0, 8)}.`,
      sourceType: resolvedType,
    });
  });

  // 3. User Verifications / Corroborations
  if (effectiveReportsCount > 1) {
    timelineItems.push({
      id: "community-confirmations",
      timestamp: "Multi-user corroboration",
      title: `${effectiveReportsCount} Independent Field Confirmations`,
      description: `Cross-verified by ${effectiveReportsCount} separate reports and corroborating user confirmations on the network.`,
      sourceType: "corroboration",
    });
  }

  // Safe check for regional scope without calling methods on undefined
  const isRegional =
    effectivePrecision === "CITY" ||
    Boolean(incident.location?.includes("Karnataka (Statewide)")) ||
    (incident.latitude !== undefined &&
      incident.latitude !== null &&
      (incident.latitude < 12.7 || incident.latitude > 13.3));

  const SourceBadgeIcon = sourceBadgeConfig.Icon;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[5%] left-[-10%] h-[35rem] w-[35rem] rounded-full bg-cyan-500/10 blur-[140px]" />
        <div className="absolute top-[35%] right-[-10%] h-[40rem] w-[40rem] rounded-full bg-purple-600/10 blur-[160px]" />
        <div className="absolute bottom-[10%] left-[20%] h-[30rem] w-[30rem] rounded-full bg-red-600/10 blur-[150px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 max-w-6xl mx-auto w-full">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs text-gray-400 mb-6">
            <Link href="/" className="hover:text-white transition flex items-center gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Live Dashboard</span>
            </Link>
            <span>/</span>
            <span>Incident Intelligence</span>
            <span>/</span>
            <span className="font-mono text-gray-500">{incident.id.slice(0, 8)}</span>
          </div>

          {/* 1. Prominent Incident Header */}
          <header className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-8 mb-8 shadow-2xl">
            {/* Top Badges Row */}
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${sourceBadgeConfig.className}`}
              >
                <SourceBadgeIcon className="w-3.5 h-3.5" />
                <span>{sourceBadgeConfig.label}</span>
              </span>

              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${threatBadgeConfig}`}
              >
                Threat: {effectiveThreatLevel}
              </span>

              <span
                className={`px-3 py-1 rounded-full text-xs font-medium border ${currentVerificationBadge}`}
              >
                {effectiveVerificationStatus}
              </span>

              {isRegional ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  <Compass className="w-3 h-3" />
                  <span>Regional (Karnataka)</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  <MapPin className="w-3 h-3" />
                  <span>Bengaluru Locality</span>
                </span>
              )}

              <span className="text-xs text-gray-400 ml-auto whitespace-nowrap">
                {effectiveReportsCount} confirmation(s)
              </span>
            </div>

            {/* Incident Title */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight tracking-tight mb-4">
              {effectiveTitle}
            </h1>

            {/* Metadata Bar */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-gray-300 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-semibold text-white">{effectiveLocation}</span>
              </div>
              <span className="text-gray-600">•</span>
              <div>
                Category: <b className="text-gray-100">{incident.incidentType || "General Alert"}</b>
              </div>
              <span className="text-gray-600">•</span>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                <span>Reported: {formattedDate}</span>
              </div>
            </div>

            {/* Publisher Attribution & Outbound Link */}
            {incident.articleUrl && (
              <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-violet-300 font-medium">
                    Published by <b>{incident.publisherName || "Licensed News Provider"}</b>
                  </span>
                </div>
                <a
                  href={incident.articleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border border-violet-500/30 transition shadow-sm"
                >
                  <span>Read Original Article</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </header>

          {/* 2. Desktop Two-Column Layout (7:5 Ratio) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
            {/* Left Column (7 cols): Narrative, Spatial Pin & Evidence */}
            <div className="lg:col-span-7 space-y-6">
              {/* Incident Narrative Card */}
              <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-xl">
                <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span>Incident Narrative & Details</span>
                </h2>
                <p className="text-sm sm:text-base text-gray-200 leading-relaxed whitespace-pre-wrap">
                  {incident.description || "No extended narrative submitted for this incident."}
                </p>

                {incident.landmark && (
                  <div className="mt-4 pt-4 border-t border-white/10 text-xs text-cyan-300 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span><b>Nearest Landmark:</b> {incident.landmark}</span>
                  </div>
                )}

                {incident.injured !== undefined && incident.injured !== null && (
                  <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-2 text-xs">
                    <span className="font-semibold text-gray-400">Casualty / Injury State:</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        incident.injured ? "text-red-400" : "text-green-400"
                      }`}
                    >
                      {incident.injured ? (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Bodily Harm Reported</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>No Bodily Injuries Recorded</span>
                        </>
                      )}
                    </span>
                  </div>
                )}
              </section>

              {/* Geographic Mapping */}
              <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-400" />
                    <span>Geospatial Intelligence</span>
                  </h2>
                  {incident.latitude && incident.longitude ? (
                    <span className="text-xs text-cyan-400 font-mono">
                      [{incident.latitude.toFixed(4)}, {incident.longitude.toFixed(4)}]
                    </span>
                  ) : null}
                </div>

                {incident.latitude && incident.longitude ? (
                  <>
                    <IncidentMiniMap
                      latitude={incident.latitude}
                      longitude={incident.longitude}
                      title={effectiveTitle}
                      threatLevel={effectiveThreatLevel}
                      primarySourceType={effectiveSourceType}
                      locationPrecision={effectivePrecision}
                    />
                    <div className="mt-3 text-xs text-gray-400 leading-normal">
                      <p>
                        Spatial precision: <b className="text-gray-300">{effectivePrecision}</b> level.
                      </p>
                      {isRegional ? (
                        <div className="mt-2 p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-start gap-1.5 text-xs">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>
                            <b>Approximate city location:</b> This incident represents a regional Karnataka report. Coordinates reflect the regional district centroid with an uncertainty radius; street-level coordinates are unverified.
                          </span>
                        </div>
                      ) : (
                        <p className="mt-1 text-gray-500 text-[11px]">
                          House and door coordinates are intentionally obscured to protect resident privacy while providing actionable safety radius intelligence.
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 text-center">
                    <p className="text-xs sm:text-sm text-gray-300 font-medium">
                      Regional / Statewide Incident (No Precise Pin)
                    </p>
                    <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                      Coordinates are omitted for statewide or broad regional reports to prevent placing arbitrary markers on the local map.
                    </p>
                  </div>
                )}
              </section>

              {/* Supporting Evidence Media */}
              {incident.mediaUrls && incident.mediaUrls.length > 0 && (
                <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-xl">
                  <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-violet-400" />
                    <span>Validated Evidence Media ({incident.mediaUrls.length})</span>
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {incident.mediaUrls.map((url, i) => (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aspect-video rounded-xl overflow-hidden border border-white/15 block group relative hover:border-red-500 transition"
                      >
                        <img
                          src={url}
                          alt={`Evidence asset ${i + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs text-white font-medium transition gap-1">
                          <span>View Asset</span>
                          <ExternalLink className="w-3 h-3" />
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right Column (5 cols): Severity Engine & Confidence Engine */}
            <div className="lg:col-span-5 space-y-6">
              {/* Severity Scoring Engine Panel */}
              <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-red-400">
                      Severity Scoring Engine
                    </h2>
                    <p className="text-[11px] text-gray-400 mt-0.5">Automated threat matrix assessment</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-white font-mono">
                      {severity.totalScore}
                    </span>
                    <span className="text-xs text-gray-500 font-mono">/100</span>
                  </div>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Inherent Incident Type</span>
                      <span className="font-mono text-gray-400">{severity.typeScore}/40</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full"
                        style={{ width: `${(severity.typeScore / 40) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Reported Harm / Casualties</span>
                      <span className="font-mono text-gray-400">{severity.harmScore}/25</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-600 to-orange-400 rounded-full"
                        style={{ width: `${(severity.harmScore / 25) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Immediacy of Threat</span>
                      <span className="font-mono text-gray-400">{severity.immediacyScore}/20</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400 rounded-full"
                        style={{ width: `${(severity.immediacyScore / 20) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Public Area Exposure</span>
                      <span className="font-mono text-gray-400">{severity.exposureScore}/15</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full"
                        style={{ width: `${(severity.exposureScore / 15) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {severity.explanation && severity.explanation.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-white/10 text-xs text-gray-400 space-y-1.5">
                    <p className="font-semibold text-gray-300 text-[11px] uppercase tracking-wider mb-1">Factor Analysis:</p>
                    {severity.explanation.map((exp: string, idx: number) => (
                      <p key={idx} className="flex items-start gap-1.5">
                        <span className="text-red-400 leading-none">•</span>
                        <span>{exp}</span>
                      </p>
                    ))}
                  </div>
                )}
              </section>

              {/* Source Confidence Engine Panel */}
              <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                      Source Confidence Engine
                    </h2>
                    <p className="text-[11px] text-gray-400 mt-0.5">Multi-source corroboration score</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-cyan-200 font-mono">
                      {confidence.totalScore}
                    </span>
                    <span className="text-xs text-gray-500 font-mono">/100</span>
                  </div>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Source Reliability</span>
                      <span className="font-mono text-gray-400">{confidence.reliabilityScore}/40</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-full"
                        style={{ width: `${(confidence.reliabilityScore / 40) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Independent Corroboration</span>
                      <span className="font-mono text-gray-400">{confidence.corroborationScore}/25</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full"
                        style={{ width: `${(confidence.corroborationScore / 25) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Location Accuracy</span>
                      <span className="font-mono text-gray-400">{confidence.accuracyScore}/20</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-violet-600 to-violet-400 rounded-full"
                        style={{ width: `${(confidence.accuracyScore / 20) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Information Freshness</span>
                      <span className="font-mono text-gray-400">{confidence.freshnessScore}/15</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-teal-600 to-teal-400 rounded-full"
                        style={{ width: `${(confidence.freshnessScore / 15) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {confidence.explanation && confidence.explanation.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-white/10 text-xs text-gray-400 space-y-1.5">
                    <p className="font-semibold text-gray-300 text-[11px] uppercase tracking-wider mb-1">Verification Factors:</p>
                    {confidence.explanation.map((exp: string, idx: number) => (
                      <p key={idx} className="flex items-start gap-1.5">
                        <span className="text-cyan-400 leading-none">•</span>
                        <span>{exp}</span>
                      </p>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* 3. Chronological Incident Timeline */}
          <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl mb-8">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Chronological Incident Timeline</span>
              </h2>
              <span className="text-xs text-gray-400 font-mono">
                {timelineItems.length} lifecycle {timelineItems.length === 1 ? "event" : "events"}
              </span>
            </div>
            <p className="text-xs text-gray-400 mb-6">
              Verifiable event log tracing initial intake, multi-source corroboration, and network verification.
            </p>

            <div className="relative pl-6 sm:pl-8 border-l-2 border-white/10 space-y-6">
              {timelineItems.map((item) => (
                <div key={item.id} className="relative group">
                  {/* Timeline Node Point (Clean source dot, no emojis) */}
                  <div
                    className={`absolute -left-[31px] sm:-left-[39px] top-1 w-6 h-6 rounded-full bg-black border-2 flex items-center justify-center text-xs shadow-md ${
                      item.sourceType === "news"
                        ? "border-[#A78BFA] shadow-[#A78BFA]/30"
                        : item.sourceType === "official"
                        ? "border-[#E2E8F0] shadow-white/30"
                        : item.sourceType === "corroboration"
                        ? "border-emerald-400 shadow-emerald-400/30"
                        : "border-[#06B6D4] shadow-[#06B6D4]/30"
                    }`}
                  >
                    <div
                      className={`w-2 h-2 rounded-full ${
                        item.sourceType === "news"
                          ? "bg-[#A78BFA]"
                          : item.sourceType === "official"
                          ? "bg-[#E2E8F0]"
                          : item.sourceType === "corroboration"
                          ? "bg-emerald-400"
                          : "bg-[#06B6D4]"
                      }`}
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-white/20 transition-all">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="text-xs sm:text-sm font-bold text-white">
                        {item.title}
                      </span>
                      <span className="text-[11px] font-mono text-gray-400">
                        {item.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. Full-Width Source Attribution & Corroboration Section */}
          <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl mb-12">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-violet-400" />
                <span>Source Attribution & Corroboration Records</span>
              </h2>
              <span className="text-xs text-gray-400 font-mono">
                {rawSources.length || 1} independent source(s)
              </span>
            </div>
            <p className="text-xs text-gray-400 mb-6">
              Every supporting news dispatch, community testimony, or official bulletin linked to this incident cluster.
            </p>

            {rawSources.length > 0 ? (
              <div className="space-y-4">
                {rawSources.map((src: IncidentSource) => (
                  <div
                    key={src.id}
                    className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-white/20 transition-all"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span
                          className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                            src.sourceType === "news"
                              ? "bg-violet-500/15 text-violet-300 border-violet-500/30"
                              : src.sourceType === "official"
                              ? "bg-slate-100/15 text-slate-100 border-slate-200/30"
                              : "bg-cyan-500/15 text-cyan-300 border-cyan-500/30"
                          }`}
                        >
                          {src.sourceType === "news" ? "News" : src.sourceType === "official" ? "Official" : "Community"}
                        </span>
                        {src.publisherName && (
                          <span className="text-xs font-semibold text-white">
                            {src.publisherName}
                          </span>
                        )}
                        <span className="text-[11px] text-gray-500">
                          {src.publishedAt ? new Date(src.publishedAt).toLocaleDateString("en-IN") : ""}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-gray-100">
                        {src.headline || effectiveTitle}
                      </p>
                      {src.summary && (
                        <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                          {src.summary}
                        </p>
                      )}
                    </div>

                    {src.articleUrl && (
                      <a
                        href={src.articleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 text-xs font-semibold text-violet-200 border border-violet-500/30 transition shrink-0 whitespace-nowrap flex items-center gap-1.5"
                      >
                        <span>Read Original Article</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                        effectiveSourceType === "news"
                          ? "bg-violet-500/15 text-violet-300 border-violet-500/30"
                          : effectiveSourceType === "official"
                          ? "bg-slate-100/15 text-slate-100 border-slate-200/30"
                          : "bg-cyan-500/15 text-cyan-300 border-cyan-500/30"
                      }`}
                    >
                      {effectiveSourceType === "news"
                        ? "News"
                        : effectiveSourceType === "official"
                        ? "Official"
                        : "Community"}
                    </span>
                    <span className="text-xs text-gray-400">
                      {effectiveSourceType === "news"
                        ? incident.publisherName || "Licensed News Provider"
                        : "Direct Cerberus Network Submission"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 mt-1">
                    {effectiveSourceType === "news"
                      ? "Primary dispatch registered during intelligence feed ingestion."
                      : "Registered by verified reporter via the Cerberus citizen reporting intake channel."}
                  </p>
                </div>

                {incident.articleUrl && (
                  <a
                    href={incident.articleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 text-xs font-semibold text-violet-200 border border-violet-500/30 transition shrink-0 whitespace-nowrap flex items-center gap-1.5"
                  >
                    <span>Read Original Article</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}
