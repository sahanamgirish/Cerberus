import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function IncidentDetailLoading() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[5%] left-[-10%] h-[35rem] w-[35rem] rounded-full bg-cyan-500/10 blur-[140px]" />
        <div className="absolute top-[35%] right-[-10%] h-[40rem] w-[40rem] rounded-full bg-purple-600/10 blur-[160px]" />
        <div className="absolute bottom-[10%] left-[20%] h-[30rem] w-[30rem] rounded-full bg-red-600/10 blur-[150px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 max-w-6xl mx-auto w-full">
          {/* Breadcrumb Skeleton */}
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-6 animate-pulse">
            <div className="h-4 w-24 bg-white/10 rounded-md" />
            <span>/</span>
            <div className="h-4 w-32 bg-white/10 rounded-md" />
            <span>/</span>
            <div className="h-4 w-16 bg-white/10 rounded-md" />
          </div>

          {/* 1. Header Card Skeleton */}
          <header className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-8 mb-8 shadow-2xl animate-pulse">
            {/* Top Badges Row Skeleton */}
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <div className="h-6 w-24 rounded-full bg-white/10" />
              <div className="h-6 w-28 rounded-full bg-white/10" />
              <div className="h-6 w-28 rounded-full bg-white/10" />
              <div className="h-6 w-32 rounded-full bg-white/10" />
              <div className="h-4 w-28 ml-auto bg-white/5 rounded-md hidden sm:block" />
            </div>

            {/* Title Skeleton */}
            <div className="space-y-2 mb-4">
              <div className="h-8 sm:h-10 w-4/5 bg-white/15 rounded-xl" />
              <div className="h-8 sm:h-10 w-2/5 bg-white/10 rounded-xl" />
            </div>

            {/* Metadata Line Skeleton */}
            <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-white/10">
              <div className="h-4 w-36 bg-white/10 rounded-md" />
              <div className="h-4 w-28 bg-white/10 rounded-md" />
              <div className="h-4 w-40 bg-white/10 rounded-md" />
            </div>
          </header>

          {/* 2. Desktop Two-Column Layout (7:5) Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
            {/* Left Column (7 cols): Narrative & Map */}
            <div className="lg:col-span-7 space-y-6">
              {/* Narrative Card Skeleton */}
              <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-xl animate-pulse">
                <div className="h-5 w-48 bg-white/15 rounded-md mb-4" />
                <div className="space-y-2.5 mb-4">
                  <div className="h-4 w-full bg-white/10 rounded-md" />
                  <div className="h-4 w-11/12 bg-white/10 rounded-md" />
                  <div className="h-4 w-3/4 bg-white/10 rounded-md" />
                </div>
                <div className="pt-4 border-t border-white/10">
                  <div className="h-4 w-40 bg-white/10 rounded-md" />
                </div>
              </section>

              {/* Geographic Pin Skeleton */}
              <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-7 shadow-xl animate-pulse">
                <div className="flex justify-between items-center mb-4">
                  <div className="h-5 w-44 bg-white/15 rounded-md" />
                  <div className="h-4 w-28 bg-white/10 rounded-md" />
                </div>
                <div className="h-64 sm:h-72 w-full rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full border-2 border-cyan-400/40 border-t-cyan-400 animate-spin" />
                </div>
                <div className="h-3 w-48 bg-white/5 rounded-md mt-3" />
              </section>
            </div>

            {/* Right Column (5 cols): Severity & Confidence Panels */}
            <div className="lg:col-span-5 space-y-6">
              {/* Severity Panel Skeleton */}
              <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 shadow-xl animate-pulse">
                <div className="flex justify-between items-center mb-5">
                  <div>
                    <div className="h-4 w-36 bg-red-500/20 rounded-md mb-1" />
                    <div className="h-3 w-44 bg-white/5 rounded-md" />
                  </div>
                  <div className="h-8 w-14 bg-white/15 rounded-lg" />
                </div>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="h-3 w-32 bg-white/10 rounded-md" />
                    <div className="h-2 w-full bg-white/5 rounded-full" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-3 w-28 bg-white/10 rounded-md" />
                    <div className="h-2 w-full bg-white/5 rounded-full" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-3 w-36 bg-white/10 rounded-md" />
                    <div className="h-2 w-full bg-white/5 rounded-full" />
                  </div>
                </div>
              </section>

              {/* Confidence Panel Skeleton */}
              <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 shadow-xl animate-pulse">
                <div className="flex justify-between items-center mb-5">
                  <div>
                    <div className="h-4 w-40 bg-cyan-500/20 rounded-md mb-1" />
                    <div className="h-3 w-44 bg-white/5 rounded-md" />
                  </div>
                  <div className="h-8 w-14 bg-white/15 rounded-lg" />
                </div>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="h-3 w-28 bg-white/10 rounded-md" />
                    <div className="h-2 w-full bg-white/5 rounded-full" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-3 w-32 bg-white/10 rounded-md" />
                    <div className="h-2 w-full bg-white/5 rounded-full" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-3 w-24 bg-white/10 rounded-md" />
                    <div className="h-2 w-full bg-white/5 rounded-full" />
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* 3. Timeline Skeleton */}
          <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl mb-8 animate-pulse">
            <div className="h-5 w-56 bg-white/15 rounded-md mb-6" />
            <div className="pl-6 border-l-2 border-white/10 space-y-4">
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
                <div className="h-4 w-48 bg-white/10 rounded-md" />
                <div className="h-3 w-full bg-white/5 rounded-md" />
              </div>
            </div>
          </section>

          {/* 4. Attribution Skeleton */}
          <section className="backdrop-blur-xl bg-white/[0.03] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl mb-12 animate-pulse">
            <div className="h-5 w-64 bg-white/15 rounded-md mb-6" />
            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="h-4 w-40 bg-white/10 rounded-md" />
              <div className="h-4 w-3/4 bg-white/10 rounded-md" />
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}
