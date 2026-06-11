"use client";

import { auth, logout } from "@/firebase/auth";
import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";

export default function UserProfile() {

  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();

  }, []);

  if (!user) return null;

  return (
    <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50">

      <div className="backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl px-4 py-3 sm:px-6 sm:py-4 flex items-center gap-3 shadow-2xl min-w-[220px] sm:min-w-[320px]">

        <img
          src={user.photoURL || ""}
          alt="profile"
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-white/10"
        />

        <div className="flex-1">
          <p className="font-semibold text-sm sm:text-lg text-white">
            {user.displayName}
          </p>

          <p className="text-gray-400 text-xs sm:text-sm">
            Logged in
          </p>
        </div>

        <button
          onClick={logout}
          className="text-red-400 hover:text-red-300 text-sm sm:text-base transition-colors"
        >
          Logout
        </button>

      </div>

    </div>
  );
}