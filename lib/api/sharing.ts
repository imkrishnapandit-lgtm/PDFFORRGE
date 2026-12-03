import { ShareLink } from "@/types";
import { mockDelay, mockId, apiFetch } from "./client";

// No backend route exists yet for this feature (see README "What's real
// vs. still stubbed"). Stays mock regardless of NEXT_PUBLIC_API_MODE until
// a matching app/api/* route is built — delete this line and the mock
// branches below once it is.
const NOT_YET_IMPLEMENTED = true;


export interface CreateShareLinkInput {
  fileId: string;
  expiresInDays?: number;
  password?: string;
  allowDownload: boolean;
}

export async function createShareLink(input: CreateShareLinkInput): Promise<ShareLink> {
  if (NOT_YET_IMPLEMENTED) {
    await mockDelay(400);
    const id = mockId("share");
    return {
      id,
      fileId: input.fileId,
      url: `https://pdfforge.app/s/${id}`,
      expiresAt: input.expiresInDays
        ? new Date(Date.now() + input.expiresInDays * 86400000).toISOString()
        : undefined,
      passwordProtected: Boolean(input.password),
      allowDownload: input.allowDownload,
      createdAt: new Date().toISOString(),
    };
  }
  return apiFetch<ShareLink>("/api/sharing", { method: "POST", body: JSON.stringify(input) });
}

export async function revokeShareLink(id: string): Promise<void> {
  if (NOT_YET_IMPLEMENTED) return void (await mockDelay(150));
  return apiFetch<void>(`/api/sharing/${id}`, { method: "DELETE" });
}
