import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import IncidentFeed from "@/components/IncidentFeed";
import MapSection from "@/components/MapSection";
import StatsBar from "@/components/StatsBar";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Ambient Atmospheric Lighting Layer */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Top-Left Cyan Atmospheric Aura */}
        <div className="absolute top-[2%] left-[-8%] h-[38rem] w-[38rem] rounded-full bg-cyan-500/15 blur-[150px] animate-pulse" />

        {/* Center-Left Deep Blue Ambient Aura */}
        <div className="absolute top-[32%] left-[25%] h-[30rem] w-[30rem] rounded-full bg-blue-600/10 blur-[140px]" />

        {/* Mid-Right / Bottom-Right Restored Crimson Safety Ambient Glow */}
        <div className="absolute top-[48%] right-[-10%] h-[42rem] w-[42rem] rounded-full bg-red-600/18 blur-[160px] animate-pulse" />

        {/* Deep Bottom-Right Subtle Red Horizon Glow */}
        <div className="absolute bottom-[-5%] right-[5%] h-[32rem] w-[32rem] rounded-full bg-red-500/15 blur-[140px]" />
      </div>

      {/* Interactive Content Layer */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <Hero />
        <StatsBar />
        <MapSection />
        <div id="live-feed">
          <IncidentFeed />
        </div>
        <Footer />
      </div>
    </main>
  );
}