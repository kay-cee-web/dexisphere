"use client";

import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { NotetakerLanguage } from "@/components/meetings/NotetakerLanguage";
import { MEETING_PLATFORMS, NOTETAKER_PLATFORMS, type MeetingPlatform } from "@/data/meetingPlatforms";
import { ZoomConnectRow } from "./ZoomConnectRow";

export type MeetingChoice = { platform: MeetingPlatform; url: string; notetaker: boolean; language: string };

type Props = {
  value: MeetingChoice;
  onChange: (next: MeetingChoice) => void;
  /** Ebunode is connected: an Ebunode room (on the user's own account) can be offered. */
  ebunode: boolean;
  /** Google Calendar is ticked for this booking, so a Meet link can be made there. */
  googleTicked: boolean;
  /** Zoom signed in: a Zoom booking with no link gets a meeting made on that account. */
  zoom?: { connected: boolean; ready: boolean };
};

/** The call behind a booking: Zoom (made on their account once connected), Meet, Teams or an Ebunode room, and Ebunode's note taker. */
export function MeetingFields({ value, onChange, ebunode, googleTicked, zoom }: Props) {
  const set = (patch: Partial<MeetingChoice>) => onChange({ ...value, ...patch });
  const { platform } = value;
  const canTakeNotes = NOTETAKER_PLATFORMS.includes(platform);

  return (
    <div className="grid gap-3">
      <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
        <div className="grid gap-1.5">
          <label htmlFor="na-call" className="text-sm font-medium text-ink">Video call</label>
          <Select id="na-call" value={platform} onChange={(e) => set({ platform: e.target.value as MeetingPlatform, url: "" })}>
            {MEETING_PLATFORMS.filter((p) => p.key !== "ebunode" || ebunode).map((p) => (
              <option key={p.key} value={p.key}>{p.label}</option>
            ))}
          </Select>
        </div>
        {platform && platform !== "ebunode" && (
          <TextField
            id="na-link"
            label={platform === "google_meet" ? "Meet link (optional)" : platform === "zoom" && zoom?.connected ? "Zoom link (optional)" : "Meeting link"}
            placeholder={platform === "zoom" ? "https://us02web.zoom.us/j/…" : platform === "teams" ? "https://teams.microsoft.com/l/meetup-join/…" : "https://meet.google.com/…"}
            value={value.url}
            onChange={(e) => set({ url: e.target.value })}
          />
        )}
      </div>
      {hintFor(platform, value.url, googleTicked, zoom?.connected ?? false) && <p className="text-xs text-muted">{hintFor(platform, value.url, googleTicked, zoom?.connected ?? false)}</p>}
      {platform === "zoom" && zoom?.ready && !zoom.connected && !value.url.trim() && <ZoomConnectRow />}
      {canTakeNotes && (
        <label className="flex items-start gap-2.5 rounded-xl border border-line bg-raised/40 p-3">
          <input type="checkbox" className="mt-0.5" checked={value.notetaker} onChange={(e) => set({ notetaker: e.target.checked })} />
          <span className="grid gap-0.5 text-sm">
            <span className="font-medium text-ink">Send the note taker</span>
            <span className="text-xs text-muted">
              It joins the call, and everyone sees it. The notes land in Notes and your action items in Tasks. 300 free minutes a month, then tokens per recorded hour.
            </span>
          </span>
        </label>
      )}
      {canTakeNotes && value.notetaker && <NotetakerLanguage id="na-language" value={value.language} onChange={(language) => set({ language })} />}
    </div>
  );
}

function hintFor(platform: MeetingPlatform, url: string, googleTicked: boolean, zoomConnected: boolean): string {
  if (platform === "zoom" && zoomConnected && !url.trim()) return "Leave it empty and a Zoom meeting is made on your account when you book. Moving the booking moves the meeting; cancelling ends it.";
  if (platform === "ebunode") return "Ebunode makes the room and its link goes on every calendar you tick. Ebunode writes the notes after the call.";
  if (platform === "google_meet" && !url.trim()) {
    return googleTicked ? "A Meet link is made on your Google Calendar when you book." : "Tick Google Calendar below to have a Meet link made, or paste one.";
  }
  return "";
}
