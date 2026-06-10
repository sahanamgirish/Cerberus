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
    <div className="fixed top-6 right-6 backdrop-blur-xl bg-white/10 border border-white/10 rounded-2xl px-4 py-3 flex items-center gap-4 z-50">

      <img
        src={user.photoURL || ""}
        alt="profile"
        className="w-10 h-10 rounded-full"
      />

      <div>
        <p className="font-semibold text-sm">
          {user.displayName}
        </p>

        <p className="text-gray-400 text-xs">
          Logged in
        </p>
      </div>

      <button
        onClick={logout}
        className="text-red-400 hover:text-red-300 text-sm"
      >
        Logout
      </button>

    </div>
  );
}