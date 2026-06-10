"use client";

import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "@/firebase/auth";

export default function LoginButton() {

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      alert("Login successful!");
    } catch (error) {
      console.error(error);
      alert("Login failed");
    }
  };

  return (
    <button
      onClick={handleGoogleLogin}
      className="bg-white text-black px-6 py-3 rounded-2xl font-semibold hover:bg-gray-200 transition"
    >
      Sign in with Google
    </button>
  );
}