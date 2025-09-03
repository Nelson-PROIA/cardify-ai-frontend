"use client";

import { useEffect, useState } from "react";
import { useClerk, useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

export default function SSOCallbackPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  
  const { handleRedirectCallback } = useClerk();
  const { signUp, isLoaded } = useSignUp();
  const router = useRouter();

  useEffect(() => {
    if (!isLoaded) return;

    const handleOAuthCallback = async () => {
      try {
        console.log("Handling OAuth callback...");
        console.log("Sign-up object:", signUp);
        console.log("Sign-up status:", signUp?.status);
        console.log("Missing fields:", signUp?.missingFields);

        // Check if we have missing fields BEFORE calling handleRedirectCallback
        if (signUp && signUp.missingFields && signUp.missingFields.length > 0) {
          console.log("Missing fields detected:", signUp.missingFields);
          
          // Redirect to our custom complete-profile page
          router.push("/complete-profile");
          return;
        }

        // Only call handleRedirectCallback if no missing fields
        console.log("No missing fields, processing OAuth callback...");
        const result = await handleRedirectCallback({});
        
        console.log("OAuth callback result:", result);

        if (signUp?.status === "complete") {
          // OAuth successful, redirect to dashboard
          console.log("OAuth complete, redirecting to dashboard");
          setTimeout(() => {
            window.location.href = "/dashboard";
          }, 500);
        } else {
          console.log("OAuth not complete");
          setError("OAuth verification failed. Please try again.");
          setIsLoading(false);
        }
      } catch (err: any) {
        console.error("OAuth callback error:", err);
        setError("An error occurred during OAuth verification. Please try again.");
        setIsLoading(false);
      }
    };

    handleOAuthCallback();
  }, [isLoaded, signUp, handleRedirectCallback, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Completing OAuth verification...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md mb-4">
            {error}
          </div>
          <button 
            onClick={() => router.push("/sign-up")}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-md shadow-sm"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return null;
}
