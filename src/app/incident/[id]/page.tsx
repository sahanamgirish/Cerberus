import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import IncidentMiniMap from "@/components/IncidentMiniMap";
import { getIncidentById, getIncidentSources } from "@/firebase/firestore";
import { calculateSeverity } from "@/lib/severityEngine";
import { calculateConfidence } from "@/lib/confidenceEngine";

interface IncidentDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function IncidentDetailPage({ params }: IncidentDetailPageProps) {
  const { id } = await params;
  const incident = await getIncidentById(id);

  if (!incident) {
    notFound();
  }

  const sources = await getIncidentSources(id);

  // Compute or format severity breakdown
  const severity = incident.severityScore || calculateSeverity({
    incidentType: incident.incidentType,
    hasInjuries: incident.injured,
    location: incident.location,
    description: incident.description,
  });

  // Compute or format confidence breakdown
  const confidence = incident.confidenceScore || calculateConfidence({
    primarySourceType: incident.primarySourceType,
    sourcesCount: sources.length || 1,
    distinctPublishersCount: sources.filter((s) => s.sourceType === "news").length,
    hasCoordinates: Boolean(incident.latitude && incident.longitude),
    locationPrecision: incident.locationPrecision,
    distinctUserVerificationsCount: incident.reportsCount || 1,
  });

