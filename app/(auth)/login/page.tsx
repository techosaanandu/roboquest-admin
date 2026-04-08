"use client";

import { useState } from "react";
import { signInWithPopup, GoogleAuthProvider, signInWithCustomToken } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      // 1. Initial Google Sign-in to get the ID Token
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();

      // 2. Send ID Token to your custom backend
      // Replace with your actual backend endpoint
      const response = await fetch('http://192.168.1.192:8080/v1/admin-auth/login', {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          'X-Firebase-AppCheck': "anandu"
        },
        body: JSON.stringify({ FirebaseIdToken: idToken }),
      });

      if (!response.ok) {
        let errorMsg = "Backend authentication failed";
        try {
          const errorData = await response.json();
          console.error("Backend error details:", errorData);
          errorMsg = errorData.message || errorData.error || errorMsg;
        } catch (e) {
          console.error("Could not parse backend error response");
        }
        throw new Error(errorMsg);
      }

      const data = await response.json();
      console.log("Backend response data:", data);

      // Extract token - check for common keys like access_token, accessToken, token, or customToken
      let token = "";
      if (typeof data === "string") {
        token = data.trim();
      } else if (data && typeof data === "object") {
        token = (data.access_token ).trim();
      }
      
      if (!token) {
        console.error("No token found in backend response. Full response:", data);
        throw new Error("No authentication token received from backend");
      }

      console.log("Firebase Custom Token received, attempting login...");

      // 3. Authenticate with Firebase using the custom token from your server
      try {
        await signInWithCustomToken(auth, token);
        console.log("Login successful!");
        router.push("/dashboard");
      } catch (firebaseError: any) {
        console.error("Firebase Custom Token Error:", firebaseError);
        throw new Error(`Firebase Auth failed: ${firebaseError.code} - ${firebaseError.message}`);
      }
    } catch (error: any) {
      console.error("Login failed:", error);
      alert(error.message || "Authentication failed. Please check if your backend is running and configured correctly.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
      <div className="w-full max-w-md gap-6 rounded-2xl border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mb-8 text-center">
          <h1 className="bg-gradient-to-r from-white to-purple-200 bg-clip-text text-4xl font-bold text-transparent">
            Admin Portal
          </h1>
          <p className="mt-2 text-purple-100">Kids Learning App Management</p>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="group flex w-full items-center justify-center gap-3 rounded-xl bg-white px-6 py-4 font-semibold text-gray-900 shadow-lg transition-all hover:scale-[1.02] hover:bg-gray-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
          )}
          <span className="text-lg">
            {isLoading ? "Signing in..." : "Sign in with Google"}
          </span>
        </button>
      </div>
    </div>
  );
}
