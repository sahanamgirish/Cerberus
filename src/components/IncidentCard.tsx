import { verifyIncident } from "@/firebase/firestore";
type IncidentCardProps = {
  id: string;
  title: string;
  location: string;
  threatLevel: string;
  incidentType: string;
  verificationStatus: string;
  reportsCount: number;
};

export default function IncidentCard({
  id,
  title,
  location,
  threatLevel,
  incidentType,
  verificationStatus,
  reportsCount,
}: IncidentCardProps) {

  return (
    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6 hover:border-red-500/40 transition duration-300">

      <div className="flex items-center justify-between mb-4">

        <span
          className={`px-3 py-1 rounded-full text-sm font-medium
          ${
            threatLevel === "Critical"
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

        <p className="text-gray-500 text-sm">
          {incidentType}
        </p>

      </div>

      <h3 className="text-2xl font-bold mb-2">
        {title}
      </h3>

      <p className="text-gray-400">
        📍 {location}
      </p>

      <div className="flex items-center justify-between mt-6">

  <div className="flex items-center gap-3">

    <span
      className={`text-sm font-medium
      ${
        verificationStatus === "Verified"
          ? "text-green-400"
          : "text-yellow-400"
      }`}
    >
      {verificationStatus}
    </span>

    <span className="text-gray-500 text-sm">
      {reportsCount} confirmations
    </span>

  </div>

  <button
    onClick={() => verifyIncident(id)}
    className="bg-white/10 hover:bg-white/20 transition px-4 py-2 rounded-xl text-sm"
  >
    Verify
  </button>

</div>

    </div>
  );
}