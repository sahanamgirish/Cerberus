"use client";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  Circle,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { Incident, IncidentSourceType, ThreatLevel } from "@/types/incident";
import { MapPin, ExternalLink, ChevronRight, AlertCircle } from "lucide-react";

export type MapScope = "bengaluru" | "karnataka";

interface IncidentMapProps {
  incidents: Incident[];
  activeScope?: MapScope;
  onScopeChange?: (scope: MapScope) => void;
}

/**
 * Source visual identity:
 * - Community: Cyan (#06B6D4)
 * - News: Violet (#A78BFA)
 * - Official: Ice white (#E2E8F0)
 */
export const SOURCE_COLORS: Record<string, string> = {
  community: "#06B6D4",
  news: "#A78BFA",
  official: "#E2E8F0",
};

/**
 * Severity Threat visual identity (strictly independent of source):
 * - Critical: Red (#ef4444)
 * - High: Orange (#f97316)
 * - Medium: Yellow (#eab308)
 * - Low: Green (#22c55e)
 */
export const THREAT_COLORS: Record<string, string> = {
  Critical: "#ef4444",
  High: "#f97316",
  Medium: "#eab308",
  Low: "#22c55e",
};

/**
 * Generates the clean circular glowing map marker without emojis.
 * Center circle reflects Threat Level color with double glow box-shadow.
 * Outer outline ring reflects Source Type.
 * Approximate locations receive a dashed indicator ring.
 */
export const getMarkerIcon = (
  threatLevel: ThreatLevel | string,
  sourceType: IncidentSourceType | string = "community",
  isApproximate: boolean = false,
  isSelected: boolean = false
) => {
  const color = THREAT_COLORS[threatLevel] || "#22c55e";
  const sourceRingColor = SOURCE_COLORS[sourceType] || "#06B6D4";

  return L.divIcon({
    className: "cerberus-marker-icon",
    iconSize: isSelected ? [28, 28] : [22, 22],
    iconAnchor: isSelected ? [14, 14] : [11, 11],
    popupAnchor: isSelected ? [0, -18] : [0, -14],
    html: `
      <div style="
        position: relative;
        width: ${isSelected ? "26px" : "20px"};
        height: ${isSelected ? "26px" : "20px"};
        border-radius: 9999px;
        background: ${color};
        border: ${isSelected ? "3px solid #ffffff" : isApproximate ? "2px dashed rgba(255, 255, 255, 0.95)" : "3px solid rgba(255, 255, 255, 0.95)"};
        outline: ${isSelected ? "3px solid " + sourceRingColor : isApproximate ? "2px dashed " + sourceRingColor : "2px solid " + sourceRingColor};
        box-shadow:
          0 0 0 ${isSelected ? "4px rgba(255, 255, 255, 0.95)" : "0px transparent"},
          0 0 ${isSelected ? "26px" : "12px"} ${color},
          0 0 ${isSelected ? "40px" : "24px"} ${color}cc;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        z-index: ${isSelected ? "1000" : "1"};
      ">
        <div style="
          width: ${isSelected ? "7px" : "5px"};
          height: ${isSelected ? "7px" : "5px"};
          border-radius: 9999px;
          background: #ffffff;
          box-shadow: 0 0 ${isSelected ? "6px" : "4px"} #ffffff;
        "></div>
      </div>
    `,
  });
};

/**
 * Generates a cluster badge marker showing the count of overlapping or nearby incidents.
 * Outer ring pulses with the highest threat severity inside the cluster.
 */
