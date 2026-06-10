import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import IncidentFeed from "@/components/IncidentFeed";
import UserProfile from "@/components/UserProfile";
import ReportModal from "@/components/ReportModal";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden relative">

      {/* Background Glow */}
      <div className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] bg-red-500 opacity-20 blur-3xl rounded-full" />

      <div className="absolute bottom-[-100px] right-[-100px] w-[400px] h-[400px] bg-blue-500 opacity-20 blur-3xl rounded-full" />

      <UserProfile />
      <Navbar />
      <Hero />
      <IncidentFeed />
      <ReportModal />

    </main>
  );
}