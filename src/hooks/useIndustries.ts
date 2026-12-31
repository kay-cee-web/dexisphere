"use client";

import { useEffect, useSyncExternalStore } from "react";
import { onAuthEvent } from "@/lib/auth/events";
import { industryStore } from "@/lib/industries/store";
import type { Industry } from "@/types/industry";

const SERVER = { state: null, error: "" };

/** The business types and this workspace's profile, read once and shared. */
export function useIndustries() {
  const snap = useSyncExternalStore(industryStore.subscribe, industryStore.get, () => SERVER);

  useEffect(() => {
    void industryStore.load();
    return onAuthEvent("logout", () => industryStore.reset());
  }, []);

  const current = snap.state?.current ?? null;
  const industry: Industry | null = (current && snap.state?.industries.find((i) => i.key === current.industry)) || null;

  return { state: snap.state, error: snap.error, current, industry, reload: () => industryStore.load(true) };
}
