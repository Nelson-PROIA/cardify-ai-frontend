"use client";

import { useEffect, useState } from "react";
import { useSignUp, useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Check, X, Loader2, User, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CompleteProfilePage() {
  const [isLoading, setIsLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [usernameSuggestions, setUsernameSuggestions] = useState<string[]>([]);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [googleUserInfo, setGoogleUserInfo] = useState<any>(null);
  
  const { signUp, isLoaded } = useSignUp();
  const { handleRedirectCallback } = useClerk();
  const router = useRouter();

  useEffect(() => {
    if (!isLoaded) return;

    const checkMissingFields = async () => {
      try {
        // Check if we have an active sign-up session
        if (!signUp) {
          console.log("No active sign-up session");
          setError("No active sign-up session. Please start the sign-up process again.");
          setIsLoading(false);
          return;
        }

        console.log("Sign-up status:", signUp.status);
        console.log("Missing fields:", signUp.missingFields);

        if (signUp.status === "complete") {
          // Sign-up is complete, redirect to dashboard
          setTimeout(() => {
            window.location.href = "/dashboard";
          }, 500);
        } else if (signUp.missingFields && signUp.missingFields.includes('username')) {
          // Need to collect username
          const userInfo = {
            firstName: signUp.firstName || "User",
            lastName: signUp.lastName || "",
            email: signUp.emailAddress || "",
          };
          
          setGoogleUserInfo(userInfo);
          
          // Generate username suggestions
          if (userInfo.firstName && userInfo.lastName) {
            const baseUsername = `${userInfo.firstName.toLowerCase()}.${userInfo.lastName.toLowerCase()}`;
            const suggestions = [
              baseUsername,
              `${baseUsername}${Math.floor(Math.random() * 100)}`,
              `${baseUsername}${Math.floor(Math.random() * 1000)}`,
              `${userInfo.firstName.toLowerCase()}${userInfo.lastName.toLowerCase()}`,
              `${userInfo.firstName.toLowerCase()}${userInfo.lastName.toLowerCase()}${Math.floor(Math.random() * 100)}`,
            ];
            setUsernameSuggestions(suggestions);
            setUsername(baseUsername);
          }
          
          setIsLoading(false);
        } else {
          // No missing fields or not in the right flow state
          console.log("Not in the correct flow state");
          setError("This page is only accessible during the sign-up process. Please start the sign-up process again.");
          setIsLoading(false);
        }
      } catch (err: any) {
        console.error("Error checking missing fields:", err);
        setError("An error occurred while checking your profile. Please try again.");
        setIsLoading(false);
      }
    };

    checkMissingFields();
  }, [isLoaded, signUp]);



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

  const handleUsernameSuggestion = (suggestion: string) => {
    setUsername(suggestion);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUp || !username || usernameAvailable === false) return;

    try {
      setIsLoading(true);
      setError("");

      // Update the sign-up with all required fields
      const updateData: any = {
        username,
      };

      // Add first name and last name if they exist
      if (googleUserInfo?.firstName) {
        updateData.firstName = googleUserInfo.firstName;
      }
      if (googleUserInfo?.lastName) {
        updateData.lastName = googleUserInfo.lastName;
      }

      const result = await signUp.update(updateData);

      console.log("Update result:", result);

      if (result.status === "complete") {
        // Sign-up successful, redirect to dashboard
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 500);
      } else {
        // Check if there are still missing fields
        if (result.missingFields && result.missingFields.length > 0) {
          setError(`Still missing: ${result.missingFields.join(', ')}`);
        } else {
          setError("Failed to complete profile. Please try again.");
        }
        setIsLoading(false);
      }
    } catch (err: any) {
      console.error("Profile completion error:", err);
      setError("An error occurred while completing your profile. Please try again.");
      setIsLoading(false);
    }
  };

  const handleCancel = async () => {
    // Redirect to sign-up page
    router.push("/sign-up");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Setting up your account...</p>
        </div>
      </div>
    );
  }

  if (error && !googleUserInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-4">
        <Card className="w-full max-w-md border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md mb-4">
                {error}
              </div>
              <Button 
                onClick={() => router.push("/sign-up")}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-sm"
              >
                Go to Sign Up
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">


        <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Complete your profile
            </CardTitle>
            <CardDescription>
              Welcome, {googleUserInfo?.firstName}! Choose your username to finish setting up your account.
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
                
                        <div className="grid grid-cols-2 gap-4">
                          <div className="grid gap-3">
                            <Label htmlFor="firstName">First name</Label>
                            <Input
                              id="firstName"
                              type="text"
                              placeholder="John"
                              value={googleUserInfo?.firstName || ""}
                              onChange={(e) => setGoogleUserInfo((prev: any) => ({ ...prev, firstName: e.target.value }))}
                              disabled={!!googleUserInfo?.firstName}
                              className={cn(
                                "border-gray-200 focus:border-purple-500 focus:ring-purple-500",
                                googleUserInfo?.firstName && "bg-gray-50 text-gray-600"
                              )}
                            />
                            {googleUserInfo?.firstName && (
                              <p className="text-xs text-muted-foreground">
                                First name provided by Google
                              </p>
                            )}
                          </div>

                          <div className="grid gap-3">
                            <Label htmlFor="lastName">Last name</Label>
                            <Input
                              id="lastName"
                              type="text"
                              placeholder="Doe"
                              value={googleUserInfo?.lastName || ""}
                              onChange={(e) => setGoogleUserInfo((prev: any) => ({ ...prev, lastName: e.target.value }))}
                              disabled={!!googleUserInfo?.lastName}
                              className={cn(
                                "border-gray-200 focus:border-purple-500 focus:ring-purple-500",
                                googleUserInfo?.lastName && "bg-gray-50 text-gray-600"
                              )}
                            />
                            {googleUserInfo?.lastName && (
                              <p className="text-xs text-muted-foreground">
                                Last name provided by Google
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="grid gap-3">
                          <Label htmlFor="username">Choose a username</Label>
                          <div className="relative">
                            <Input
                              id="username"
                              type="text"
                              placeholder="Choose a username"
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
                          <p className="text-xs text-muted-foreground">
                            This will be your unique identifier on Cardify AI
                          </p>
                        </div>

                <div className="flex flex-col gap-2">
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-sm"
                    disabled={isLoading || !username || usernameAvailable === false}
                  >
                    {isLoading ? "Completing..." : "Complete profile"}
                  </Button>
                  
                                            <Button
                            type="button"
                            onClick={handleCancel}
                            variant="outline"
                            className="w-full text-red-600 border-red-200 hover:text-red-700 hover:bg-red-50 hover:border-red-300"
                          >
                            Cancel account creation
                          </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
