/**
 * A row from `GET /teams`. There is no role column yet: `POST /teams` accepts
 * `role` and drops it, so everyone the endpoint returns reads as a member.
 */
export type TeamMember = {
  id: string;
  name: string;
  username: string;
  email: string;
  role: string;
  /** ISO string from `created_at`, or "" when the row has none. */
  addedAt: string;
};

/** Someone on the workspace who can be given a conversation (`GET /conversations/team`). */
export type Teammate = { id: string; name: string; email: string; picture: string; role: string };

/** A note the team keeps on a conversation; the customer never sees it. */
export type InboxNote = { id: string; body: string; author: { id: string; name: string; picture: string }; at: string };

/** A reply saved for reuse. `{first_name}`, `{name}`, `{business}` and `{agent}` are filled in when it's used. */
export type SavedReply = { id: string; title: string; body: string; shortcut: string; uses: number; updatedAt: string };

export type InboxSettings = { autoCloseHours: number | null; choices: number[] };

export type TeamState = { people: Teammate[]; me: string; settings: InboxSettings; savedReplies: SavedReply[] };

/** What a note or an assignment is on. */
export type TeamSubject = { type: "chat" | "email"; id: string };

export type ResponseTime = { avg: number | null; median: number | null; n: number };

/** `GET /conversations/report?days=`: the inbox over the last 7, 30 or 90 days. Times are in seconds. */
export type InboxReport = {
  days: number;
  timezone: string;
  totals: {
    conversations: number;
    previous: number;
    aiResolved: number;
    personResolved: number;
    aiShare: number | null;
    handedOver: number;
    open: number;
    waiting: number;
    unassignedHuman: number;
    firstResponse: ResponseTime;
    personAfterHandoff: ResponseTime;
  };
  daily: { date: string; conversations: number; ai: number; person: number }[];
  /** 7 rows (Monday first) × 24 hours: messages customers sent. */
  heatmap: number[][];
  channels: { channel: string; conversations: number; aiResolved: number; personResolved: number; handedOver: number; firstResponse: number | null }[];
  people: { id: string; name: string; picture: string; assigned: number; replies: number; resolved: number; firstReply: number | null }[];
};
