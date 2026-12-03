import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/server/prisma";
import { serverEnv } from "@/lib/server/env";
import { HttpError, Errors } from "@/lib/server/errors";

export type EmailOtpPurpose = "login" | "register";

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function otpEmail(purpose: EmailOtpPurpose, code: string) {
  const action = purpose === "register" ? "verify your email and finish creating your account" : "sign in to your account";
  const subject = purpose === "register" ? "Verify your PDFForge email" : "Your PDFForge sign-in code";
  const heading = purpose === "register" ? "Verify your email" : "Your sign-in code";
  const text = `Your PDFForge verification code is ${code}. Enter it to ${action}. This code expires in 10 minutes. If you did not request it, you can ignore this email.`;
  const html = `<!doctype html><html><body style="margin:0;background:#f4f7fc;font-family:Inter,Arial,sans-serif;color:#1b2940"><div style="max-width:560px;margin:32px auto;padding:0 16px"><div style="overflow:hidden;border:1px solid #e3eaf4;border-radius:18px;background:#fff;box-shadow:0 12px 36px rgba(30,55,100,.08)"><div style="padding:24px 28px;border-bottom:1px solid #edf1f7"><div style="display:flex;align-items:center;gap:10px"><span style="display:inline-block;width:34px;height:34px;border-radius:10px;background:linear-gradient(140deg,#1688ff,#7952ea);color:#fff;text-align:center;line-height:34px;font-size:17px;font-weight:700">P</span><strong style="font-size:17px;letter-spacing:-.3px">PDFForge</strong></div></div><div style="padding:30px 28px"><p style="margin:0 0 8px;color:#64748b;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase">Email verification</p><h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;letter-spacing:-.6px">${heading}</h1><p style="margin:0;color:#53627a;font-size:15px;line-height:1.65">Enter this code to ${action}:</p><div style="margin:24px 0;padding:18px;border:1px solid #dce8fb;border-radius:14px;background:#f4f8ff;text-align:center"><span style="color:#1d6de0;font-size:34px;font-weight:750;letter-spacing:9px">${code}</span></div><p style="margin:0;color:#69788e;font-size:13px;line-height:1.6">This code expires in 10 minutes. If you did not request it, you can ignore this email.</p></div></div><p style="margin:16px 0 0;text-align:center;color:#97a2b2;font-size:11px">PDFForge · Work smarter with PDFs.</p></div></body></html>`;
  return { subject, text, html };
}

function hashCode(email: string, purpose: EmailOtpPurpose, code: string) {
  return createHmac("sha256", serverEnv.jwtSecret)
    .update(`${normalizeEmail(email)}:${purpose}:${code}`)
    .digest("hex");
}

export async function sendEmailOtp(emailInput: string, purpose: EmailOtpPurpose) {
  const email = normalizeEmail(emailInput);
  const user = await prisma.user.findUnique({ where: { email } });
  if (purpose === "login" && !user) {
    // Do not reveal whether an address has an account.
    return { sent: false };
  }
  if (purpose === "register" && user) {
    throw Errors.conflict("An account with that email already exists. Sign in instead.");
  }

  const now = new Date();
  const previousOtp = await prisma.emailOtp.findFirst({
    where: { email, purpose, createdAt: { gt: new Date(now.getTime() - 60_000) } },
    orderBy: { createdAt: "desc" },
  });
  if (previousOtp) throw new HttpError(429, "otp_rate_limited", "Wait one minute before requesting another code.");

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    throw new HttpError(503, "email_not_configured", "Email codes are not configured yet. Add RESEND_API_KEY and a verified EMAIL_FROM address to .env, then restart the server.");
  }

  const latestOtp = await prisma.emailOtp.findFirst({
    where: { email, purpose },
    orderBy: { createdAt: "desc" },
  });
  let code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  while (latestOtp && hashCode(email, purpose, code) === latestOtp.codeHash) {
    code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  }
  const message = otpEmail(purpose, code);
  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [email], ...message }),
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new HttpError(502, "email_delivery_failed", "We couldn't reach the email service. Check your connection and try again.");
  }
  if (!response.ok) {
    if (response.status === 401) {
      throw new HttpError(503, "resend_api_key_rejected", "Resend rejected the API key. Revoke the exposed key, add a newly created sending key to .env, and restart the server.");
    }
    if (response.status === 403) {
      throw new HttpError(503, "resend_sender_rejected", "Resend rejected the sender. EMAIL_FROM must use an address at a domain verified in Resend; a regular Gmail address cannot be used as the sender.");
    }
    if (response.status === 422) {
      throw new HttpError(503, "resend_email_rejected", "Resend rejected the email details. Check that the recipient address is valid and EMAIL_FROM uses your verified Resend domain.");
    }
    throw new HttpError(502, "email_delivery_failed", "Resend couldn't deliver the code. Check the Resend Emails log for the request error.");
  }

  await prisma.emailOtp.deleteMany({ where: { email, purpose } });
  await prisma.emailOtp.create({
    data: {
      email,
      purpose,
      codeHash: hashCode(email, purpose, code),
      expiresAt: new Date(now.getTime() + 10 * 60_000),
    },
  });
  return { sent: true };
}

export async function verifyEmailOtp(emailInput: string, purpose: EmailOtpPurpose, code: string) {
  const email = normalizeEmail(emailInput);
  const record = await prisma.emailOtp.findFirst({
    where: { email, purpose },
    orderBy: { createdAt: "desc" },
  });
  if (!record || record.expiresAt <= new Date() || record.attempts >= 5 || record.verifiedAt) {
    throw new HttpError(400, "invalid_or_expired_code", "That code is invalid or expired. Request a new one.");
  }

  const expected = Buffer.from(record.codeHash, "hex");
  const supplied = Buffer.from(hashCode(email, purpose, code), "hex");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    await prisma.emailOtp.update({ where: { id: record.id }, data: { attempts: { increment: 1 } } });
    throw new HttpError(400, "invalid_or_expired_code", "That code is invalid or expired. Check it and try again.");
  }

  if (purpose === "register") {
    await prisma.emailOtp.update({ where: { id: record.id }, data: { verifiedAt: new Date(), codeHash: "" } });
    return { verified: true as const };
  }

  await prisma.emailOtp.delete({ where: { id: record.id } });
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw Errors.invalidCredentials();
  return { verified: true as const, user };
}
