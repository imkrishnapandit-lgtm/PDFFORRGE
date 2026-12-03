"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Mail, Lock, Eye, EyeOff, Chrome, KeyRound, CheckCircle2 } from "lucide-react";
import styles from "@/components/auth/auth-form.module.css";
import { registerSchema, RegisterValues } from "@/schemas/auth";
import { register as registerUser, requestEmailOtp, verifyEmailOtp } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useAuthStore } from "@/stores/auth-store";

export default function RegisterPage() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpNotice, setOtpNotice] = useState("");
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const {
    register,
    getValues,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });
  const currentEmail = (watch("email") ?? "").trim().toLowerCase();
  const emailVerified = Boolean(currentEmail) && verifiedEmail === currentEmail;

  async function onSubmit(values: RegisterValues) {
    setFormError(null);
    if (verifiedEmail !== values.email.trim().toLowerCase()) {
      setFormError("Verify this email address with the code we sent before creating the account.");
      return;
    }
    try {
      const user = await registerUser(values);
      useAuthStore.getState().setUser(user);
      router.push("/dashboard/files");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Couldn't create your account. Please try again.");
    }
  }

  async function sendCode() {
    setFormError(null);
    const email = getValues("email").trim().toLowerCase();
    if (!email.includes("@")) {
      setFormError("Enter a valid email address first.");
      return;
    }
    setOtpBusy(true);
    try {
      const result = await requestEmailOtp(email, "register");
      setOtpSent(true);
      setOtpNotice(result.message);
      setVerifiedEmail("");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Couldn't send the verification code.");
    } finally {
      setOtpBusy(false);
    }
  }

  async function verifyCode() {
    setFormError(null);
    const email = getValues("email").trim().toLowerCase();
    if (!/^\d{6}$/.test(otpCode)) {
      setFormError("Enter the 6 digit code from your email.");
      return;
    }
    setOtpBusy(true);
    try {
      await verifyEmailOtp(email, otpCode, "register");
      setVerifiedEmail(email);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Couldn't verify that code.");
    } finally {
      setOtpBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className={styles["flex-column"]}>
        <label htmlFor="name">Name</label>
      </div>
      <div className={styles.inputForm}>
        <User className="h-4 w-4 shrink-0 text-slate-400" />
        <input id="name" autoComplete="name" className={styles.input} placeholder="Enter your Name" {...register("name")} />
      </div>
      {errors.name && <p className={styles.fieldError}>{errors.name.message}</p>}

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
      <button type="button" className={styles.otpButton} onClick={() => void sendCode()} disabled={otpBusy || emailVerified}>
        {emailVerified ? "Email verified" : otpBusy ? "Sending…" : otpSent ? "Resend verification code" : "Send verification code"}
      </button>
      {otpNotice && !emailVerified && <p className="text-xs leading-5 text-muted" role="status">{otpNotice}</p>}
      {otpSent && !emailVerified && <>
        <div className={styles.inputForm}>
          <KeyRound className="h-4 w-4 shrink-0 text-slate-400" />
          <input value={otpCode} onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" className={styles.input} placeholder="6 digit email code" aria-label="Email verification code" />
        </div>
        <button type="button" className={styles.otpButton} onClick={() => void verifyCode()} disabled={otpBusy}>{otpBusy ? "Verifying…" : "Verify email"}</button>
      </>}
      {emailVerified && <p className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700"><CheckCircle2 className="h-3.5 w-3.5" /> Email confirmed</p>}

      <div className={styles["flex-column"]}>
        <label htmlFor="password">Password</label>
      </div>
      <div className={styles.inputForm}>
        <Lock className="h-4 w-4 shrink-0 text-slate-400" />
        <input
          id="password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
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
      </div>
      {errors.password && <p className={styles.fieldError}>{errors.password.message}</p>}

      <div className={styles["flex-column"]}>
        <label htmlFor="confirmPassword">Confirm password</label>
      </div>
      <div className={styles.inputForm}>
        <Lock className="h-4 w-4 shrink-0 text-slate-400" />
        <input
          id="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          className={styles.input}
          placeholder="Confirm your Password"
          {...register("confirmPassword")}
        />
      </div>
      {errors.confirmPassword && <p className={styles.fieldError}>{errors.confirmPassword.message}</p>}

      <div className={styles["flex-row"]}>
        <div>
          <input type="checkbox" id="acceptTerms" {...register("acceptTerms")} />
          <label htmlFor="acceptTerms">
            I agree to the <Link href="#" className={styles.span}>Terms</Link>
          </label>
        </div>
      </div>
      {errors.acceptTerms && <p className={styles.fieldError}>{errors.acceptTerms.message}</p>}

      {formError && (
        <p className={styles.formError} role="alert">
          {formError}
        </p>
      )}

      <button type="submit" className={styles["button-submit"]} disabled={isSubmitting}>
        {isSubmitting ? "Creating account…" : "Sign Up"}
      </button>

      <p className={styles.p}>
        Already have an account?{" "}
        <Link href="/login" className={styles.span}>
          Log in
        </Link>
      </p>

      <a className={styles.btn} href="/api/auth/google">
        <Chrome className="h-4 w-4" /> Sign up with Google
      </a>
    </form>
  );
}
