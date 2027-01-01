"use client";

import { useEffect, useSyncExternalStore } from "react";
import { onAuthEvent } from "@/lib/auth/events";
import { teamStore } from "@/lib/team/store";

const SERVER = { state: null, error: "" };

/** The workspace's people, the signed-in person, saved replies and inbox settings, read once and shared. */
export function useTeam() {
  const snap = useSyncExternalStore(teamStore.subscribe, teamStore.get, () => SERVER);

  useEffect(() => {
    void teamStore.load();
    return onAuthEvent("logout", () => teamStore.reset());
  }, []);

  return { team: snap.state, error: snap.error, reload: () => teamStore.load(true), patch: teamStore.patch };
}
