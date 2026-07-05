"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
//import { createClient } from "@/lib/supabase/browser";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/components/providers/theme-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { Switch } from "@/components/ui/switch";
import { Sun, Moon, ArrowRight, Check } from "lucide-react";

const features = [
  "Real-time task tracking and management",
  "Performance analytics and insights",
  "Role-based dashboards for everyone",
];

export default function LoginPage() {
  const { resolved, toggleTheme } = useTheme();
  const { refreshSession } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [otpRequired, setOtpRequired] = useState(false);
  const [otp, setOtp] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Login failed");
      setSubmitted(false);
      return;
    }

    const data = await res.json();

    if (data.otpRequired) {
      setOtpRequired(true);
      setSubmitted(false);
      return;
    }

    const { profile } = data;
    // Synchronize client-side auth context session/profile with cookies
    await refreshSession();

    const paths: Record<string, string> = {
      admin: "/admin/dashboard",
      employee: "/employee",
      intern: "/intern",
    };
    router.push(paths[profile.role] || "/admin/dashboard");
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setError("");

    const res = await fetch("/api/auth/login/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, otp }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Verification failed");
      setSubmitted(false);
      return;
    }

    const data = await res.json();
    const { profile } = data;

    // Synchronize client-side auth context session/profile with cookies
    await refreshSession();

    const paths: Record<string, string> = {
      admin: "/admin/dashboard",
      employee: "/employee",
      intern: "/intern",
    };
    router.push(paths[profile?.role] || "/admin/dashboard");
  };

  // const handleGoogleSignIn = async () => {
  //   try {
  //     const supabase = createClient();
  //     const { error } = await supabase.auth.signInWithOAuth({
  //       provider: "google",
  //       options: {
  //         redirectTo: `${window.location.origin}/api/auth/callback`,
  //       },
  //     });
  //     if (error) throw error;
  //   } catch (err) {
  //     setError(err instanceof Error ? err.message : "Google sign in failed");
  //   }
  // };

  return (
    <div className="flex min-h-svh w-full">
      {/* Theme toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 right-4 z-50"
        onClick={() => toggleTheme(resolved === "dark" ? "light" : "dark")}
      >
        {resolved === "dark" ? (
          <Sun className="size-4.5" />
        ) : (
          <Moon className="size-4.5" />
        )}
      </Button>

      {/* Left — Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-emerald-50 dark:bg-emerald-950 p-12 relative overflow-hidden">
        <div className="absolute -top-32 -right-32 size-80 rounded-full bg-emerald-200/40 dark:bg-emerald-800/40" />
        <div className="absolute -bottom-40 -left-20 size-96 rounded-full bg-emerald-200/30 dark:bg-emerald-800/30" />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5">
            <Image
              src="/CredoTrackerGreen.png"
              alt="CredoTracker Logo"
              width={40}
              height={40}
              className="rounded-xl object-contain"
              style={{ height: "auto" }}
            />
            <span className="text-lg font-semibold text-foreground">
              CredoTracker
            </span>
          </div>

          <div className="mt-16 space-y-4">
            <h1 className="text-3xl font-bold leading-tight text-foreground">
              Track employee & intern performance
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed max-w-md">
              Monitor tasks, analyze progress, and manage your development team
              all in one place.
            </p>
          </div>

          <div className="mt-12 space-y-5">
            {features.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="flex size-6 items-center justify-center rounded-full bg-primary/15">
                  <Check className="size-3.5 text-primary" />
                </div>
                <span className="text-sm text-foreground/80">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-sm text-muted-foreground/90">
            © 2026 CredoTracker | Powered by Credosis.
          </p>
        </div>
      </div>

      {/* Right — Form Panel */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile logo */}
          <div className="flex flex-col items-center gap-2 lg:hidden">
            <Image
              src="/CredoTrackerGreen.png"
              alt="CredoTracker Logo"
              width={40}
              height={40}
              className="rounded-xl object-contain"
              style={{ height: "auto" }}
            />
            <span className="text-xl font-semibold tracking-tight">
              CredoTracker
            </span>
          </div>

          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-2xl font-semibold tracking-tight">
              Welcome back
            </h2>
            <p className="text-sm text-muted-foreground">
              Sign in to your account to continue
            </p>
          </div>

          {otpRequired ? (
            <form
              onSubmit={handleOtpSubmit}
              className="space-y-4 animate-in fade-in-50 duration-300"
            >
              <div className="space-y-2 text-center">
                <h3 className="text-lg font-semibold">Enter Security Code</h3>
                <p className="text-sm text-muted-foreground">
                  An email with a verification code has been sent to your email
                  address or logged to your console.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="otp" className="text-sm font-medium">
                  Verification Code
                </label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="Enter verification code"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 8))
                  }
                  required
                  className="rounded-full h-11 text-center tracking-[0.5em] text-lg font-bold"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-11"
                disabled={submitted || (otp.length !== 6 && otp.length !== 8)}
              >
                {submitted ? "Verifying..." : "Verify & Sign In"}
              </Button>

              <Button
                variant="ghost"
                type="button"
                className="w-full text-xs text-muted-foreground h-11"
                onClick={() => {
                  setOtpRequired(false);
                  setOtp("");
                  setError("");
                  setSubmitted(false);
                }}
              >
                Back to credentials
              </Button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@credosis.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="rounded-full h-11 px-5"
                />
              </div>

              {
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="text-sm font-medium">
                      Password
                    </label>
                    <a
                      href="#"
                      className="text-xs text-muted-foreground underline-offset-4 hover:underline"
                    >
                      Forgot password?
                    </a>
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="rounded-full h-11 px-5"
                    />
                  </div>
                </div>
              }

              <div className="flex items-center gap-2">
                <Switch
                  checked={remember}
                  onCheckedChange={setRemember}
                  id="remember"
                />
                <label
                  htmlFor="remember"
                  className="text-sm text-muted-foreground cursor-pointer select-none"
                >
                  Remember me
                </label>
              </div>

              {error && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full h-11 group"
                disabled={submitted}
              >
                {submitted ? (
                  <span className="flex items-center gap-2">Verifying...</span>
                ) : (
                  <span className="flex items-center gap-2">
                    Sign in
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                )}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <a
                  href="#"
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                  Create one
                </a>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