  let formattedDate = incident.incidentDate || "Recent event";
  if (
    typeof incident.createdAt === "object" &&
    incident.createdAt !== null &&
    "toDate" in incident.createdAt &&
    typeof (incident.createdAt as { toDate: () => Date }).toDate === "function"
  ) {
    formattedDate = (incident.createdAt as { toDate: () => Date }).toDate().toLocaleDateString("en-IN", {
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

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[5%] left-[-10%] h-[35rem] w-[35rem] rounded-full bg-cyan-500/10 blur-[140px]" />
        <div className="absolute top-[40%] right-[-10%] h-[35rem] w-[35rem] rounded-full bg-red-600/15 blur-[150px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 px-4 sm:px-6 py-8 max-w-5xl mx-auto w-full">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs text-gray-400 mb-6">
            <Link href="/" className="hover:text-white transition">
              ← Live Dashboard
            </Link>
            <span>/</span>
            <span>Incident Intelligence</span>
            <span>/</span>
            <span className="font-mono text-gray-500">{incident.id.slice(0, 8)}</span>
          </div>

          {/* Top Title & Badges Bar */}
          <div className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-8 mb-6 shadow-2xl">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-white/10 text-white border border-white/20">
                {incident.primarySourceType} Source
              </span>

              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  incident.threatLevel === "Critical"
                    ? "bg-red-500/20 text-red-400 border-red-500/40"
                    : incident.threatLevel === "High"
                    ? "bg-orange-500/20 text-orange-400 border-orange-500/40"
                    : incident.threatLevel === "Medium"
                    ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/40"
                    : "bg-green-500/20 text-green-400 border-green-500/40"
                }`}
              >
                Threat: {incident.threatLevel}
              </span>

              <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Status: {incident.verificationStatus}
              </span>

              <span className="text-xs text-gray-400 ml-auto">
                {incident.reportsCount || 1} confirmation(s)
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight mb-3">
              {incident.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-400">
              <div className="flex items-center gap-1.5">
                <span>📍</span>
                <span className="text-gray-200 font-medium">{incident.location}</span>
              </div>
              <span>•</span>
              <div>Category: <b className="text-gray-200">{incident.incidentType}</b></div>
              <span>•</span>
              <div>Reported: <span className="text-gray-200">{formattedDate}</span></div>
            </div>

            {incident.landmark && (
              <div className="mt-3 text-xs text-cyan-300">
                Nearest landmark: {incident.landmark}
              </div>
            )}

            {incident.articleUrl && (
              <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2">
                <span className="text-xs text-amber-300">
                  Published by <b>{incident.publisherName || "News Provider"}</b>:
                </span>
                <a
                  href={incident.articleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-medium"
                >
                  Read original article ↗
                </a>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Left 2 Cols: Description & Map */}
            <div className="lg:col-span-2 space-y-6">
              {/* Detailed Narrative */}
              <div className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-xl">
                <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                  <span>Incident Narrative & Overview</span>
                </h3>
                <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {incident.description || "No extended narrative submitted for this incident."}
                </p>

                {incident.injured !== undefined && (
                  <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-2 text-xs">
                    <span className="font-semibold text-gray-300">Casualty / Injury State:</span>
                    <span className={incident.injured ? "text-red-400 font-bold" : "text-green-400 font-medium"}>
                      {incident.injured ? "Bodily Harm Reported" : "No Bodily Injuries Recorded"}
                    </span>
                  </div>
                )}
              </div>

              {/* Geographic Map Pin */}
              {incident.latitude && incident.longitude && (
                <div className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-xl">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-base font-bold text-white">
                      Geospatial Mapping
                    </h3>
                    <span className="text-xs text-cyan-400 font-mono">
                      [{incident.latitude.toFixed(4)}, {incident.longitude.toFixed(4)}]
                    </span>
                  </div>
                  <IncidentMiniMap
                    latitude={incident.latitude}
                    longitude={incident.longitude}
                    title={incident.title}
                    threatLevel={incident.threatLevel}
                  />
                  <p className="text-[11px] text-gray-500 mt-2">
                    Spatial precision: {incident.locationPrecision || "LOCALITY"} level. Specific house/door numbers are obscured to safeguard individual resident privacy.
                  </p>
                </div>
              )}

              {/* Supporting Evidence Media */}
              {incident.mediaUrls && incident.mediaUrls.length > 0 && (
                <div className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-xl">
                  <h3 className="text-base font-bold text-white mb-4">
                    Validated Incident Evidence ({incident.mediaUrls.length})
                  </h3>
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
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs text-white transition">
                          View Asset ↗
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right 1 Col: Severity Engine & Confidence Engine Breakdown */}
            <div className="space-y-6">
              {/* Severity Score Card */}
              <div className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-red-400">
                    Severity Scoring Engine
                  </span>
                  <span className="text-xl font-black text-white font-mono">
                    {severity.totalScore}/100
                  </span>
                </div>

                <div className="space-y-3 mt-4 text-xs">
                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Inherent Incident Type</span>
                      <span>{severity.typeScore}/40</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-red-500"
                        style={{ width: `${(severity.typeScore / 40) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Reported Harm / Casualties</span>
                      <span>{severity.harmScore}/25</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-orange-500"
                        style={{ width: `${(severity.harmScore / 25) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Immediacy of Threat</span>
                      <span>{severity.immediacyScore}/20</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-amber-500"
                        style={{ width: `${(severity.immediacyScore / 20) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Public Area Exposure</span>
                      <span>{severity.exposureScore}/15</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-blue-500"
                        style={{ width: `${(severity.exposureScore / 15) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {severity.explanation && severity.explanation.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-gray-400 space-y-1">
                    {severity.explanation.map((exp, idx) => (
                      <p key={idx}>• {exp}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* Confidence & Verification Engine Card */}
              <div className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                    Source Confidence Engine
                  </span>
                  <span className="text-xl font-black text-cyan-200 font-mono">
                    {confidence.totalScore}/100
                  </span>
                </div>

                <div className="space-y-3 mt-4 text-xs">
                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Source Reliability</span>
                      <span>{confidence.reliabilityScore}/40</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-cyan-500"
                        style={{ width: `${(confidence.reliabilityScore / 40) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Independent Corroboration</span>
                      <span>{confidence.corroborationScore}/25</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500"
                        style={{ width: `${(confidence.corroborationScore / 25) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Location Accuracy</span>
                      <span>{confidence.accuracyScore}/20</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-indigo-500"
                        style={{ width: `${(confidence.accuracyScore / 20) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-gray-300 mb-1">
                      <span>Information Freshness</span>
                      <span>{confidence.freshnessScore}/15</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-teal-500"
                        style={{ width: `${(confidence.freshnessScore / 15) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {confidence.explanation && confidence.explanation.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-gray-400 space-y-1">
                    {confidence.explanation.map((exp, idx) => (
                      <p key={idx}>• {exp}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Supporting Sources & Provenance Timeline */}
          <div className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl mb-12">
            <h3 className="text-xl font-bold text-white mb-2">
              Source Attribution & Corroboration Records ({sources.length || 1})
            </h3>
            <p className="text-xs text-gray-400 mb-6">
              Every supporting evidence record or news article linked to this unique real-world event.
            </p>

            {sources.length > 0 ? (
              <div className="space-y-4">
                {sources.map((src) => (
                  <div
                    key={src.id}
                    className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-cyan-300">
                          {src.sourceType}
                        </span>
                        {src.publisherName && (
                          <span className="text-xs font-semibold text-white">
                            {src.publisherName}
                          </span>
                        )}
                        <span className="text-[11px] text-gray-500">
                          {src.publishedAt ? new Date(src.publishedAt).toLocaleDateString() : ""}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-200">
                        {src.headline || incident.title}
                      </p>
                      {src.summary && (
                        <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                          {src.summary}
                        </p>
                      )}
                    </div>

                    {src.articleUrl && (
                      <a
                        href={src.articleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition shrink-0"
                      >
                        Read Original Article ↗
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 text-xs text-gray-400">
                Direct community submission registered via Cerberus reporter portal.
              </div>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
