"use client";

import Link from "next/link";
import UserProfile from "./UserProfile";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-40 backdrop-blur-xl bg-black/60 border-b border-white/10 px-4 sm:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500 font-black text-sm group-hover:border-red-500/70 group-hover:scale-105 transition-all">
            C
          </div>
          <span className="text-xl font-bold tracking-widest text-white group-hover:text-red-400 transition-colors">
            CERBERUS
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm text-gray-300">
          <Link
            href="/#live-map"
            className="hover:text-white transition-colors"
          >
            Live Map
          </Link>
          <Link
            href="/#live-feed"
            className="hover:text-white transition-colors"
          >
            Incident Feed
          </Link>
          <Link
            href="/report"
            className="text-red-400 hover:text-red-300 font-medium transition-colors"
          >
            Report Incident
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <UserProfile />
        </div>
      </div>
    </nav>
  );
}