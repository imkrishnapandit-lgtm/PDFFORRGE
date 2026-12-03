import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types";

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
  clear: () => void;
}

/**
 * Persisted client-side auth state. This exists so the mock adapters (which
 * have no real cookie session) still give a coherent "logged in" UI across
 * page navigations during local dev/demo. Once a real backend is wired up
 * (see lib/api/auth.ts — the httpOnly session cookie it sets), this store
 * should be hydrated from `getCurrentUser()` on load rather than trusted by
 * itself, since localStorage isn't a security boundary.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clear: () => set({ user: null }),
    }),
    { name: "pdfforge-auth" }
  )
);
