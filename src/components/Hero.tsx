"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, signInWithGoogle } from "@/firebase/auth";

export default function Hero() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  const handleReportIncident = async () => {
    if (user) {
      router.push("/report");
    } else {
      setIsAuthenticating(true);
      try {
        await signInWithGoogle();
        router.push("/report");
      } catch (error) {
        console.error("Authentication failed during report trigger:", error);
      } finally {
        setIsAuthenticating(false);
      }
    }
  };

  return (
    <section className="flex flex-col items-center justify-center text-center px-6 sm:px-8 py-20 sm:py-28 relative z-10">
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 mb-6 text-xs sm:text-sm font-semibold tracking-wider uppercase">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
        <span>Community Safety Intelligence</span>
      </div>

      <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-tight max-w-5xl px-4 sm:px-6">
        Report. Track. <br />
        <span className="bg-gradient-to-r from-white via-slate-200 to-red-400 bg-clip-text text-transparent">
          Stay Safe.
        </span>
      </h1>

      <p className="text-gray-400 max-w-2xl mt-6 text-base sm:text-lg leading-relaxed px-4">
        Real-time, multi-source public safety intelligence combining verified community
        reports with regional news feeds, geospatial threat mapping, and transparent corroboration.
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-4 mt-10 w-full sm:w-auto px-6">
        <button
          onClick={handleReportIncident}
          disabled={isAuthenticating}
          className="w-full sm:w-auto px-8 py-3.5 sm:py-4 rounded-2xl bg-red-600 hover:bg-red-500 active:scale-95 text-white font-semibold transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isAuthenticating ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Authenticating...</span>
            </>
          ) : (
            <>
              <span>Report Incident</span>
              <span className="text-red-200">→</span>
            </>
          )}
        </button>

        {!user && (
          <button
            onClick={signInWithGoogle}
            className="w-full sm:w-auto px-7 py-3.5 sm:py-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all duration-300 backdrop-blur-md"
          >
            Sign In with Google
          </button>
        )}

        <a
          href="#live-map"
          className="w-full sm:w-auto px-7 py-3.5 sm:py-4 rounded-2xl border border-white/15 hover:border-red-500/50 hover:bg-white/[0.03] text-gray-300 hover:text-white transition-all text-center"
        >
          Explore Live Map
        </a>
      </div>
    </section>
  );
}