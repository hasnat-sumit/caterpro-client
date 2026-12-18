"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChefHat } from "lucide-react";
import { authClient, googleAuthEnabled } from "@/lib/auth-client";

type AuthMode = "login" | "register";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState<"email" | "google" | null>(null);
  const isRegister = mode === "register";

  function getCallbackURL() {
    const candidate = new URLSearchParams(window.location.search).get("callbackURL");
    return candidate && candidate.startsWith("/") && !candidate.startsWith("//")
      ? candidate
      : "/";
  }

  async function finishSignIn(callbackURL: string) {
    router.replace(callbackURL);
    router.refresh();
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (isRegister && password !== confirmPassword) {
      setFormError("The passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setFormError("Use a password with at least 8 characters.");
      return;
    }

    setBusy("email");
    try {
      const callbackURL = getCallbackURL();
      const result = isRegister
        ? await authClient.signUp.email({
            name: name.trim(),
            email: email.trim(),
            password,
            callbackURL,
          })
        : await authClient.signIn.email({
            email: email.trim(),
            password,
            callbackURL,
          });

      if (result.error) {
        setFormError(result.error.message || "We couldn’t complete that request. Please try again.");
        return;
      }
      await finishSignIn(callbackURL);
    } catch {
      setFormError("We couldn’t reach CaterPro. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  }

  async function signInWithGoogle() {
    setFormError("");
    setBusy("google");
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: getCallbackURL(),
      });
      if (result.error) {
        setFormError(result.error.message || "Google sign-in could not be started.");
      }
    } catch {
      setFormError("Google sign-in could not be started. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  const fieldClass =
    "mt-2 h-12 w-full rounded-xl border border-input bg-background px-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:opacity-60";

  return (
    <div className="grid min-h-[calc(100vh-20rem)] items-center gap-10 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-16">
      <aside className="relative hidden min-h-[36rem] overflow-hidden rounded-[2rem] bg-[#193d32] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-16 -top-14 size-72 rounded-full border border-white/10" />
        <div className="absolute -right-4 top-0 size-48 rounded-full border border-white/10" />
        <Link className="relative inline-flex items-center gap-3" href="/">
          <span className="grid size-11 place-items-center rounded-2xl bg-white/10 text-[#f4ce78]">
            <ChefHat aria-hidden="true" className="size-5" />
          </span>
          <span className="text-xl font-semibold tracking-[-0.06em]">
            cater<span className="text-[#f4ce78]">pro</span>
          </span>
        </Link>
        <div className="relative max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#f4ce78]">
            Gather well, eat well
          </p>
          <p className="display-heading mt-5 text-5xl leading-[1.05]">
            {isRegister
              ? "Make space for your next good gathering."
              : "Welcome back to the table."}
          </p>
          <p className="mt-5 max-w-md leading-7 text-white/70">
            Discover catering packages and keep your event planning moving at your own pace.
          </p>
        </div>
        <p className="relative text-xs text-white/50">CaterPro · Thoughtful catering, all together.</p>
      </aside>

      <section className="mx-auto w-full max-w-md">
        <div className="mb-8 lg:hidden">
          <Link className="inline-flex items-center gap-2 text-sm font-semibold text-primary" href="/">
            <ChefHat aria-hidden="true" className="size-5" />
            CaterPro
          </Link>
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">
          {isRegister ? "Create your account" : "Welcome back"}
        </p>
        <h1 className="display-heading mt-3 text-4xl leading-tight sm:text-5xl">
          {isRegister ? "Join CaterPro." : "Log in to CaterPro."}
        </h1>
        <p className="mt-3 leading-6 text-muted-foreground">
          {isRegister
            ? "Create an account to get started exploring catering."
            : "Enter your details to continue."}
        </p>

        <form className="mt-8 space-y-5" onSubmit={submitEmail}>
          {isRegister && (
            <label className="block text-sm font-medium" htmlFor="auth-name">
              Your name
              <input
                autoComplete="name"
                className={fieldClass}
                disabled={busy !== null}
                id="auth-name"
                maxLength={80}
                name="name"
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </label>
          )}
          <label className="block text-sm font-medium" htmlFor="auth-email">
            Email address
            <input
              autoComplete="email"
              className={fieldClass}
              disabled={busy !== null}
              id="auth-email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="block text-sm font-medium" htmlFor="auth-password">
            Password
            <input
              autoComplete={isRegister ? "new-password" : "current-password"}
              className={fieldClass}
              disabled={busy !== null}
              id="auth-password"
              maxLength={128}
              minLength={8}
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          {isRegister && (
            <label className="block text-sm font-medium" htmlFor="auth-confirm-password">
              Confirm password
              <input
                autoComplete="new-password"
                className={fieldClass}
                disabled={busy !== null}
                id="auth-confirm-password"
                maxLength={128}
                minLength={8}
                name="confirmPassword"
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                type="password"
                value={confirmPassword}
              />
            </label>
          )}

          {formError && (
            <p className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
              {formError}
            </p>
          )}

          <button
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-65"
            disabled={busy !== null}
            type="submit"
          >
            {busy === "email"
              ? isRegister ? "Creating your account…" : "Logging in…"
              : isRegister ? "Create account" : "Log in"}
            {busy === null && <ArrowRight aria-hidden="true" className="size-4" />}
          </button>
        </form>

        {googleAuthEnabled && (
          <>
            <div className="my-6 flex items-center gap-4 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              or continue with
              <span className="h-px flex-1 bg-border" />
            </div>
            <button
              className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-border bg-card px-6 text-sm font-semibold transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:opacity-60"
              disabled={busy !== null}
              onClick={() => void signInWithGoogle()}
              type="button"
            >
              <span aria-hidden="true" className="font-bold text-[#4285f4]">G</span>
              {busy === "google" ? "Connecting to Google…" : "Continue with Google"}
            </button>
          </>
        )}

        <p className="mt-7 text-center text-sm text-muted-foreground">
          {isRegister ? "Already have an account?" : "New to CaterPro?"}{" "}
          <Link
            className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            href={isRegister ? "/login" : "/register"}
          >
            {isRegister ? "Log in" : "Create an account"}
          </Link>
        </p>
      </section>
    </div>
  );
}
