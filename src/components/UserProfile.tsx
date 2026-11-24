"use client";

import { auth, logout, signInWithGoogle } from "@/firebase/auth";
import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";

export default function UserProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setImgError(false);
    });

    return () => unsubscribe();
  }, []);

  if (!user) {
    return (
      <button
        onClick={signInWithGoogle}
        className="text-xs sm:text-sm font-medium px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-all duration-200 flex items-center gap-2"
        aria-label="Sign in with Google"
      >
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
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
        <span>Sign In</span>
      </button>
    );
  }

  const userInitial = user.displayName ? user.displayName.charAt(0).toUpperCase() : "U";

  return (
    <div className="flex items-center gap-2 sm:gap-3 backdrop-blur-xl bg-white/[0.05] border border-white/10 rounded-2xl px-2.5 py-1.5 sm:px-3 sm:py-1.5 shadow-lg">
      {user.photoURL && !imgError ? (
        <img
          src={user.photoURL}
          alt={user.displayName || "User avatar"}
          onError={() => setImgError(true)}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-white/20 shrink-0"
        />
      ) : (
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-cyan-600/40 border border-cyan-400/30 flex items-center justify-center font-bold text-xs sm:text-sm text-cyan-200 shrink-0">
          {userInitial}
        </div>
      )}

      <div className="flex flex-col min-w-0 pr-1">
        <span className="font-medium text-xs sm:text-sm text-white truncate max-w-[90px] sm:max-w-[140px] leading-tight">
          {user.displayName || "Authenticated"}
        </span>
        <span className="text-[10px] text-gray-400 leading-none">Online</span>
      </div>

      <button
        onClick={logout}
        className="text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 px-2 py-1 rounded-lg transition-colors shrink-0"
        title="Sign Out"
      >
        Logout
      </button>
    </div>
  );
}