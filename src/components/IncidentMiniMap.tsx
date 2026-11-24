"use client";

import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";

interface IncidentMiniMapProps {
  latitude: number;
  longitude: number;
  title: string;
  threatLevel: string;
}

const LeafletMap = dynamic(
  async () => {
    const { MapContainer, TileLayer, Marker, Popup } = await import("react-leaflet");
    const L = (await import("leaflet")).default;

    const markerIcon = L.divIcon({
      className: "",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -30],
      html: `
        <div style="
          width: 32px;
          height: 32px;
          background: #ef4444;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 2px solid white;
          box-shadow: 0 0 15px rgba(239,68,68,0.7);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="transform: rotate(45deg); color: white; font-weight: bold; font-size: 14px;">📍</div>
        </div>
      `,
    });

    return function DynamicMiniMap({ latitude, longitude, title }: IncidentMiniMapProps) {
      return (
        <MapContainer
          center={[latitude, longitude]}
          zoom={14}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors & Stadia Maps'
            url="https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png"
          />
          <Marker position={[latitude, longitude]} icon={markerIcon}>
            <Popup>
              <div className="text-black text-xs font-semibold p-1">
                {title}
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      );
    };
  },
  { ssr: false }
);

export default function IncidentMiniMap(props: IncidentMiniMapProps) {
  return (
    <div className="h-64 sm:h-72 w-full rounded-2xl overflow-hidden border border-white/10 shadow-lg">
      <LeafletMap {...props} />
    </div>
  );
}
