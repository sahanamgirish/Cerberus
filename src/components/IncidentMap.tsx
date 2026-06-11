"use client";

import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
} from "react-leaflet";

import { Icon } from "leaflet";

import { Incident } from "@/types/incident";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import { useEffect, useRef } from "react";

import { useMap } from "react-leaflet";

const getMarkerIcon = (threatLevel: string) => {
    let color = "#22c55e";

    if (threatLevel === "Critical") {
        color = "#ef4444";
    } else if (threatLevel === "High") {
        color = "#f97316";
    } else if (threatLevel === "Medium") {
        color = "#eab308";
    }

    return L.divIcon({
        className: "",
        html: `
      <div style="
        width: 18px;
        height: 18px;
        border-radius: 9999px;
        background: ${color};
        border: 3px solid rgba(255,255,255,0.9);
        box-shadow:
          0 0 12px ${color},
          0 0 24px ${color};
      "></div>
    `,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
    });
};



const createCustomIcon = (color: string) => {
    return L.divIcon({
        className: "custom-marker",
        html: `
      <div
        style="
          width: 24px;
          height: 24px;
          background: ${color};
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 2px solid white;
          box-shadow: 0 0 6px rgba(0,0,0,0.4);
        "
      ></div>
    `,
        iconSize: [24, 24],
        iconAnchor: [12, 24],
        popupAnchor: [0, -24],
    });
};

const getMarkerColor = (threatLevel: string) => {
    switch (threatLevel) {
        case "Critical":
            return "#dc2626"; // dark red

        case "High":
            return "#ef4444";

        case "Medium":
            return "#eab308";

        case "Low":
            return "#22c55e";

        default:
            return "#3b82f6";
    }
};

type IncidentMapProps = {
    incidents: Incident[];
};

function FocusMap() {
    const map = useMap();

    useEffect(() => {
        const handler = (event: any) => {
            const { latitude, longitude } = event.detail;

            if (!latitude || !longitude) return;

            setTimeout(() => {
                map.flyTo([latitude, longitude], 16, {
                    duration: 2,
                });
            }, 300);
        };

        window.addEventListener("focusIncident", handler);

        return () => {
            window.removeEventListener("focusIncident", handler);
        };
    }, [map]);

    return null;
}

export default function IncidentMap({
    incidents,
}: IncidentMapProps) {

    return (
        <div className="h-[420px] sm:h-[520px] lg:h-[80vh] w-full rounded-3xl overflow-hidden border border-white/10">

            <MapContainer
                center={[12.9716, 77.5946]}
                zoom={11}
                scrollWheelZoom={false}
                className="h-full w-full"
                maxZoom={17}
                zoomAnimation={true}
                fadeAnimation={true}
                markerZoomAnimation={true}
            >

                <TileLayer
                    attribution='&copy; OpenStreetMap contributors & Stadia Maps'
                    url="https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png"
                    updateWhenZooming={false}
                    updateWhenIdle={true}
                />

                <FocusMap />

                {
                    incidents.map((incident, index) => {

                        const markerIcon = L.divIcon({

                            iconSize: [24, 24],
                            iconAnchor: [12, 24],
                            popupAnchor: [0, -24],

                            className: "",

                            html: `
  <div
    style="
      position: relative;
      width: 24px;
      height: 24px;
      background: ${getMarkerColor(
                                incident.threatLevel
                            )};

      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);

      border: 2px solid white;

      box-shadow:
        0 0 15px rgba(0,0,0,0.5),
        0 0 20px ${getMarkerColor(
                                incident.threatLevel
                            )};

    "
  >

    <div
      style="
        position:absolute;
        width:10px;
        height:10px;
        background:white;
        border-radius:50%;

        top:5px;
        left:5px;
      "
    ></div>

  </div>
`,

                        });

                        return (

                            <Marker
                                key={incident.id}
                                position={[
                                    (incident.latitude || 12.9716) + index * 0.0003,
                                    (incident.longitude || 77.5946) + index * 0.0003,
                                ]}
                                icon={getMarkerIcon(incident.threatLevel)}
                            >

                                <Popup>

                                    <div className="text-black">

                                        <h3 className="font-bold text-lg">
                                            {incident.title}
                                        </h3>

                                        <p>{incident.location}</p>

                                        <p>
                                            Threat: {incident.threatLevel}
                                        </p>

                                    </div>

                                </Popup>

                            </Marker>

                        );

                    })
                }
            </MapContainer >

        </div >
    );
} 