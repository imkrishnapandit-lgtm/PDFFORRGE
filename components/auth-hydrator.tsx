"use client";
import { useEffect } from "react";
import { USE_MOCK } from "@/lib/api/client";
import { getCurrentUser } from "@/lib/api/auth";
import { useAuthStore } from "@/stores/auth-store";

export function AuthHydrator() {
  useEffect(() => {
    if (USE_MOCK) return; // mock mode has no real session — trust the persisted store as-is
    getCurrentUser().then((user) => {
      useAuthStore.getState().setUser(user);
    });
  }, []);

  return null;
}
