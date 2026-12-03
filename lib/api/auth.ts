import { User } from "@/types";
import { apiFetch } from "./client";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export async function login(input: LoginInput): Promise<User> {
  return apiFetch<User>("/api/auth/login", { method: "POST", body: JSON.stringify(input) });
}

export async function register(input: RegisterInput): Promise<User> {
  return apiFetch<User>("/api/auth/register", { method: "POST", body: JSON.stringify(input) });
}

export async function requestEmailOtp(email: string, purpose: "login" | "register"): Promise<{ sent: boolean; message: string }> {
  return apiFetch<{ sent: boolean; message: string }>("/api/auth/otp/request", { method: "POST", body: JSON.stringify({ email, purpose }) });
}

export async function verifyEmailOtp(email: string, code: string, purpose: "login" | "register"): Promise<User | { verified: true }> {
  return apiFetch<User | { verified: true }>("/api/auth/otp/verify", { method: "POST", body: JSON.stringify({ email, code, purpose }) });
}

export async function logout(): Promise<void> {
  return apiFetch<void>("/api/auth/logout", { method: "POST" });
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    return await apiFetch<User>("/api/auth/me");
  } catch {
    return null;
  }
}
