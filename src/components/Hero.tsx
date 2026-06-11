"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, signInWithGoogle } from "@/firebase/auth";

export default function Hero() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {

    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
      }
    );

    return () => unsubscribe();

  }, []);

  return (
    <section className="flex flex-col items-center justify-center text-center px-6 sm:px-8 py-24 sm:py-32">

      <p className="uppercase tracking-[0.3em] text-red-400 mb-4 text-sm">
        Community Safety Platform
      </p>

      <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-tight max-w-5xl px-4 sm:px-6">
        Report. Track. <br />
        Stay Safe.
      </h1>

      <p className="text-gray-400 max-w-2xl mt-8 text-lg leading-relaxed">
        Real-time community-powered incident reporting platform
        designed to improve public safety awareness through live alerts,
        geolocation tracking, and emergency response systems.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 mt-10 w-full sm:w-auto px-6">

        {user ? (

          <button
            onClick={() => {
              const section = document.getElementById("report-section");

              section?.scrollIntoView({
                behavior: "smooth",
                block: "center",
              });
            }}
            className="px-8 py-4 rounded-2xl bg-red-500 hover:bg-red-400 transition-all duration-300 font-semibold"
          >
            Report Incident
          </button>

        ) : (

          <button
            onClick={signInWithGoogle}
            className="px-8 py-4 rounded-2xl bg-white text-black hover:bg-gray-200 transition-all duration-300 font-semibold"
          >
            Sign In / Create Account
          </button>

        )}

        <a
          href="#live-map"
          className="border border-white/20 hover:border-red-500 transition px-8 py-4 rounded-2xl"
        >
          Live Map
        </a>

      </div>
    </section >
  );
}