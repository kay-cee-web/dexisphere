import { fetchIndustries } from "@/services/industries";
import type { IndustryState } from "@/types/industry";

/**
 * One read of `/industries` shared by Home (the setup card, the suggestion
 * chips), Settings › Your business and the WhatsApp templates, so a setup
 * done in one place shows everywhere at once. Cleared on logout.
 */
type Snapshot = { state: IndustryState | null; error: string };

let snapshot: Snapshot = { state: null, error: "" };
let pending: Promise<void> | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

export const industryStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  get: () => snapshot,
  set(state: IndustryState) {
    snapshot = { state, error: "" };
    emit();
  },
  load(force = false) {
    if (pending || (snapshot.state && !force)) return pending ?? Promise.resolve();
    pending = fetchIndustries()
      .then((state) => { snapshot = { state, error: "" }; })
      .catch((err: unknown) => { snapshot = { ...snapshot, error: err instanceof Error ? err.message : "Could not load the business types" }; })
      .finally(() => { pending = null; emit(); });
    return pending;
  },
  reset() {
    snapshot = { state: null, error: "" };
    emit();
  },
};
