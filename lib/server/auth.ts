import "server-only";
import { cookies } from "next/headers";
import { verifyToken } from "./jwt";
import { prisma } from "./prisma";
import { Errors } from "./errors";

export const SESSION_COOKIE = "session";

/** Returns the current user's id from the session cookie, or null if signed out. */
export async function getCurrentUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  return payload?.userId ?? null;
}

/** Throws Errors.unauthorized() if there's no valid session. */
export async function requireUserId(): Promise<string> {
  const userId = await getCurrentUserId();
  if (!userId) throw Errors.unauthorized();
  return userId;
}

export async function requireAdmin(): Promise<string> {
  const userId = await requireUserId();
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== "admin") throw Errors.forbidden("Admin access required.");
  return userId;
}
