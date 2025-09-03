"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Mail, Clock, RefreshCw, Loader2 } from "lucide-react";

interface EmailVerificationProps {
  email: string;
  onBack: () => void;
  className?: string;
}

export function EmailVerification({ 
  email, 
  onBack, 
  className,
  ...props 
}: EmailVerificationProps & React.ComponentProps<"div">) {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState("");
  const [canResend, setCanResend] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [verificationId, setVerificationId] = useState<string | null>(null);
  
  const { signUp, isLoaded } = useSignUp();
  const router = useRouter();

  // Store verification attempt ID in localStorage to prevent refresh bypass
  useEffect(() => {
    const storedVerificationId = localStorage.getItem('cardify_verification_id');
    const storedTimestamp = localStorage.getItem('cardify_verification_timestamp');
    
    if (storedVerificationId && storedTimestamp) {
      const elapsed = Math.floor((Date.now() - parseInt(storedTimestamp)) / 1000);
      const remaining = Math.max(0, 60 - elapsed);
      
      setVerificationId(storedVerificationId);
      setCountdown(remaining);
      setCanResend(remaining === 0);
    } else {
      // Generate new verification ID
      const newVerificationId = Date.now().toString();
      setVerificationId(newVerificationId);
      localStorage.setItem('cardify_verification_id', newVerificationId);
      localStorage.setItem('cardify_verification_timestamp', Date.now().toString());
    }
  }, []);

  // Countdown timer
  useEffect(() => {
    if (countdown > 0 && !canResend) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
        // Update timestamp in localStorage
        localStorage.setItem('cardify_verification_timestamp', (Date.now() - (60 - countdown + 1) * 1000).toString());
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      setCanResend(true);
    }
    return undefined;
  }, [countdown, canResend]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || !code.trim()) return;

    setIsLoading(true);
    setError("");

    try {
      const result = await signUp.attemptEmailAddressVerification({
        code: code.trim(),
      });

      if (result.status === "complete") {
        // Clear verification data from localStorage
        localStorage.removeItem('cardify_verification_id');
        localStorage.removeItem('cardify_verification_timestamp');
        
        // Keep loading state active until redirect
        setTimeout(() => {
          // Force a full page reload to ensure user state is properly loaded
          window.location.href = "/dashboard";
        }, 500);
      } else {
        setError("Verification incomplete. Please try again.");
        setIsLoading(false);
      }
    } catch (err: any) {
      console.error("Verification error:", err);
      setError(err.errors?.[0]?.message || "Invalid verification code. Please try again.");
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!isLoaded || !canResend) return;

    setIsResending(true);
    setError("");

    try {
      await signUp.prepareEmailAddressVerification({
        strategy: "email_code",
      });

      // Reset countdown and generate new verification ID
      setCountdown(60);
      setCanResend(false);
      const newVerificationId = Date.now().toString();
      setVerificationId(newVerificationId);
      localStorage.setItem('cardify_verification_id', newVerificationId);
      localStorage.setItem('cardify_verification_timestamp', Date.now().toString());
      
      setCode(""); // Clear the input
    } catch (err: any) {
      console.error("Resend error:", err);
      setError(err.errors?.[0]?.message || "Failed to resend verification code. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Verify your email
          </CardTitle>
          <CardDescription>
            We&apos;ve sent a 6-digit verification code to
            <br />
            <strong>{email}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-6">
              {error && (
                <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md text-center">
                  {error}
                </div>
              )}
              
              <div className="grid gap-3">
                <Label htmlFor="code" className="text-center">
                  Verification code
                </Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  className="text-center text-2xl tracking-widest font-mono border-gray-200 focus:border-purple-500 focus:ring-purple-500 h-14"
                  autoComplete="one-time-code"
                  required
                />
                <p className="text-xs text-muted-foreground text-center">
                  Check your email inbox and spam folder
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <Button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-sm h-12"
                  disabled={isLoading || !isLoaded || code.length !== 6}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify email"
                  )}
                </Button>

                <div className="flex items-center justify-center gap-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={onBack}
                    className="text-gray-600 hover:text-gray-800"
                  >
                    ← Back
                  </Button>
                  
                  <div className="h-4 w-px bg-gray-300"></div>
                  
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleResend}
                    disabled={!canResend || isResending || !isLoaded}
                    className="text-purple-600 hover:text-purple-700 disabled:text-gray-400"
                  >
                    {isResending ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                        Sending...
                      </>
                    ) : canResend ? (
                      "Resend code"
                    ) : (
                      <>
                        <Clock className="h-4 w-4 mr-1" />
                        Resend in {formatTime(countdown)}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
      
      <div className="text-muted-foreground text-center text-xs text-balance">
        Didn&apos;t receive the code? Check your spam folder or try resending        .
      </div>
      

    </div>
  );
}
