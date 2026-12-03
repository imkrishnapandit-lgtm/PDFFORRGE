import { User } from "@/types";
import { USE_MOCK, mockDelay, apiFetch } from "./client";

export async function updateProfile(patch: Partial<Pick<User, "name" | "avatarUrl">>): Promise<User> {
  if (USE_MOCK) {
    await mockDelay(300);
    return {
      id: "user_mock",
      name: patch.name ?? "Demo User",
      email: "demo@pdfforge.app",
      plan: "free",
      role: "user",
      createdAt: new Date().toISOString(),
      avatarUrl: patch.avatarUrl,
    };
  }
  return apiFetch<User>("/api/users/me", { method: "PATCH", body: JSON.stringify(patch) });
}
