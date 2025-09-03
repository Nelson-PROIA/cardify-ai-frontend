'use client';

import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import React, { useState } from "react";
import { useSignIn } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function LoginForm({
                              className, ...props
                          }: React.ComponentProps<"div">) {
    // --- START: Added Logic ---
    const { isLoaded, signIn, setActive } = useSignIn();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isLoaded) return;
        setIsLoading(true);
        setError('');

        try {
            const result = await signIn.create({
                identifier: email,
                password,
            });

            if (result.status === "complete") {
                await setActive({ session: result.createdSessionId });
                router.push("/dashboard");
            }
        } catch (err: unknown) {
            const unknownError = err as { errors?: { longMessage: string }[] };

            if (
                unknownError.errors &&
                unknownError.errors.length > 0
            ) {
                // If it's a Clerk error, use its message
                setError(unknownError.errors?.[0]?.longMessage || "An unknown error occurred");
            } else {
                // Otherwise, use a generic fallback message
                setError("An unexpected error occurred. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        if (!isLoaded) return;
        try {
            await signIn.authenticateWithRedirect({
                strategy: 'oauth_google',
                redirectUrl: '/sso-callback',
                redirectUrlComplete: '/dashboard',
            });
        } catch (err: unknown) {
            const unknownError = err as { errors?: { longMessage: string }[] };

            if (
                unknownError.errors &&
                unknownError.errors.length > 0
            ) {
                // If it's a Clerk error, use its message
                setError(unknownError.errors?.[0]?.longMessage || "An unknown error occurred");
            } else {
                // Otherwise, use a generic fallback message
                setError("An unexpected error occurred. Please try again.");
            }
        }
    };

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <form onSubmit={handleSubmit}> {/* <-- CONNECTED FUNCTION */}
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-2">
                        <Link href="/" className="flex flex-col items-center gap-2 font-medium"> {/* <-- CHANGED TO LINK */}
                            <div className="flex size-8 items-center justify-center rounded-md">
                                <GraduationCap className="size-8" />
                            </div>
                            <span className="sr-only">Cardify AI</span>
                        </Link>
                        <h1 className="text-xl font-bold">Welcome to Cardify AI</h1>
                        <div className="text-center text-sm">
                            Don&apos;t have an account?{" "}
                            <Link href="/sign-up" className="underline underline-offset-4"> {/* <-- CHANGED TO LINK */}
                                Sign up
                            </Link>
                        </div>
                    </div>
                    <div className="flex flex-col gap-6">
                        <div className="grid gap-3">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="m@example.com"
                                required
                                value={email} // <-- CONNECTED STATE
                                onChange={(e) => setEmail(e.target.value)} // <-- CONNECTED STATE
                                disabled={isLoading}
                            />
                        </div>
                        <div className="grid gap-3">
                            <div className="flex items-center">
                                <Label htmlFor="password">Password</Label>
                                <Link href="/forgot-password" className="ml-auto inline-block text-sm underline"> {/* <-- CHANGED TO LINK */}
                                    Forgot your password?
                                </Link>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                placeholder="**********"
                                required
                                value={password} // <-- CONNECTED STATE
                                onChange={(e) => setPassword(e.target.value)} // <-- CONNECTED STATE
                                disabled={isLoading}
                            />
                        </div>
                        {/* Display error message if it exists */}
                        {error && <p className="text-sm text-red-500">{error}</p>}
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? 'Logging in...' : 'Login'}
                        </Button>
                    </div>
                    <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                        <span className="bg-background text-muted-foreground relative z-10 px-2">Or</span>
                    </div>
                    <div className="grid gap-2">
                        <Button variant="outline" type="button" onClick={handleGoogleLogin} disabled={isLoading}> {/* <-- CONNECTED FUNCTION */}
                            <svg className="mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" fill="currentColor" />
                            </svg>
                            Continue with Google
                        </Button>
                    </div>
                </div>
            </form>
            <div className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
                By clicking continue, you agree to our <Link href="/terms">Terms of Service</Link>{" "}
                and <Link href="/privacy">Privacy Policy</Link>.
            </div>
        </div>
    )
}