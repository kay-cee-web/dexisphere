/**
 * Where an appointment's call happens (backend 2026-12-30). Zoom is made on the
 * user's own Zoom account once it's connected (2026-12-31), or takes a pasted
 * link; Teams takes a pasted link; Google Meet is made on Google Calendar when no link is pasted;
 * an Ebunode room is held on the user's own Ebunode account. The note taker
 * (Dexisphere's own, run by Ebunode like Skribby before it) joins Zoom, Meet and
 * Teams calls; an Ebunode room writes its own notes. Either way the notes land
 * in Notes and the user's own action items in Tasks.
 */
export type MeetingPlatform = "" | "zoom" | "google_meet" | "teams" | "ebunode";

export const MEETING_PLATFORMS: { key: MeetingPlatform; label: string }[] = [
  { key: "", label: "No video call" },
  { key: "zoom", label: "Zoom" },
  { key: "google_meet", label: "Google Meet" },
  { key: "teams", label: "Microsoft Teams" },
  { key: "ebunode", label: "Ebunode room" },
];

export const platformLabel = (key: string) => MEETING_PLATFORMS.find((p) => p.key === key)?.label ?? "";

/** For a narrow table cell. */
const SHORT: Record<string, string> = { zoom: "Zoom", google_meet: "Google Meet", teams: "Teams", ebunode: "Ebunode room" };
export const platformShort = (key: string) => SHORT[key] ?? "";

/** Platforms Ebunode's note taker can join. */
export const NOTETAKER_PLATFORMS: MeetingPlatform[] = ["zoom", "google_meet", "teams"];
