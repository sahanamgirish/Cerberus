import L from "leaflet";

type ThreatLevel =
    | "Critical"
    | "High"
    | "Medium"
    | "Low";

const MARKERS = {
    Critical: {
        color: "#DC2626",
        icon: "S",
        shadow: "rgba(220,38,38,.55)",
    },

    High: {
        color: "#F97316",
        icon: "!",
        shadow: "rgba(249,115,22,.55)",
    },

    Medium: {
        color: "#EAB308",
        icon: "•",
        shadow: "rgba(234,179,8,.55)",
    },

    Low: {
        color: "#22C55E",
        icon: "✓",
        shadow: "rgba(34,197,94,.55)",
    },
};

export function createMarker(
    level: ThreatLevel
) {
    const marker = MARKERS[level];

    return L.divIcon({

        className: "",

        iconSize: [42, 42],

        iconAnchor: [21, 42],

        popupAnchor: [0, -40],

        html: `
<div
style="
position:relative;

width:42px;
height:42px;

display:flex;
align-items:center;
justify-content:center;

backdrop-filter:blur(12px);

background:rgba(17,24,39,.92);

border:1px solid rgba(255,255,255,.08);

border-radius:16px;

box-shadow:
0 8px 28px rgba(0,0,0,.45),
0 0 24px ${marker.shadow};

">

<div
style="
font-size:18px;
font-weight:700;
color:${marker.color};
">

${marker.icon}

</div>

<div
style="
position:absolute;
bottom:-6px;

width:12px;
height:12px;

background:rgba(17,24,39,.92);

transform:rotate(45deg);

border-right:1px solid rgba(255,255,255,.08);
border-bottom:1px solid rgba(255,255,255,.08);
">

</div>

</div>
`
    });
}