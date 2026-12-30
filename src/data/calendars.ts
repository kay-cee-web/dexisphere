import type { Connector } from "@/types/connector";
import { CONNECTORS } from "@/data/connectors";

/**
 * The calendars an appointment can go on (backend 2026-12-30): Google, Outlook
 * and Ebunode's Calendar, each an outside app the user connects. `connector` is
 * the catalogue entry whose logo stands for it.
 */
export type CalendarKey = "google" | "outlook" | "ebunode";

export const CALENDARS: { key: CalendarKey; label: string; connector: string }[] = [
  { key: "google", label: "Google Calendar", connector: "calendar" },
  { key: "outlook", label: "Outlook", connector: "outlook_mail" },
  { key: "ebunode", label: "Ebunode Calendar", connector: "ebunode" },
];

export const calendarLabel = (key: string) => CALENDARS.find((c) => c.key === key)?.label ?? key;

export const calendarConnector = (key: string): Connector | undefined =>
  CONNECTORS.find((c) => c.key === CALENDARS.find((x) => x.key === key)?.connector);
