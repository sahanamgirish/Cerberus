import { verifyIncident } from "@/firebase/firestore";

type IncidentCardProps = {
  id: string;
  title: string;
  location: string;
  threatLevel: string;
  incidentType: string;
  verificationStatus: string;
  reportsCount: number;
  latitude?: number;
  longitude?: number;
};

export default function IncidentCard({
  id,
  title,
  location,
  threatLevel,
  longitude,
  latitude,
  incidentType,
  verificationStatus,
  reportsCount,
}: IncidentCardProps) {
  return (
    <div
      className={`backdrop-blur-xl bg-black/40 border rounded-[28px] p-8
  transition-all duration-500 ease-out
  hover:-translate-y-2 hover:scale-[1.015]
  hover:shadow-2xl

  ${threatLevel === "Critical"
          ? "border-red-500/20 hover:border-red-500/50 hover:shadow-red-500/20"

          : threatLevel === "High"
            ? "border-orange-500/20 hover:border-orange-500/50 hover:shadow-orange-500/20"

            : threatLevel === "Medium"
              ? "border-yellow-500/20 hover:border-yellow-500/50 hover:shadow-yellow-500/20"

              : "border-green-500/20 hover:border-green-500/50 hover:shadow-green-500/20"
        }
`}
    >

      {/* TOP ROW */}
      <div className="flex items-start justify-between">

        <div>
          <p className="text-sm text-gray-500">
            {reportsCount} confirmations
          </p>

          <p className="text-gray-500 text-sm mt-2">
            {incidentType}
          </p>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-sm font-medium
          ${threatLevel === "Critical"
              ? "bg-red-600/20 text-red-500"
              : threatLevel === "High"
                ? "bg-orange-500/20 text-orange-400"
                : threatLevel === "Medium"
                  ? "bg-yellow-500/20 text-yellow-400"
                  : "bg-green-500/20 text-green-400"
            }`}
        >
          {threatLevel}
        </span>
      </div>

      {/* TITLE */}
      <div className="mt-6">
        <h3 className="text-4xl font-bold leading-tight">
          {title}
        </h3>

        <p className="text-gray-400 mt-4">
          📍 {location}
        </p>
      </div>

      {/* BOTTOM SECTION */}
      <div className="flex items-center justify-between mt-8">

        {/* LEFT SIDE */}
        <div>
          <span
            className={`text-sm font-medium ${verificationStatus === "Verified"
              ? "text-green-400"
              : "text-yellow-400"
              }`}
          >
            {verificationStatus}
          </span>
        </div>

        {/* RIGHT SIDE BUTTONS */}
        <div className="flex items-center gap-3">

          <button
            onClick={() => verifyIncident(id)}
            className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 transition-all"
          >
            Verify
          </button>

          <button
            onClick={() => {
              window.dispatchEvent(
                new CustomEvent("focusIncident", {
                  detail: {
                    latitude,
                    longitude,
                  },
                })
              );

              document
                .getElementById("live-map")
                ?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
            }}
            className="px-6 py-3 rounded-2xl bg-[#112240] text-cyan-200 border border-cyan-500/20 hover:bg-[#17315c] transition-all duration-300"
          >
            Show on Map
          </button>

        </div>
      </div>
    </div>
  );
}