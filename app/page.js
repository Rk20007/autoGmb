"use client";

import { signIn } from "next-auth/react";
import Image from "next/image";

export default function Signin() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-50 to-blue-200">
      <div className="relative max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl border border-gray-200">
        {/* Logo */}
        

        <h1 className="text-3xl font-extrabold text-gray-800 mb-4 text-center">
          Welcome to Auto Management GMB
        </h1>
        <p className="text-center text-gray-500 mb-8">
          Sign in with your Google account to manage your business dashboard.
        </p>

        <button
          onClick={() => signIn("google")}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-md"
        >
         
          Sign in with Google
        </button>

        <p className="mt-6 text-center text-gray-400 text-sm">
          By signing in, you agree to our{" "}
          <a href="#" className="text-blue-600 hover:underline">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="#" className="text-blue-600 hover:underline">
            Privacy Policy
          </a>.
        </p>
      </div>
    </div>
  );
}
