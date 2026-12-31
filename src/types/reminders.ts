/** Appointment reminders (backend 2026-12-30): one setting per workspace. */
export type ReminderSettings = {
  enabled: boolean;
  /** Hours before the appointment: one of `ReminderConfig.hours`. */
  hours: number;
  sms: boolean;
  email: boolean;
  /** Empty = the workspace's name. */
  businessName: string;
  /** Empty = the default wording. */
  message: string;
  /** The calendars a booking goes on unless ticked otherwise. */
  calendars: string[];
};

export type ReminderConfig = {
  settings: ReminderSettings;
  hours: number[];
  defaults: { businessName: string; message: string };
  /** The number texts go from; empty when there's none to text from. */
  smsFrom: string;
  /** Reminders sent in the last 30 days. */
  sent30d: number;
  /** The calendars the workspace has connected (google, outlook, ebunode). */
  connectedCalendars: string[];
  /** Zoom bookings with no link get a meeting made on the owner's Zoom once it's connected; `ready` = the server has a Zoom app. */
  zoom: { connected: boolean; ready: boolean };
};
