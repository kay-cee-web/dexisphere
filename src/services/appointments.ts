import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { fetchAllPages } from "@/lib/api/paginate";
import { normalizeAppointment } from "@/lib/records/normalizeOutreach";
import type { Appointment } from "@/types/records";

/**
 * GET /appointments?when=all&per_page=100&page → paginated. Like Macrid, read
 * everything and split upcoming/past in the browser. Sorted by start time.
 */
export async function fetchAppointments(): Promise<Appointment[]> {
  const { rows } = await fetchAllPages("/appointments", {
    params: { when: "all" },
    key: "appointments",
    perPage: 100,
    maxPages: 25,
    fallback: "Could not load appointments",
  });
  const start = (a: Appointment) => (a.startAt ? new Date(a.startAt).getTime() || 0 : 0);
  return rows.map(normalizeAppointment).sort((a, b) => start(a) - start(b));
}

export type NewAppointment = {
  title: string;
  /** ISO 8601 with the viewer's offset. */
  startAt: string;
  durationMinutes: number;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  location: string;
  description: string;
  calendars: string[];
  /** Book over a clash the user has been told about. */
  allowOverlap?: boolean;
  /** The call: zoom, google_meet, teams, ebunode or "" for none, its link, and Ebunode's note taker. */
  meetingPlatform?: string;
  meetingUrl?: string;
  notetaker?: boolean;
  /** The language the note taker listens for ("en", "es"… or "auto"). */
  notetakerLanguage?: string;
};

/**
 * POST /appointments. A clash is a 409 with `conflict`, which comes back as
 * `{clash}` so the form can say what it overlaps and offer to book anyway.
 */
export async function createAppointment(a: NewAppointment): Promise<{ ok: true } | { clash: string }> {
  const payload = {
    title: a.title, start_at: a.startAt, duration_minutes: a.durationMinutes, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    attendee_name: a.attendeeName || null, attendee_email: a.attendeeEmail || null, attendee_phone: a.attendeePhone || null,
    location: a.location || null, description: a.description || null, calendars: a.calendars, allow_overlap: a.allowOverlap ?? false,
    meeting_platform: a.meetingPlatform || null, meeting_url: a.meetingUrl || null, notetaker: a.notetaker ?? false,
    ...(a.notetaker && a.notetakerLanguage ? { notetaker_language: a.notetakerLanguage } : {}),
  };
  try {
    const { data } = await api.post("/appointments", payload);
    assertEnvelope(data, "Could not book the appointment");
    return { ok: true };
  } catch (err) {
    const res = (err as { response?: { status?: number; data?: { conflict?: { title?: string } } } }).response;
    if (res?.status === 409) return { clash: res.data?.conflict?.title || "another appointment" };
    throw err;
  }
}
