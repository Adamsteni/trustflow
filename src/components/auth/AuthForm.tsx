"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { TrustFlowMark } from "@/components/brand/TrustFlowMark";
import { continueAsDemo, signIn, signUp, useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

type AuthFormProps = {
  mode: "sign-in" | "sign-up";
};

const inputClass =
  "w-full rounded-xl border border-border bg-background-elevated px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-accent focus:ring-2 focus:ring-accent/20";

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { isSignedIn } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState(mode === "sign-in" ? "john@trustflow.app" : "");
  const [company, setCompany] = useState("");
  const [password, setPassword] = useState(mode === "sign-in" ? "demo1234" : "");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isSignedIn) {
      router.replace("/");
    }
  }, [isSignedIn, router]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const result =
      mode === "sign-in"
        ? signIn({ email, password })
        : signUp({ name, email, company, password, confirmPassword, acceptTerms });

    if (!result.ok) {
      setError(result.error);
      setSubmitting(false);
    }
  }

  function handleDemoFill() {
    const result = continueAsDemo();
    if (!result.ok) {
      setError(result.error);
      return;
    }
  }

  const isSignIn = mode === "sign-in";

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-border bg-surface-muted p-12 lg:flex">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-info/10 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <TrustFlowMark className="h-11 w-11" />
          <div>
            <p className="text-lg font-semibold tracking-tight">TrustFlow</p>
            <p className="text-xs text-muted-foreground">Escrow dashboard</p>
          </div>
        </div>

        <div className="relative max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent">
            <ShieldCheck size={14} />
            Secure escrow workflows
          </div>
          <h1 className="mt-6 text-4xl font-semibold leading-tight tracking-tight">
            Move money with confidence.
          </h1>
          <p className="mt-4 text-base leading-7 text-muted">
            Create deals, follow milestones, and keep every payment in view from one calm,
            organized workspace.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4">
            <div className="panel p-4">
              <p className="text-2xl font-semibold text-accent">1,284</p>
              <p className="mt-1 text-xs text-muted-foreground">Completed transactions</p>
            </div>
            <div className="panel p-4">
              <p className="text-2xl font-semibold text-info">26</p>
              <p className="mt-1 text-xs text-muted-foreground">Active deals tracked</p>
            </div>
          </div>
        </div>

        <p className="relative flex items-center gap-2 text-xs text-muted-foreground">
          <Info size={14} />
          Demo experience only — no real payments or accounts.
        </p>
      </section>

      <section className="flex min-h-screen flex-1 flex-col px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between gap-4 lg:justify-end">
          <div className="flex items-center gap-2 lg:hidden">
            <TrustFlowMark className="h-9 w-9" />
            <span className="font-semibold tracking-tight">TrustFlow</span>
          </div>
          <p className="text-sm text-muted-foreground">
            {isSignIn ? "New to TrustFlow?" : "Already have an account?"}{" "}
            <Link
              href={isSignIn ? "/sign-up" : "/sign-in"}
              className="font-medium text-accent hover:text-accent-hover"
            >
              {isSignIn ? "Create an account" : "Sign in"}
            </Link>
          </p>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted">
                <Sparkles size={14} className="text-accent" />
                {isSignIn ? "Welcome back" : "Get started"}
              </div>
              <h2 className="mt-5 text-3xl font-semibold tracking-tight">
                {isSignIn ? "Sign in to TrustFlow" : "Create your account"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {isSignIn
                  ? "Enter your details to access your escrow dashboard."
                  : "Set up a demo account in a few seconds. No real data is collected."}
              </p>
            </div>

            {isSignIn && (
              <button
                type="button"
                onClick={handleDemoFill}
                className="mb-6 flex w-full items-start gap-3 rounded-xl border border-accent/25 bg-accent-soft p-4 text-left transition hover:border-accent/50"
              >
                <Info size={17} className="mt-0.5 shrink-0 text-accent" />
                <span>
                  <span className="block text-sm font-medium text-foreground">
                    Use the demo account
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    john@trustflow.app · demo1234 — click to sign in instantly.
                  </span>
                </span>
              </button>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
                >
                  {error}
                </div>
              )}

              {!isSignIn && (
                <div>
                  <label htmlFor="name" className="mb-2 block text-sm font-medium">
                    Full name
                  </label>
                  <div className="relative">
                    <UserRound
                      size={16}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                    />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Jane Doe"
                      className={cn(inputClass, "pl-11")}
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className={cn(inputClass, "pl-11")}
                    required
                  />
                </div>
              </div>

              {!isSignIn && (
                <div>
                  <label htmlFor="company" className="mb-2 block text-sm font-medium">
                    Company <span className="text-muted-foreground">(optional)</span>
                  </label>
                  <input
                    id="company"
                    name="organization"
                    type="text"
                    autoComplete="organization"
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                    placeholder="Your organization"
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium">
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={16}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isSignIn ? "current-password" : "new-password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={isSignIn ? "Enter your password" : "At least 6 characters"}
                    className={cn(inputClass, "pl-11 pr-12")}
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground transition hover:bg-surface hover:text-foreground"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {!isSignIn && (
                <div>
                  <label htmlFor="confirm-password" className="mb-2 block text-sm font-medium">
                    Confirm password
                  </label>
                  <input
                    id="confirm-password"
                    name="confirm-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Re-enter your password"
                    className={inputClass}
                    required
                  />
                </div>
              )}

              {!isSignIn && (
                <label className="flex items-start gap-3 text-xs leading-5 text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(event) => setAcceptTerms(event.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-[var(--accent)]"
                  />
                  <span>
                    I understand this is a demo account stored only in this browser.
                  </span>
                </label>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-on-accent transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? "Please wait..." : isSignIn ? "Sign in" : "Create account"}
                {!submitting && <ArrowRight size={16} />}
              </button>
            </form>

            <div className="mt-8 flex items-start gap-2 rounded-xl border border-border bg-surface-muted p-4 text-xs leading-5 text-muted-foreground">
              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-success" />
              <p>
                Mock authentication only. Accounts and sessions stay in this browser&apos;s local
                storage — no server, real password, or payment data is involved.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