export const getClusterIcon = (
  count: number,
  highestThreat: ThreatLevel | string = "Medium",
  dominantSource: IncidentSourceType | string = "community"
) => {
  const threatColor = THREAT_COLORS[highestThreat] || "#eab308";
  const sourceColor = SOURCE_COLORS[dominantSource] || "#06B6D4";

  return L.divIcon({
    className: "cerberus-cluster-icon",
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20],
    html: `
      <div style="
        position: relative;
        width: 36px;
        height: 36px;
        border-radius: 9999px;
        background: rgba(15, 23, 42, 0.94);
        backdrop-filter: blur(8px);
        border: 2px solid ${sourceColor};
        outline: 2px solid ${threatColor};
        box-shadow:
          0 0 16px ${threatColor},
          0 0 28px rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        transition: transform 0.2s ease;
      ">
        <span>${count}</span>
        <div style="
          position: absolute;
          top: -2px;
          right: -2px;
          width: 8px;
          height: 8px;
          border-radius: 9999px;
          background: ${threatColor};
          box-shadow: 0 0 6px ${threatColor};
        "></div>
      </div>
    `,
  });
};

/**
 * Minimal origin anchor icon displayed at the center of an expanded spiderfy cluster.
 */
export const getSpiderfyCenterIcon = () => {
  return L.divIcon({
    className: "cerberus-spider-center",
    iconSize: [12, 12],
    iconAnchor: [6, 6],
    popupAnchor: [0, -8],
    html: `
      <div style="
        width: 12px;
        height: 12px;
        border-radius: 9999px;
        background: rgba(255, 255, 255, 0.95);
        border: 2px solid rgba(15, 23, 42, 0.9);
        box-shadow: 0 0 8px rgba(255, 255, 255, 0.8);
      "></div>
    `,
  });
};

interface ClusterNode {
  id: string;
  center: [number, number];
  incidents: Incident[];
  highestThreat: ThreatLevel;
  dominantSource: IncidentSourceType;
  isExactOverlap: boolean;
}

const threatWeights: Record<string, number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

function MapEventHandler({
  onZoomChange,
}: {
  onZoomChange: (zoom: number) => void;
}) {
  const map = useMapEvents({
    zoomend: () => {
      onZoomChange(map.getZoom());
    },
  });

  return null;
}

function FocusMap({
  onScopeChange,
  onFocusReceived,
}: {
  onScopeChange?: (scope: MapScope) => void;
  onFocusReceived: (id: string) => void;
}) {
  const map = useMap();

  useEffect(() => {
    interface FocusEventDetail {
      id?: string;
      latitude: number;
      longitude: number;
      locationPrecision?: string;
      scope?: MapScope;
    }

    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<FocusEventDetail>;
      const { id, latitude, longitude, locationPrecision, scope } = customEvent.detail || {};

      if (!latitude || !longitude) return;

      const isRegional =
        scope === "karnataka" ||
        locationPrecision === "CITY" ||
        latitude < 12.7 ||
        latitude > 13.3 ||
        longitude < 77.3 ||
        longitude > 77.9;

      const targetScope: MapScope = scope || (isRegional ? "karnataka" : "bengaluru");

      if (onScopeChange) {
        onScopeChange(targetScope);
      }

      if (id) {
        onFocusReceived(id);
      }

      const targetZoom = isRegional ? 14 : 16;
      map.flyTo([latitude, longitude], targetZoom, {
        duration: 1.2,
      });
    };

    window.addEventListener("focusIncident", handler);
    return () => {
      window.removeEventListener("focusIncident", handler);
    };
  }, [map, onScopeChange, onFocusReceived]);

  return null;
}

function ScopeController({
  scope,
  isFocusingRef,
}: {
  scope: MapScope;
  isFocusingRef: React.RefObject<boolean>;
}) {
  const map = useMap();
  const prevScopeRef = useRef(scope);

  useEffect(() => {
    if (prevScopeRef.current !== scope) {
      prevScopeRef.current = scope;
      if (!isFocusingRef.current) {
        if (scope === "karnataka") {
          map.flyTo([14.5, 75.8], 7, { duration: 1.4 });
        } else {
          map.flyTo([12.9716, 77.5946], 11, { duration: 1.4 });
        }
      }
    }
  }, [scope, map, isFocusingRef]);

  return null;
}

/**
 * Calculates progressive spiderfied coordinates around a cluster center.
 * Equidistant circular ring for <= 8 points, Archimedean spiral for > 8 points.
 * Spacing dynamically scales with zoom to prevent visual occlusion.
 */
