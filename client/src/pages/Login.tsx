import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Box, Info, LoaderCircle, Lock, LockKeyhole, Mail } from "lucide-react";
import {
  signup,
  login,
  forgotPassword,
  fetchCurrentUser,
  saveSession,
  clearSession,
} from "../api/auth";
import type { AuthUser } from "../api/auth";

type Mode = "login" | "signup" | "forgot";

interface AuthScreenProps {
  // Parent (router) decides what happens once we have an authenticated user.
  onAuthSuccess: (user: AuthUser) => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<Mode>("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [forgotSent, setForgotSent] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  // --- Session validation on load ---
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setIsCheckingSession(false);
      return;
    }
    fetchCurrentUser()
      .then((user: AuthUser) => {
        onAuthSuccess(user);
      })
      .catch(() => {
        clearSession();
      })
      .finally(() => setIsCheckingSession(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetMessages() {
    setFieldErrors({});
    setFormError(null);
  }

  function switchMode(next: Mode) {
    resetMessages();
    setForgotSent(false);
    if (next !== "login") setSignupSuccess(false);
    setMode(next);
  }

  function validateEmail(value: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    resetMessages();

    const errors: Record<string, string> = {};
    if (!validateEmail(email)) errors.email = "Please enter a valid email address.";
    if (!password) errors.password = "Password is required.";
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      const { token, user } = await login({ email, password });
      saveSession(token, user);
      onAuthSuccess(user);
    } catch (err: any) {
      setFormError(
        err?.response?.data?.error || "Invalid email or password."
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSignup(e: FormEvent) {
    e.preventDefault();
    resetMessages();

    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = "Full name is required.";
    if (!validateEmail(email)) errors.email = "Please enter a valid email address.";
    if (!password || password.length < 8)
      errors.password = "Password must be at least 8 characters.";
    if (confirmPassword !== password)
      errors.confirmPassword = "Passwords do not match.";
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      // Signup does not return a token — the account is created as EMPLOYEE
      // only, and the person must log in separately afterward.
      await signup({ name, email, password });
      setSignupSuccess(true);
      setPassword("");
      setConfirmPassword("");
      setMode("login");
    } catch (err: any) {
      setFormError(
        err?.response?.data?.error || "Could not create account. Try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleForgotPassword(e: FormEvent) {
    e.preventDefault();
    resetMessages();

    if (!validateEmail(email)) {
      setFieldErrors({ email: "Please enter a valid email address." });
      return;
    }

    setIsLoading(true);
    try {
      await forgotPassword({ email });
      setForgotSent(true);
    } catch (err: any) {
      setFormError(
        err?.response?.data?.error || "Could not send reset link. Try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (isCheckingSession) {
    return (
      <div className="min-h-screen w-screen flex justify-center items-center bg-white">
        <LoaderCircle className="size-6 animate-spin text-[#2b7fff]" />
      </div>
    );
  }

  return (
    <div>
      <div className="bg-white text-zinc-950 min-h-screen w-screen overflow-x-hidden">
        <div className="min-h-screen grid w-full lg:grid-cols-2">
          {/* Left branding panel */}
          <div className="relative bg-[linear-gradient(135deg,oklch(0.623_0.214_259.815)_0%,oklch(0.488_0.243_264.376)_100%)] text-blue-50 hidden lg:flex p-12 flex-col justify-between overflow-hidden">
            <div className="bg-[radial-gradient(circle_at_top_right,oklch(1_0_0/.14),transparent_35%),radial-gradient(circle_at_bottom_left,oklch(1_0_0/.08),transparent_30%)] absolute inset-0" />
            <div className="relative flex items-center gap-4">
              <div className="size-14 ring-1 ring-primary-foreground/20 rounded-2xl bg-blue-50/12 flex justify-center items-center">
                <Box className="size-7" />
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-3xl leading-9 tracking-tight">
                  AssetFlow
                </div>
                <div className="text-blue-50/80 text-sm leading-5">
                  Track. Allocate. Maintain.
                </div>
              </div>
            </div>
            <div className="relative max-w-md space-y-6">
              <div className="space-y-3">
                <h1 className="font-semibold text-4xl leading-10 tracking-tight">
                  Secure access for teams managing assets, resources, and
                  maintenance workflows.
                </h1>
              </div>
            </div>
            <div className="relative text-blue-50/70 text-xs leading-4">
              © AssetFlow
            </div>
          </div>

          {/* Right auth card */}
          <div className="flex p-6 justify-center items-center">
            <div className="max-w-xl shadow-[0_20px_60px_-24px_rgba(15,23,42,0.18)] rounded-3xl bg-white border-zinc-200 border-1 border-solid p-6 w-full">
              <div className="border-zinc-200 border-t-0 border-r-0 border-b-1 border-l-0 border-solid flex pb-4 justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="size-11 rounded-2xl bg-[#2b7fff] text-blue-50 flex justify-center items-center">
                    <Box className="size-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-lg leading-7 tracking-tight">
                      AssetFlow
                    </div>
                    <div className="text-[#71717b] text-xs leading-4">
                      Track. Allocate. Maintain.
                    </div>
                  </div>
                </div>

                {mode !== "forgot" && (
                  <div className="inline-flex rounded-full bg-zinc-100 p-1">
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className={`font-medium rounded-full text-sm leading-5 px-4 py-2 ${
                        mode === "login"
                          ? "shadow-sm bg-white"
                          : "text-[#71717b]"
                      }`}
                    >
                      Log In
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode("signup")}
                      className={`font-medium rounded-full text-sm leading-5 px-4 py-2 ${
                        mode === "signup"
                          ? "shadow-sm bg-white"
                          : "text-[#71717b]"
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-6 mt-6">
                <div className="rounded-2xl bg-zinc-100/40 border-zinc-200 border-1 border-solid p-4">
                  <div className="flex items-start gap-3">
                    <div className="size-8 rounded-full bg-[#2b7fff]/10 text-[#2b7fff] flex mt-0.5 justify-center items-center">
                      <LockKeyhole className="size-4" />
                    </div>
                    <div className="space-y-1">
                      <div className="font-medium">
                        Enterprise authentication
                      </div>
                      <div className="text-[#71717b] text-sm leading-5">
                        Use your company email to access AssetFlow. New
                        accounts are created as EMPLOYEE only; admin role
                        assignment happens later.
                      </div>
                    </div>
                  </div>
                </div>

                {formError && (
                  <div className="rounded-xl bg-red-50 border border-red-200 text-[#e7000b] text-sm leading-5 px-4 py-3">
                    {formError}
                  </div>
                )}

                {mode === "login" && signupSuccess && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm leading-5 px-4 py-3">
                    Account created — log in with your new credentials.
                  </div>
                )}

                {/* ---------------- LOGIN ---------------- */}
                {mode === "login" && (
                  <form className="space-y-4" onSubmit={handleLogin}>
                    <div className="space-y-2">
                      <label className="font-medium text-sm leading-5">
                        Email
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none top-1/2 size-4 -translate-y-1/2 text-[#71717b] absolute left-3" />
                        <input
                          className="outline-none ring-offset-background rounded-xl bg-white text-sm leading-5 border-zinc-200 border-1 border-solid pl-10 pr-3 w-full h-11"
                          placeholder="name@company.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                      {fieldErrors.email && (
                        <p className="text-[#e7000b] text-xs leading-4">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center gap-3">
                        <label className="font-medium text-sm leading-5">
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => switchMode("forgot")}
                          className="font-medium text-[#2b7fff] text-sm leading-5"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="pointer-events-none top-1/2 size-4 -translate-y-1/2 text-[#71717b] absolute left-3" />
                        <input
                          className="outline-none ring-offset-background rounded-xl bg-white text-sm leading-5 border-zinc-200 border-1 border-solid pl-10 pr-3 w-full h-11"
                          placeholder="Enter your password"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                      </div>
                      {fieldErrors.password && (
                        <p className="text-[#e7000b] text-xs leading-4">
                          {fieldErrors.password}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="inline-flex shadow-sm font-medium rounded-xl bg-[#2b7fff] text-blue-50 text-sm leading-5 px-4 justify-center items-center gap-2 w-full h-11 disabled:opacity-70"
                    >
                      {isLoading && (
                        <LoaderCircle className="size-4 animate-spin" />
                      )}
                      Log In
                    </button>

                    <div className="text-sm leading-5 border-zinc-200 border-t-1 border-r-0 border-b-0 border-l-0 border-solid flex pt-4 justify-center items-center gap-4">
                      <button
                        type="button"
                        onClick={() => switchMode("signup")}
                        className="text-[#71717b]"
                      >
                        Don't have an account? Sign Up
                      </button>
                    </div>
                  </form>
                )}

                {/* ---------------- SIGNUP ---------------- */}
                {mode === "signup" && (
                  <form className="space-y-4" onSubmit={handleSignup}>
                    <div className="space-y-2">
                      <label className="font-medium text-sm leading-5">
                        Full Name
                      </label>
                      <input
                        className="outline-none ring-offset-background rounded-xl bg-white text-sm leading-5 border-zinc-200 border-1 border-solid px-3 w-full h-11"
                        placeholder="Priya Sharma"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                      {fieldErrors.name && (
                        <p className="text-[#e7000b] text-xs leading-4">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="font-medium text-sm leading-5">
                        Email
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none top-1/2 size-4 -translate-y-1/2 text-[#71717b] absolute left-3" />
                        <input
                          className="outline-none ring-offset-background rounded-xl bg-white text-sm leading-5 border-zinc-200 border-1 border-solid pl-10 pr-3 w-full h-11"
                          placeholder="name@company.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                      {fieldErrors.email && (
                        <p className="text-[#e7000b] text-xs leading-4">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="font-medium text-sm leading-5">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none top-1/2 size-4 -translate-y-1/2 text-[#71717b] absolute left-3" />
                        <input
                          className="outline-none ring-offset-background rounded-xl bg-white text-sm leading-5 border-zinc-200 border-1 border-solid pl-10 pr-3 w-full h-11"
                          placeholder="At least 8 characters"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                      </div>
                      {fieldErrors.password && (
                        <p className="text-[#e7000b] text-xs leading-4">
                          {fieldErrors.password}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="font-medium text-sm leading-5">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none top-1/2 size-4 -translate-y-1/2 text-[#71717b] absolute left-3" />
                        <input
                          className="outline-none ring-offset-background rounded-xl bg-white text-sm leading-5 border-zinc-200 border-1 border-solid pl-10 pr-3 w-full h-11"
                          placeholder="Re-enter your password"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                      </div>
                      {fieldErrors.confirmPassword && (
                        <p className="text-[#e7000b] text-xs leading-4">
                          {fieldErrors.confirmPassword}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="inline-flex shadow-sm font-medium rounded-xl bg-[#2b7fff] text-blue-50 text-sm leading-5 px-4 justify-center items-center gap-2 w-full h-11 disabled:opacity-70"
                    >
                      {isLoading && (
                        <LoaderCircle className="size-4 animate-spin" />
                      )}
                      Create Account
                    </button>

                    <div className="text-sm leading-5 border-zinc-200 border-t-1 border-r-0 border-b-0 border-l-0 border-solid flex pt-4 justify-center items-center gap-4">
                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className="text-[#71717b]"
                      >
                        Already have an account? Log In
                      </button>
                    </div>
                  </form>
                )}

                {/* ---------------- FORGOT PASSWORD ---------------- */}
                {mode === "forgot" && (
                  <div className="space-y-4">
                    {!forgotSent ? (
                      <form className="space-y-4" onSubmit={handleForgotPassword}>
                        <div className="space-y-2">
                          <label className="font-medium text-sm leading-5">
                            Email
                          </label>
                          <div className="relative">
                            <Mail className="pointer-events-none top-1/2 size-4 -translate-y-1/2 text-[#71717b] absolute left-3" />
                            <input
                              className="outline-none ring-offset-background rounded-xl bg-white text-sm leading-5 border-zinc-200 border-1 border-solid pl-10 pr-3 w-full h-11"
                              placeholder="name@company.com"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                            />
                          </div>
                          {fieldErrors.email && (
                            <p className="text-[#e7000b] text-xs leading-4">
                              {fieldErrors.email}
                            </p>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={isLoading}
                          className="inline-flex shadow-sm font-medium rounded-xl bg-[#2b7fff] text-blue-50 text-sm leading-5 px-4 justify-center items-center gap-2 w-full h-11 disabled:opacity-70"
                        >
                          {isLoading && (
                            <LoaderCircle className="size-4 animate-spin" />
                          )}
                          Send Reset Link
                        </button>
                      </form>
                    ) : (
                      <div className="rounded-2xl bg-zinc-100/50 text-[#71717b] text-sm leading-5 p-4">
                        <div className="flex items-start gap-3">
                          <Info className="size-4 text-[#2b7fff] mt-0.5" />
                          <div className="space-y-1">
                            <div className="font-medium text-zinc-950">
                              Check your email
                            </div>
                            <div>
                              We've sent a reset link to {email}. Follow it to
                              set a new password.
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="text-sm leading-5 border-zinc-200 border-t-1 border-r-0 border-b-0 border-l-0 border-solid flex pt-4 justify-center items-center gap-4">
                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className="text-[#71717b]"
                      >
                        Back to login
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}