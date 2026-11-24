"use client";

import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";

interface IncidentMiniMapProps {
  latitude: number;
  longitude: number;
  title: string;
  threatLevel: string;
  primarySourceType?: string;
  locationPrecision?: string;
}

const LeafletMap = dynamic(
  async () => {
    const { MapContainer, TileLayer, Marker, Popup, Circle } = await import("react-leaflet");
    const L = (await import("leaflet")).default;

    const THREAT_COLORS: Record<string, string> = {
      Critical: "#ef4444",
      High: "#f97316",
      Medium: "#eab308",
      Low: "#22c55e",
    };
    const SOURCE_COLORS: Record<string, string> = {
      community: "#06B6D4",
      news: "#A78BFA",
      official: "#E2E8F0",
    };

    return function DynamicMiniMap({
      latitude,
      longitude,
      title,
      threatLevel,
      primarySourceType,
      locationPrecision,
    }: IncidentMiniMapProps) {
      const markerColor = THREAT_COLORS[threatLevel] || "#eab308";
      const sourceColor = SOURCE_COLORS[primarySourceType || "community"] || "#06B6D4";
      const isApproximate = locationPrecision === "CITY";

      const markerIcon = L.divIcon({
        className: "",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -18],
        html: `
          <div style="
            position: relative;
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <div style="
              position: absolute;
              inset: 0px;
              border-radius: 9999px;
              background: ${markerColor};
              opacity: 0.35;
              animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
            "></div>
            <div style="
              position: relative;
              width: 26px;
              height: 26px;
              border-radius: 9999px;
              background: rgba(10, 15, 30, 0.95);
              border: ${isApproximate ? "2px dashed " + sourceColor : "2.5px solid " + sourceColor};
              box-shadow: 0 0 14px ${sourceColor}99, inset 0 0 8px ${markerColor}66;
              display: flex;
              align-items: center;
              justify-content: center;
            ">
              <div style="
                width: 6px;
                height: 6px;
                border-radius: 9999px;
                background: #ffffff;
                box-shadow: 0 0 4px #ffffff;
              "></div>
            </div>
          </div>
        `,
      });

      return (
        <MapContainer
          center={[latitude, longitude]}
          zoom={isApproximate ? 12 : 14}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors & Stadia Maps'
            url="https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png"
          />

          {isApproximate && (
            <Circle
              center={[latitude, longitude]}
              radius={4000}
              pathOptions={{
                color: sourceColor,
                fillColor: sourceColor,
                fillOpacity: 0.12,
                weight: 1.5,
                dashArray: "4, 6",
              }}
            />
          )}

          <Marker position={[latitude, longitude]} icon={markerIcon}>
            <Popup>
              <div className="text-slate-900 text-xs font-semibold p-1">
                {title}
                {isApproximate && (
                  <div className="text-[10px] text-amber-700 mt-0.5 font-normal">
                    Approximate city location
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      );
    };
  },
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full bg-slate-900/60 animate-pulse flex items-center justify-center text-xs text-gray-500">
        Loading spatial pin...
      </div>
    ),
  }
);

export default function IncidentMiniMap(props: IncidentMiniMapProps) {
  return (
    <div className="h-64 sm:h-72 w-full rounded-2xl overflow-hidden border border-white/10 shadow-lg">
      <LeafletMap {...props} />
    </div>
  );
}
