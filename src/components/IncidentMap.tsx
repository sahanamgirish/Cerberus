"use client";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { Incident, IncidentSourceType, ThreatLevel } from "@/types/incident";

interface IncidentMapProps {
  incidents: Incident[];
}

/**
 * Reverts to the classic circular glowing map markers.
 * Color reflects Threat Level, while outer outline reflects Source Type
 * (Cyan: Community, Amber: News, Emerald: Official) matching the legend.
 */
const getMarkerIcon = (
  threatLevel: ThreatLevel | string,
  sourceType: IncidentSourceType | string = "community"
) => {
  let color = "#22c55e"; // Low
  if (threatLevel === "Critical") {
    color = "#ef4444";
  } else if (threatLevel === "High") {
    color = "#f97316";
  } else if (threatLevel === "Medium") {
    color = "#eab308";
  }

  // Source indicator outline matching MapSection legend
  const sourceRingColor =
    sourceType === "news"
      ? "#f59e0b"
      : sourceType === "official"
      ? "#10b981"
      : "#06b6d4";

  return L.divIcon({
    className: "",
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -12],
    html: `
      <div style="
        position: relative;
        width: 18px;
        height: 18px;
        border-radius: 9999px;
        background: ${color};
        border: 3px solid rgba(255, 255, 255, 0.95);
        outline: 2px solid ${sourceRingColor};
        box-shadow:
          0 0 12px ${color},
          0 0 24px ${color};
      "></div>
    `,
  });
};

function FocusMap() {
  const map = useMap();

  useEffect(() => {
    interface FocusEventDetail {
      latitude: number;
      longitude: number;
    }

    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<FocusEventDetail>;
      const { latitude, longitude } = customEvent.detail || {};

      if (!latitude || !longitude) return;

      setTimeout(() => {
        map.flyTo([latitude, longitude], 15, {
          duration: 1.8,
        });
      }, 100);
    };

    window.addEventListener("focusIncident", handler);
    return () => {
      window.removeEventListener("focusIncident", handler);
    };
  }, [map]);

  return null;
}

export default function IncidentMap({ incidents }: IncidentMapProps) {
  // Only display incidents with reliable locality or exact geocoding.
  // Uncertain or city-wide centroid references are kept out of the public map pins.
  const mapVisibleIncidents = incidents.filter(
    (inc) =>
      typeof inc.latitude === "number" &&
      typeof inc.longitude === "number" &&
      !isNaN(inc.latitude) &&
      !isNaN(inc.longitude) &&
      inc.locationPrecision !== "UNKNOWN" &&
      inc.locationPrecision !== "CITY"
  );

  return (
    <div className="h-[420px] sm:h-[500px] lg:h-[72vh] w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative z-10">
      <MapContainer
        center={[12.9716, 77.5946]}
        zoom={11}
        scrollWheelZoom={false}
        className="h-full w-full"
        maxZoom={17}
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

        <FocusMap />

        {mapVisibleIncidents.map((incident, index) => (
          <Marker
            key={incident.id}
            position={[
              (incident.latitude || 12.9716) + index * 0.0001,
              (incident.longitude || 77.5946) + index * 0.0001,
            ]}
            icon={getMarkerIcon(incident.threatLevel, incident.primarySourceType)}
          >
            <Popup>
              <div className="text-slate-900 p-1 min-w-[210px] max-w-[270px]">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                    {incident.primarySourceType === "news"
                      ? incident.publisherName
                        ? `News: ${incident.publisherName}`
                        : "News"
                      : incident.primarySourceType || "Community"}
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

                <p className="text-xs text-slate-600 mt-1">
                  📍 {incident.location}
                </p>

                <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-200">
                  <span>Status: <b>{incident.verificationStatus}</b></span>
                  <span>{incident.reportsCount || 1} report(s)</span>
                </div>

                <div className="mt-2.5 flex items-center gap-2">
                  {incident.articleUrl && (
                    <a
                      href={incident.articleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 text-center text-xs font-semibold py-1.5 px-2 rounded-lg bg-amber-500/15 text-amber-900 border border-amber-500/30 hover:bg-amber-500/25 transition"
                    >
                      Original Source ↗
                    </a>
                  )}

                  <a
                    href={`/incident/${incident.id}`}
                    className="flex-1 text-center text-xs font-semibold py-1.5 px-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition"
                  >
                    Details →
                  </a>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
