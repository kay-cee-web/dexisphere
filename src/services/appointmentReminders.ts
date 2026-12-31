import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toBool, toNumber, toText } from "@/lib/api/pick";
import type { ReminderConfig, ReminderSettings } from "@/types/reminders";

/**
 * Appointment reminders: GET/PUT /appointment-reminders. A text from the
 * workspace's phone line (or its Twilio sender) and an email, a set number
 * of hours before; each appointment is reminded once.
 */
type Row = Record<string, unknown>;

const list = (v: unknown) => (Array.isArray(v) ? v.map(toText).filter(Boolean) : []);

const toConfig = (d: Row): ReminderConfig => {
  const s = (d.settings ?? {}) as Row;
  const defaults = (d.defaults ?? {}) as Row;
  const calendars = (d.calendars ?? {}) as Row;
  return {
    settings: {
      enabled: toBool(s.enabled, true),
      hours: toNumber(s.hours) || 24,
      sms: toBool(s.sms, true),
      email: toBool(s.email, true),
      businessName: toText(s.business_name),
      message: toText(s.message),
      calendars: list(calendars.default),
    },
    hours: (Array.isArray(d.hours) ? d.hours : [2, 24, 48]).map(toNumber).filter(Boolean),
    defaults: { businessName: toText(defaults.business_name), message: toText(defaults.message) },
    smsFrom: toText(d.sms_from),
    sent30d: toNumber(d.sent_30d),
    connectedCalendars: list(calendars.connected),
    zoom: { connected: toBool(((d.zoom ?? {}) as Row).connected, false), ready: toBool(((d.zoom ?? {}) as Row).ready, false) },
  };
};

export async function fetchReminders(): Promise<ReminderConfig> {
  const { data } = await api.get("/appointment-reminders");
  assertEnvelope(data, "Could not load the reminder settings");
  return toConfig(data);
}

export async function saveReminders(s: ReminderSettings): Promise<ReminderConfig> {
  const { data } = await api.put("/appointment-reminders", {
    enabled: s.enabled, hours: s.hours, sms: s.sms, email: s.email, business_name: s.businessName, message: s.message, calendars: s.calendars,
  });
  assertEnvelope(data, "Could not save the reminder settings");
  return toConfig(data);
}
