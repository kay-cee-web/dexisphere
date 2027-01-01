/** Workspace records (CRM and outreach), normalised from Macrid's Laravel rows. */

export type RecordList = {
  id: string;
  name: string;
  description: string;
  contactsCount: number;
  createdAt: string | null;
};

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  website: string;
  /** The raw columns, for editing; `location` is what tables show. */
  city: string;
  country: string;
  location: string;
  /** Raw status; casing varies (ACTIVE, not_contacted, booked). */
  status: string;
  score: number | null;
  listId: string;
  /** Its tags (lists became tags, 2027-01-01); a customer can have many. */
  tags: { id: string; name: string; color: string }[];
  createdAt: string | null;
};

export type Deal = {
  id: string;
  name: string;
  stage: string;
  amount: number | null;
  closeDate: string | null;
  owner: string;
  /** Free text, not a company id. */
  company: string;
  priority: string;
  createdAt: string | null;
};

export type Task = {
  id: string;
  name: string;
  type: string;
  priority: string;
  deal: string;
  owner: string;
  startDate: string | null;
  endDate: string | null;
  status: string;
  note: string;
  createdAt: string | null;
};

export type Appointment = {
  id: string;
  title: string;
  startAt: string | null;
  durationMinutes: number | null;
  status: string;
  attendeeName: string;
  attendeeEmail: string;
  location: string;
  fromBookingPage: boolean;
  createdAt: string | null;
  /** When the reminder went out, and why part of it couldn't. */
  reminderSentAt: string | null;
  reminderError: string;
  /** The calendars it should be on (google, outlook, ebunode), and the ones it is on now. */
  calendars: string[];
  calendarsOn: string[];
  /** The call: zoom, google_meet, teams, ebunode or "", its link, and whether Ebunode's note taker joins. */
  meetingPlatform: string;
  /** The Zoom meeting was made on the owner's Zoom account (not a pasted link). */
  zoomMade: boolean;
  meetingUrl: string;
  notetaker: boolean;
  /** The call's notes record once one exists: its status and the note it wrote. */
  meeting: { status: string; noteId: string } | null;
};

export type EmailCampaign = {
  id: string;
  subject: string;
  status: string;
  recipients: number | null;
  openRate: number | null;
  clickRate: number | null;
  reason: string;
  createdAt: string | null;
};

export type WhatsAppCampaign = {
  id: string;
  name: string;
  status: string;
  recipients: number | null;
  sent: number | null;
  delivered: number | null;
  read: number | null;
  replied: number | null;
  failed: number | null;
  sendAt: string | null;
  createdAt: string | null;
};

/** One text in an SMS campaign: who it went to and how it ended. */
export type SmsLog = {
  id: string;
  campaignId: string;
  to: string;
  status: string;
  error: string;
  cost: number | null;
  at: string | null;
};

export type SmsCampaign = {
  id: string;
  name: string;
  message: string;
  status: string;
  type: string;
  recipients: number | null;
  /** Scheduled send time, or the creation time. */
  sendAt: string | null;
  createdAt: string | null;
};
