"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, Eye, EyeOff, Chrome, KeyRound } from "lucide-react";
import styles from "@/components/auth/auth-form.module.css";
import { loginSchema, LoginValues } from "@/schemas/auth";
import { login, requestEmailOtp, verifyEmailOtp } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useAuthStore } from "@/stores/auth-store";

export default function LoginPage() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"password" | "otp">("password");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpNotice, setOtpNotice] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const {
    register,
    getValues,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  useEffect(() => {
    const error = new URLSearchParams(window.location.search).get("error");
    if (error?.startsWith("google_")) {
      setFormError(error === "google_not_configured"
        ? "Google sign-in needs Google OAuth credentials. Add them to the local .env file first."
        : "Google sign-in couldn't be completed. Check the OAuth client settings and try again.");
    }
  }, []);

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      const user = await login(values);
      useAuthStore.getState().setUser(user);
      router.push("/dashboard/files");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Couldn't sign you in. Please try again.");
    }
  }

  async function sendCode() {
    setFormError(null);
    const email = getEmail();
    if (!email.includes("@")) {
      setFormError("Enter a valid email address first.");
      return;
    }
    setOtpBusy(true);
    try {
      const result = await requestEmailOtp(email, "login");
      setOtpSent(true);
      setOtpNotice(result.message);
      setFormError(null);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Couldn't send the sign-in code.");
    } finally {
      setOtpBusy(false);
    }
  }

  function getEmail() {
    return getValues("email").trim().toLowerCase();
  }

  async function signInWithCode() {
    setFormError(null);
    const email = getEmail();
    if (!/^\d{6}$/.test(otpCode)) {
      setFormError("Enter the 6 digit code from your email.");
      return;
    }
    setOtpBusy(true);
    try {
      const result = await verifyEmailOtp(email, otpCode, "login");
      if (!("id" in result)) throw new Error("The sign-in response did not include a user.");
      useAuthStore.getState().setUser(result);
      router.push("/dashboard/files");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Couldn't verify that code.");
    } finally {
      setOtpBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={mode === "password" ? handleSubmit(onSubmit) : (event) => event.preventDefault()} noValidate>
      <div className={styles["flex-column"]}>
        <label htmlFor="email">Email</label>
      </div>
      <div className={styles.inputForm}>
        <Mail className="h-4 w-4 shrink-0 text-slate-400" />
        <input
          id="email"
          type="email"
          autoComplete="email"
          className={styles.input}
          placeholder="Enter your Email"
          {...register("email")}
        />
      </div>
      {errors.email && <p className={styles.fieldError}>{errors.email.message}</p>}

      {mode === "password" && <div className={styles["flex-column"]}>
        <label htmlFor="password">Password</label>
      </div>}
      {mode === "password" && <div className={styles.inputForm}>
        <Lock className="h-4 w-4 shrink-0 text-slate-400" />
        <input
          id="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          className={styles.input}
          placeholder="Enter your Password"
          {...register("password")}
        />
        <button
          type="button"
          className={styles.eyeToggle}
          onClick={() => setShowPassword((v) => !v)}
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>}
      {mode === "password" && errors.password && <p className={styles.fieldError}>{errors.password.message}</p>}

      {mode === "password" && <div className={styles["flex-row"]}>
        <div>
          <input type="checkbox" id="rememberMe" {...register("rememberMe")} />
          <label htmlFor="rememberMe">Remember me</label>
        </div>
        <Link href="/forgot-password" className={styles.span}>
          Forgot password?
        </Link>
      </div>}

      {mode === "otp" && <>
        {otpSent && <div className={styles.inputForm}>
          <KeyRound className="h-4 w-4 shrink-0 text-slate-400" />
          <input value={otpCode} onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" className={styles.input} placeholder="6 digit email code" aria-label="Email verification code" />
        </div>}
        <button type="button" className={styles.otpButton} onClick={() => void sendCode()} disabled={otpBusy}>{otpBusy ? "Sending…" : otpSent ? "Resend code" : "Send email code"}</button>
        {otpNotice && <p className="text-xs leading-5 text-muted" role="status">{otpNotice}</p>}
      </>}

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}

      {mode === "password" && <button type="submit" className={styles["button-submit"]} disabled={isSubmitting}>
        {isSubmitting ? "Signing in…" : "Sign In"}
      </button>}
      {mode === "otp" && otpSent && <button type="button" className={styles["button-submit"]} disabled={otpBusy} onClick={() => void signInWithCode()}>{otpBusy ? "Verifying…" : "Verify and sign in"}</button>}

      <button type="button" className={styles.modeToggle} onClick={() => { setMode((current) => current === "password" ? "otp" : "password"); setFormError(null); setOtpCode(""); setOtpSent(false); setOtpNotice(""); }}>
        {mode === "password" ? "Sign in with an email code" : "Use password instead"}
      </button>

      <p className={styles.p}>
        Don&apos;t have an account?{" "}
        <Link href="/register" className={styles.span}>
          Sign Up
        </Link>
      </p>

      <a className={styles.btn} href="/api/auth/google">
        <Chrome className="h-4 w-4" /> Sign in with Google
      </a>
    </form>
  );
}
