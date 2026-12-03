import "server-only";
import jwt from "jsonwebtoken";
import { serverEnv } from "./env";

export interface AuthTokenPayload {
  userId: string;
}

export function signToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, serverEnv.jwtSecret, { expiresIn: "30d" });
}

export function verifyToken(token: string): AuthTokenPayload | null {
  try {
    return jwt.verify(token, serverEnv.jwtSecret) as AuthTokenPayload;
  } catch {
    return null;
  }
}
