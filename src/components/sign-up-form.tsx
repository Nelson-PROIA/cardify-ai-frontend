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
import { Badge } from "@/components/ui/badge";
import { EmailVerification } from "@/components/email-verification";
import { useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, X, Loader2 } from "lucide-react";

export function SignUpForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [usernameSuggestions, setUsernameSuggestions] = useState<string[]>([]);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [signUpAttempt, setSignUpAttempt] = useState<any>(null);
  
  const { signUp, isLoaded } = useSignUp();
  const router = useRouter();

  // Generate username suggestions when first name or last name changes
  useEffect(() => {
    if (firstName && lastName) {
      const baseUsername = `${firstName.toLowerCase()}.${lastName.toLowerCase()}`;
      const suggestions = [
        baseUsername,
        `${baseUsername}${Math.floor(Math.random() * 100)}`,
        `${baseUsername}${Math.floor(Math.random() * 1000)}`,
        `${firstName.toLowerCase()}${lastName.toLowerCase()}`,
        `${firstName.toLowerCase()}${lastName.toLowerCase()}${Math.floor(Math.random() * 100)}`,
      ];
      setUsernameSuggestions(suggestions);
      setUsername(baseUsername);
    }
  }, [firstName, lastName]);

  // Check username availability
  const checkUsernameAvailability = async (usernameToCheck: string) => {
    if (!usernameToCheck) return;
    
    setIsCheckingUsername(true);
    setUsernameAvailable(null);
    
    try {
      // This would be a call to your backend to check username availability
      // For now, we'll simulate the check
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Simulate some usernames being taken
      const takenUsernames = ['john.doe', 'jane.smith', 'admin', 'test'];
      const isAvailable = !takenUsernames.includes(usernameToCheck.toLowerCase());
      
      setUsernameAvailable(isAvailable);
    } catch (error) {
      console.error('Error checking username availability:', error);
      setUsernameAvailable(null);
    } finally {
      setIsCheckingUsername(false);
    }
  };

  // Check username when it changes
  useEffect(() => {
    if (username && username.length >= 3) {
      const timeoutId = setTimeout(() => {
        checkUsernameAvailability(username);
      }, 500);
      
      return () => clearTimeout(timeoutId);
    } else {
      setUsernameAvailable(null);
      return undefined;
    }
  }, [username]);

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;

    setIsLoading(true);
    setError("");

    try {
      // Create sign-up attempt with just email and password
      const result = await signUp.create({
        emailAddress: email,
        password,
      });

      if (result.status === "complete") {
        // Sign-up successful, redirect to dashboard
        // Keep loading state active until redirect
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 500);
      } else if (result.status === "missing_requirements") {
        // Store the sign-up attempt and move to step 2
        setSignUpAttempt(result);
        setStep(2);
        setIsLoading(false);
      }
    } catch (err: any) {
      console.error("Sign up error:", err);
      setError(err.errors?.[0]?.message || "An error occurred during sign up");
      setIsLoading(false);
    }
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || !signUpAttempt) return;

    setIsLoading(true);
    setError("");

    try {
      // Update the sign-up attempt with user details
      const result = await signUp.update({
        firstName,
        lastName,
        username,
      });

      if (result.status === "complete") {
        // Sign-up successful, redirect to dashboard
        // Keep loading state active until redirect
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 500);
      } else if (result.status === "missing_requirements") {
        // Prepare email verification
        await signUp.prepareEmailAddressVerification({
          strategy: "email_code",
        });
        // Move to verification step
        setStep(3);
        setIsLoading(false);
      }
    } catch (err: any) {
      console.error("Sign up error:", err);
      setError(err.errors?.[0]?.message || "An error occurred during sign up");
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
    } else if (step === 3) {
      setStep(2);
    }
    setError("");
  };

  const handleGoogleOAuth = async () => {
    if (!isLoaded || !signUp) return;

    try {
      setIsLoading(true);
      setError("");

      console.log("Starting Google OAuth...");

      // Use the standard OAuth flow with signUp
      await signUp.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: "/sso-callback",
        redirectUrlComplete: "/complete-profile",
      });
    } catch (err: any) {
      console.error("Google OAuth error:", err);
      setError("An error occurred during Google OAuth. Please try again.");
      setIsLoading(false);
    }
  };

  const handleUsernameSuggestion = (suggestion: string) => {
    setUsername(suggestion);
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Join Cardify AI
          </CardTitle>
          <CardDescription>
            Start your personalized learning journey today
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 ? (
            <form onSubmit={handleStep1Submit}>
              <div className="grid gap-6">
                <div className="flex flex-col gap-4">
                  <Button 
                    type="button"
                    variant="outline" 
                    className="w-full border-gray-200 hover:bg-gray-50"
                    onClick={handleGoogleOAuth}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Connecting to Google...
                      </>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-4 w-4 mr-2">
                          <path
                            d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                            fill="currentColor"
                          />
                        </svg>
                        Continue with Google
                      </>
                    )}
                  </Button>
                </div>
                <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                  <span className="bg-white text-muted-foreground relative z-10 px-2">
                    Or continue with
                  </span>
                </div>
                <div className="grid gap-6">
                  {error && (
                    <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
                      {error}
                    </div>
                  )}
                  <div className="grid gap-3">
                    <Label htmlFor="email">Email address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </div>
                  <div className="grid gap-3">
                    <Label htmlFor="password">Password</Label>
                    <Input 
                      id="password" 
                      type="password" 
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required 
                      className="border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </div>
                  {/* CAPTCHA element for Clerk */}
                  <div id="clerk-captcha" className="flex justify-center"></div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-sm"
                    disabled={isLoading || !isLoaded || !email || !password}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      "Continue"
                    )}
                  </Button>
                </div>
              </div>
            </form>
          ) : step === 2 ? (
            <form onSubmit={handleStep2Submit}>
              <div className="grid gap-6">
                <div className="text-center mb-4">
                  <p className="text-sm text-muted-foreground">
                    Step 2 of 3: Tell us about yourself
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    We&apos;ll use this information to personalize your experience
                  </p>
                </div>
                {error && (
                  <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-3">
                    <Label htmlFor="firstName">First name</Label>
                    <Input
                      id="firstName"
                      type="text"
                      placeholder="John"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                      className="border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </div>
                  <div className="grid gap-3">
                    <Label htmlFor="lastName">Last name</Label>
                    <Input
                      id="lastName"
                      type="text"
                      placeholder="Doe"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                      className="border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </div>
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="username">Username</Label>
                  <div className="relative">
                    <Input
                      id="username"
                      type="text"
                      placeholder="john.doe"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      className={cn(
                        "border-gray-200 focus:border-purple-500 focus:ring-purple-500 pr-10",
                        usernameAvailable === true && "border-green-500 focus:border-green-500",
                        usernameAvailable === false && "border-red-500 focus:border-red-500"
                      )}
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      {isCheckingUsername ? (
                        <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                      ) : usernameAvailable === true ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : usernameAvailable === false ? (
                        <X className="h-4 w-4 text-red-500" />
                      ) : null}
                    </div>
                  </div>
                  {usernameSuggestions.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {usernameSuggestions.map((suggestion, index) => (
                        <Badge
                          key={index}
                          variant="outline"
                          className="cursor-pointer hover:bg-blue-50 hover:text-blue-700 text-xs"
                          onClick={() => handleUsernameSuggestion(suggestion)}
                        >
                          {suggestion}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                {/* CAPTCHA element for Clerk */}
                <div id="clerk-captcha" className="flex justify-center"></div>
                
                <div className="flex gap-2">
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    className="flex-1 border-gray-200 hover:bg-gray-50"
                  >
                    Back
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-sm"
                    disabled={isLoading || !isLoaded || !firstName || !lastName || !username || usernameAvailable === false}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      "Continue"
                    )}
                  </Button>
                </div>
              </div>
            </form>
          ) : (
            <EmailVerification 
              email={email} 
              onBack={handleBack}
            />
          )}
          {step === 1 && (
            <div className="text-center text-sm mt-6">
              Already have an account?{" "}
              <Link href="/sign-in" className="underline underline-offset-4 text-purple-600 hover:text-purple-700">
                Sign in
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
      {step === 1 && (
        <div className="text-muted-foreground text-center text-xs text-balance">
          By clicking continue, you agree to our{" "}
          <a href="#" className="underline underline-offset-4 hover:text-purple-600">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="#" className="underline underline-offset-4 hover:text-purple-600">
            Privacy Policy
          </a>
          .
        </div>
      )}
      

    </div>
  );
}
