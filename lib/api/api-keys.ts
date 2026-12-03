import { ApiKey } from "@/types";
import { mockDelay, mockId, apiFetch } from "./client";

// No backend route exists yet for this feature (see README "What's real
// vs. still stubbed"). Stays mock regardless of NEXT_PUBLIC_API_MODE until
// a matching app/api/* route is built — delete this line and the mock
// branches below once it is.
const NOT_YET_IMPLEMENTED = true;


export async function listApiKeys(): Promise<ApiKey[]> {
  if (NOT_YET_IMPLEMENTED) {
    await mockDelay(250);
    return [
      {
        id: mockId("key"),
        name: "Production",
        keyPreview: "•••• 8f2a",
        createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
        lastUsedAt: new Date(Date.now() - 3 * 3600000).toISOString(),
        status: "active",
      },
    ];
  }
  return apiFetch<ApiKey[]>("/api/api-keys");
}

/** Full secret is only ever returned once, from this call, at creation time. */
export async function createApiKey(name: string): Promise<{ key: ApiKey; secret: string }> {
  if (NOT_YET_IMPLEMENTED) {
    await mockDelay(400);
    const secret = `pdff_live_${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
    return {
      secret,
      key: {
        id: mockId("key"),
        name,
        keyPreview: `•••• ${secret.slice(-4)}`,
        createdAt: new Date().toISOString(),
        status: "active",
      },
    };
  }
  return apiFetch("/api/api-keys", { method: "POST", body: JSON.stringify({ name }) });
}

export async function revokeApiKey(id: string): Promise<void> {
  if (NOT_YET_IMPLEMENTED) return void (await mockDelay(150));
  return apiFetch<void>(`/api/api-keys/${id}`, { method: "DELETE" });
}
