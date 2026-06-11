export default function StatsBar() {
    const stats = [
        {
            label: "Reports Today",
            value: "128",
            color: "text-cyan-400",
            glow: "shadow-cyan-500/20",
        },
        {
            label: "Verified Incidents",
            value: "42",
            color: "text-green-400",
            glow: "shadow-green-500/20",
        },
        {
            label: "Critical Alerts",
            value: "7",
            color: "text-red-400",
            glow: "shadow-red-500/20",
        },
        {
            label: "Active Watchers",
            value: "89",
            color: "text-yellow-400",
            glow: "shadow-yellow-500/20",
        },
    ];

    return (
        <section className="relative z-10 px-6 md:px-12 mt-10 mb-16">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className={`backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 shadow-2xl ${stat.glow}`}
                    >
                        <p className="text-sm text-gray-400 mb-2">
                            {stat.label}
                        </p>

                        <h3 className={`text-3xl font-bold ${stat.color}`}>
                            {stat.value}
                        </h3>
                    </div>
                ))}
            </div>
        </section>
    );
}