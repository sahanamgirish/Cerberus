"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, signInWithGoogle } from "@/firebase/auth";
import ReportWizard from "@/components/report/ReportWizard";
import Navbar from "@/components/Navbar";
import { Lock } from "lucide-react";

export default function ReportPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error("Sign-in error:", err);
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden">
      {/* Ambient Lighting Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[5%] left-[-10%] h-[35rem] w-[35rem] rounded-full bg-cyan-500/10 blur-[140px]" />
        <div className="absolute bottom-[5%] right-[-10%] h-[35rem] w-[35rem] rounded-full bg-red-600/15 blur-[150px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 px-4 sm:px-6 py-10 max-w-4xl mx-auto w-full">
          {loading ? (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
              <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-xs text-gray-400 font-medium">Verifying Cerberus credentials...</p>
            </div>
          ) : !user ? (
            /* Protected Route Authentication Gate */
            <div className="max-w-md mx-auto backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl p-8 sm:p-10 text-center shadow-2xl mt-10">
              <div className="w-14 h-14 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-red-500/20">
                <Lock className="w-6 h-6" />
              </div>

              <h2 className="text-2xl font-bold text-white mb-2">
                Authentication Required
              </h2>

              <p className="text-xs sm:text-sm text-gray-400 mb-6 leading-relaxed">
                To prevent spam, coordinate fabrication, and ensure accountability, Cerberus requires authentication before submitting incident reports.
              </p>

              <button
                onClick={handleSignIn}
                disabled={isSigningIn}
                className="w-full py-3.5 px-6 rounded-2xl bg-white text-black font-semibold text-sm hover:bg-gray-200 transition active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isSigningIn ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Sign in with Google to Continue</span>
                  </>
                )}
              </button>

              <div className="mt-6 text-xs text-gray-500">
                You can still choose to submit the report <b className="text-gray-400">anonymously</b> in Step 3.
              </div>

              <div className="mt-6 pt-4 border-t border-white/10">
                <Link href="/" className="text-xs text-gray-400 hover:text-white transition">
                  ← Return to Live Map
                </Link>
              </div>
            </div>
          ) : (
            <ReportWizard />
          )}
        </main>
      </div>
    </div>
  );
}