function getSpiderLegCoordinates(
  center: [number, number],
  index: number,
  total: number,
  zoom: number
): [number, number] {
  const [lat0, lng0] = center;
  // Adaptive scaling: decreases degrees slightly as zoom increases so screen-pixel distance stays natural
  const baseScale = Math.pow(2, 15 - Math.max(14, zoom));
  const radius = (total <= 4 ? 0.00045 : total <= 8 ? 0.00065 : 0.00085) * baseScale;

  if (total <= 8) {
    const angle = (2 * Math.PI * index) / total - Math.PI / 2;
    const lat = lat0 + radius * Math.sin(angle);
    const lng = lng0 + (radius / Math.cos((lat0 * Math.PI) / 180)) * Math.cos(angle);
    return [lat, lng];
  } else {
    const spiralBase = 0.00035 * baseScale;
    const spiralStep = 0.00012 * baseScale;
    const currentRadius = spiralBase + spiralStep * index;
    const angle = index * 0.85 - Math.PI / 2;
    const lat = lat0 + currentRadius * Math.sin(angle);
    const lng = lng0 + (currentRadius / Math.cos((lat0 * Math.PI) / 180)) * Math.cos(angle);
    return [lat, lng];
  }
}

export default function IncidentMap({
  incidents,
  activeScope = "bengaluru",
  onScopeChange,
}: IncidentMapProps) {
  const [currentZoom, setCurrentZoom] = useState<number>(activeScope === "karnataka" ? 7 : 11);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const pendingFocusIdRef = useRef<string | null>(null);
  const markerRefs = useRef<Record<string, L.Marker | null>>({});
  const isFocusingRef = useRef<boolean>(false);

  const handleFocusReceived = useCallback((id: string) => {
    isFocusingRef.current = true;
    setSelectedIncidentId(id);
    pendingFocusIdRef.current = id;

    // Retry checking markerRefs until marker is mounted and map finishes moving
    let attempts = 0;
    const maxAttempts = 30; // 30 * 100ms = 3.0s
    const checkInterval = setInterval(() => {
      attempts++;
      const currentTargetId = pendingFocusIdRef.current;
      if (!currentTargetId) {
        clearInterval(checkInterval);
        isFocusingRef.current = false;
        return;
      }

      const marker = markerRefs.current[currentTargetId];
      if (marker) {
        marker.openPopup();
        pendingFocusIdRef.current = null;
        clearInterval(checkInterval);
        isFocusingRef.current = false;
      } else if (attempts >= maxAttempts) {
        pendingFocusIdRef.current = null;
        clearInterval(checkInterval);
        isFocusingRef.current = false;
      }
    }, 100);
  }, []);

  // Filter visible incidents based on current map scope:
  // - Bengaluru scope: Only incidents within Bengaluru metro bounds with reliable locality precision.
  // - Karnataka scope: All incidents across Karnataka with coordinates, including regional city-level centroids like Sirsi.
  const mapVisibleIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      if (
        typeof inc.latitude !== "number" ||
        typeof inc.longitude !== "number" ||
        isNaN(inc.latitude) ||
        isNaN(inc.longitude) ||
        inc.locationPrecision === "UNKNOWN"
      ) {
        return false;
      }

      const isBengaluruMetro =
        inc.latitude >= 12.7 &&
        inc.latitude <= 13.3 &&
        inc.longitude >= 77.3 &&
        inc.longitude <= 77.9;

      if (activeScope === "bengaluru") {
        return isBengaluruMetro && inc.locationPrecision !== "CITY";
      }

      // Karnataka regional scope: All valid Karnataka coordinates (lat 11.5 - 18.5, lng 74.0 - 78.6)
      const isKarnatakaState =
        inc.latitude >= 11.5 &&
        inc.latitude <= 18.5 &&
        inc.longitude >= 74.0 &&
        inc.longitude <= 78.6;

      return isKarnatakaState;
    });
  }, [incidents, activeScope]);

  // Progressive Zoom-Based Spatial Clustering
  const clusters = useMemo(() => {
    // Dynamic clustering threshold based on current map zoom
    let thresholdDeg: number;
    if (currentZoom <= 7) {
      thresholdDeg = activeScope === "karnataka" ? 0.35 : 0.06;
    } else if (currentZoom <= 9) {
      thresholdDeg = 0.12;
    } else if (currentZoom <= 11) {
      thresholdDeg = 0.03; // ~3.3 km
    } else if (currentZoom === 12) {
      thresholdDeg = 0.015; // ~1.6 km
    } else if (currentZoom === 13) {
      thresholdDeg = 0.006; // ~660 m
    } else if (currentZoom === 14) {
      thresholdDeg = 0.002; // ~220 m
    } else {
      // Zoom 15+: threshold effectively targets exact or near-identical coordinates only
      thresholdDeg = 0.0001; // ~11 m
    }

    const nodes: ClusterNode[] = [];

    mapVisibleIncidents.forEach((incident) => {
      const lat = incident.latitude!;
      const lng = incident.longitude!;

      // Find an existing cluster within threshold
      const matchedCluster = nodes.find((node) => {
        const [cLat, cLng] = node.center;
        const dLat = Math.abs(lat - cLat);
        const dLng = Math.abs(lng - cLng);
        return Math.sqrt(dLat * dLat + dLng * dLng) <= thresholdDeg;
      });

      if (matchedCluster) {
        matchedCluster.incidents.push(incident);

        // Update highest threat in cluster
        if ((threatWeights[incident.threatLevel] || 0) > (threatWeights[matchedCluster.highestThreat] || 0)) {
          matchedCluster.highestThreat = incident.threatLevel;
        }

        // Check exact overlap
        const [firstLat, firstLng] = matchedCluster.center;
        if (Math.abs(lat - firstLat) > 0.00005 || Math.abs(lng - firstLng) > 0.00005) {
          matchedCluster.isExactOverlap = false;
        }
      } else {
        nodes.push({
          id: `cluster-${incident.id}-${lat.toFixed(5)}-${lng.toFixed(5)}`,
          center: [lat, lng],
          incidents: [incident],
          highestThreat: incident.threatLevel,
          dominantSource: incident.primarySourceType || "community",
          isExactOverlap: true,
        });
      }
    });

    return nodes;
  }, [mapVisibleIncidents, currentZoom, activeScope]);

  // When clusters update or zoom changes, attempt immediate popup open if pending
  useEffect(() => {
    const focusId = pendingFocusIdRef.current;
    if (focusId) {
      const marker = markerRefs.current[focusId];
      if (marker) {
        marker.openPopup();
        pendingFocusIdRef.current = null;
        isFocusingRef.current = false;
      }
    }
  }, [clusters, currentZoom]);

  return (
    <div className="h-[420px] sm:h-[500px] lg:h-[72vh] w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative z-10">
      <MapContainer
        center={activeScope === "karnataka" ? [14.5, 75.8] : [12.9716, 77.5946]}
        zoom={activeScope === "karnataka" ? 7 : 11}
        scrollWheelZoom={false}
        className="h-full w-full"
        maxZoom={18}
        zoomAnimation
        fadeAnimation
        markerZoomAnimation
      >
        <TileLayer
          attribution='&copy; OpenStreetMap & Stadia Maps'
          url="https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png"
          updateWhenZooming={false}
          updateWhenIdle={true}
        />

        <FocusMap onScopeChange={onScopeChange} onFocusReceived={handleFocusReceived} />
        <ScopeController scope={activeScope} isFocusingRef={isFocusingRef} />
        <MapEventHandler onZoomChange={(zoom) => setCurrentZoom(zoom)} />

        {/* Uncertainty Radius Circles for Approximate City-Level Incidents (e.g. Sirsi) */}
        {mapVisibleIncidents
          .filter((inc) => inc.locationPrecision === "CITY")
          .map((inc) => (
            <Circle
              key={`uncertainty-radius-${inc.id}`}
              center={[inc.latitude!, inc.longitude!]}
              radius={5000}
              pathOptions={{
                color: SOURCE_COLORS[inc.primarySourceType || "news"],
                fillColor: SOURCE_COLORS[inc.primarySourceType || "news"],
                fillOpacity: 0.12,
                weight: 1.5,
                dashArray: "4, 6",
              }}
            />
          ))}

        {clusters.map((cluster) => {
          const isCluster = cluster.incidents.length > 1;

          // Automatic Zoom-Based Spiderfying:
          // When zoom reaches high detail (>= 15) or exact overlaps at >= 14,
          // overlapping incidents automatically separate without clicking!
          // Zooming back out automatically collapses them into clusters.
          const shouldAutoSpiderfy = currentZoom >= 15 || (currentZoom >= 14 && cluster.isExactOverlap);

          // 1. Single Incident Pin
          if (!isCluster) {
            const inc = cluster.incidents[0];
            const isApprox = inc.locationPrecision === "CITY";
            const isSelected = inc.id === selectedIncidentId;
            return (
              <Marker
                key={inc.id}
                ref={(marker) => {
                  if (marker) markerRefs.current[inc.id] = marker;
                  else delete markerRefs.current[inc.id];
                }}
                position={[inc.latitude!, inc.longitude!]}
                icon={getMarkerIcon(inc.threatLevel, inc.primarySourceType, isApprox, isSelected)}
                eventHandlers={{
                  click: () => setSelectedIncidentId(inc.id),
                  popupopen: () => setSelectedIncidentId(inc.id),
                }}
              >
                <Popup>
                  <IncidentPopupContent incident={inc} />
                </Popup>
              </Marker>
            );
          }

          // 2. Multi-Incident Cluster: Automatic Spiderfied Separation
          if (shouldAutoSpiderfy) {
            return (
              <div key={`spiderfied-group-${cluster.id}`}>
                {/* Center Origin Anchor Dot */}
                <Marker
                  position={cluster.center}
                  icon={getSpiderfyCenterIcon()}
                />

                {/* Individual Spiderfied Pins with Connecting Polyline Legs */}
                {cluster.incidents.map((inc, i) => {
                  const spiderPos = getSpiderLegCoordinates(
                    cluster.center,
                    i,
                    cluster.incidents.length,
                    currentZoom
                  );
                  const legColor = SOURCE_COLORS[inc.primarySourceType] || "#06B6D4";
                  const isApprox = inc.locationPrecision === "CITY";
                  const isSelected = inc.id === selectedIncidentId;

                  return (
                    <div key={`spider-item-${inc.id}`}>
                      {/* Connecting Spider Leg Line */}
                      <Polyline
                        positions={[cluster.center, spiderPos]}
                        pathOptions={{
                          color: legColor,
                          weight: 1.5,
                          opacity: 0.75,
                          dashArray: "3, 3",
                        }}
                      />

                      {/* Individually Clickable Pin with Full Popup */}
                      <Marker
                        position={spiderPos}
                        ref={(marker) => {
                          if (marker) markerRefs.current[inc.id] = marker;
                          else delete markerRefs.current[inc.id];
                        }}
                        icon={getMarkerIcon(inc.threatLevel, inc.primarySourceType, isApprox, isSelected)}
                        eventHandlers={{
                          click: () => setSelectedIncidentId(inc.id),
                          popupopen: () => setSelectedIncidentId(inc.id),
                        }}
                      >
                        <Popup>
                          <IncidentPopupContent incident={inc} />
                        </Popup>
                      </Marker>
                    </div>
                  );
                })}
              </div>
            );
          }

          // 3. Multi-Incident Cluster: Collapsed Numbered Badge
          return (
            <Marker
              key={cluster.id}
              position={cluster.center}
              icon={getClusterIcon(
                cluster.incidents.length,
                cluster.highestThreat,
                cluster.dominantSource
              )}
              eventHandlers={{
                click: (e) => {
                  L.DomEvent.stopPropagation(e);
                  // Clicking cluster smoothly zooms in, which automatically crosses into spiderfy threshold
                  const target = e.target as { _map?: L.Map };
                  if (target._map) {
                    target._map.flyTo(cluster.center, Math.min(16, currentZoom + 3), {
                      duration: 1.2,
                    });
                  }
                },
              }}
            >
              <Popup>
                <div className="text-slate-900 p-2 min-w-[210px] max-w-[260px]">
                  <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-800">
                      Cluster: {cluster.incidents.length} Incidents
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded text-white ${
                        cluster.highestThreat === "Critical"
                          ? "bg-red-600"
                          : cluster.highestThreat === "High"
                          ? "bg-orange-500"
                          : cluster.highestThreat === "Medium"
                          ? "bg-amber-500"
                          : "bg-green-600"
                      }`}
                    >
                      Top: {cluster.highestThreat}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mb-2">
                    {cluster.incidents.length} incidents in this proximity. Zoom in or click below to separate markers automatically.
                  </p>
                  <button
                    onClick={(e) => {
                      const button = e.currentTarget;
                      const marker = (button.closest(".leaflet-popup") as unknown as { _source?: { _map?: L.Map } })?._source;
                      if (marker?._map) {
                        marker._map.flyTo(cluster.center, 15, { duration: 1.2 });
                      }
                    }}
                    className="w-full text-center text-xs font-bold py-1.5 px-3 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition"
                  >
                    Zoom in to Separate ({cluster.incidents.length})
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

/**
 * Clean, accessible popup card content with unified visual identity (zero emojis)
 */
function IncidentPopupContent({ incident }: { incident: Incident }) {
  const effectiveSourceType =
    incident.primarySourceType ||
    (incident.articleUrl || incident.publisherName ? "news" : "community");
  const isNews = effectiveSourceType === "news";
  const isOfficial = effectiveSourceType === "official";
  const isApproximate = incident.locationPrecision === "CITY";

  const sourceBadgeBg = isNews
    ? "bg-violet-100 text-violet-800 border-violet-200"
    : isOfficial
    ? "bg-slate-100 text-slate-800 border-slate-300"
    : "bg-cyan-100 text-cyan-800 border-cyan-200";

  return (
    <div className="text-slate-900 p-1 min-w-[220px] max-w-[290px]">
      <div className="flex items-center justify-between gap-1 mb-1.5">
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${sourceBadgeBg}`}
        >
          <span className="truncate max-w-[140px]">
            {isNews
              ? incident.publisherName
                ? `News: ${incident.publisherName}`
                : "News"
              : isOfficial
              ? "Official"
              : "Community"}
          </span>
        </span>

        <span
          className={`text-[10px] font-bold px-1.5 py-0.5 rounded text-white ${
            incident.threatLevel === "Critical"
              ? "bg-red-600"
              : incident.threatLevel === "High"
              ? "bg-orange-500"
              : incident.threatLevel === "Medium"
              ? "bg-amber-500"
              : "bg-green-600"
          }`}
        >
          {incident.threatLevel}
        </span>
      </div>

      <h3 className="font-bold text-sm leading-snug text-slate-900 mt-1">
        {incident.title}
      </h3>

      {isApproximate && (
        <div className="mt-1.5 p-1.5 rounded bg-amber-50 border border-amber-200 flex items-start gap-1 text-[11px] text-amber-800 leading-tight">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <b>Approximate city location:</b> Plotted at regional centroid. Street-level coordinates unverified.
          </span>
        </div>
      )}

      <p className="text-xs text-slate-600 mt-1.5 flex items-center gap-1">
        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
        <span className="truncate">{incident.location}</span>
      </p>

      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-200">
        <span>Status: <b>{incident.verificationStatus || "Unverified"}</b></span>
        <span>{incident.reportsCount || 1} report(s)</span>
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        {incident.articleUrl && (
          <a
            href={incident.articleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center text-xs font-semibold py-1.5 px-2 rounded-lg bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100 transition whitespace-nowrap flex items-center justify-center gap-1"
          >
            <span>Source</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}

        <a
          href={`/incident/${incident.id}`}
          className="flex-1 text-center text-xs font-semibold py-1.5 px-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition whitespace-nowrap flex items-center justify-center gap-1"
        >
          <span>Details</span>
          <ChevronRight className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
