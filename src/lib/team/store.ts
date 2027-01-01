import { fetchTeam } from "@/services/team";
import type { TeamState } from "@/types/team";

/**
 * One read of `/conversations/team` shared by every pane, the reply box's
 * saved replies and the inbox settings, so a saved reply added in one place
 * is offered everywhere at once. Cleared on logout.
 */
type Snapshot = { state: TeamState | null; error: string };

let snapshot: Snapshot = { state: null, error: "" };
let pending: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const teamStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  get: () => snapshot,
  /** Changes part of the state in place (a saved reply added, the settings saved). */
  patch(change: (s: TeamState) => TeamState) {
    if (!snapshot.state) return;
    snapshot = { state: change(snapshot.state), error: "" };
    emit();
  },
  load(force = false) {
    if (pending || (snapshot.state && !force)) return pending ?? Promise.resolve();
    pending = fetchTeam()
      .then((state) => { snapshot = { state, error: "" }; })
      .catch((err: unknown) => { snapshot = { ...snapshot, error: err instanceof Error ? err.message : "Could not load your team" }; })
      .finally(() => { pending = null; emit(); });
    return pending;
  },
  reset() {
    snapshot = { state: null, error: "" };
    emit();
  },
};
