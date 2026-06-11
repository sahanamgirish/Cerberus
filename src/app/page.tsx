import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import IncidentFeed from "@/components/IncidentFeed";
import UserProfile from "@/components/UserProfile";
import ReportModal from "@/components/ReportModal";
import MapSection from "@/components/MapSection";
import StatsBar from "@/components/StatsBar";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">

      <div className="absolute inset-0 overflow-hidden pointer-events-none">

        <div className="absolute top-[5%] left-[-10%] h-[35rem] w-[35rem] rounded-full bg-cyan-500/20 blur-[140px] animate-pulse" />

        <div className="absolute bottom-[0%] right-[-10%] h-[30rem] w-[30rem] rounded-full bg-red-500/20 blur-[140px] animate-pulse" />

        <div className="absolute top-[35%] left-[35%] h-[25rem] w-[25rem] rounded-full bg-blue-500/15 blur-[120px] animate-pulse" />

      </div>
      <div className="relative z-10">

        <UserProfile />
        <Navbar />
        <Hero />
        <StatsBar />
        <MapSection />
        <IncidentFeed />
        <ReportModal />
        <Footer />

      </div>

    </main>
  );
}