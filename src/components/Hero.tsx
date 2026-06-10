import LoginButton from "./LoginButton";
export default function Hero() {
  return (
    <section className="flex flex-col items-center justify-center text-center px-6 py-32">

      <p className="uppercase tracking-[0.3em] text-red-400 mb-4 text-sm">
        Community Safety Platform
      </p>

      <h1 className="text-6xl md:text-8xl font-black leading-tight max-w-5xl">
        Report. Track. <br />
        Stay Safe.
      </h1>

      <p className="text-gray-400 max-w-2xl mt-8 text-lg leading-relaxed">
        Real-time community-powered incident reporting platform
        designed to improve public safety awareness through live alerts,
        geolocation tracking, and emergency response systems.
      </p>

      <div className="flex gap-4 mt-10">
        <LoginButton />

        <button className="border border-white/20 hover:border-white/40 transition px-6 py-3 rounded-2xl font-semibold">
          Live Map
        </button>
      </div>
    </section>
  );
}