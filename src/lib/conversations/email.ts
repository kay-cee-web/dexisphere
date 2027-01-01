import { toBool, toText } from "@/lib/api/pick";
import type { EmailReply, EmailRow, EmailStatus, EmailThread } from "@/types/conversations";
import { toMarks } from "@/lib/team/normalize";
import { iso, listOf, rowOf } from "./rows";

/** Emails in the inbox (`/conversations` rows with kind "email", `/conversations/email/{id}`). */
const EMAIL_STATUSES: EmailStatus[] = ["sorted", "drafted", "needs_review", "sent", "auto_sent", "dismissed", "failed"];

function toReply(raw: unknown): EmailReply {
  const r = rowOf(raw);
  const by = toText(r.sent_by);
  return { id: toText(r.id), subject: toText(r.subject), body: toText(r.body), sentBy: by === "auto" || by === "agent" ? by : "user", sentAt: iso(r.sent_at) };
}

export function toEmailRow(raw: unknown): EmailRow {
  const r = rowOf(raw);
  const priority = toText(r.priority);
  const sentBy = toText(r.sent_by);
  return {
    id: toText(r.id),
    mailboxId: toText(r.mailbox_id),
    mailbox: toText(r.mailbox),
    fromName: toText(r.from_name),
    fromEmail: toText(r.from_email),
    subject: toText(r.subject) || "(no subject)",
    summary: toText(r.summary),
    preview: toText(r.preview),
    category: toText(r.category),
    categoryLabel: toText(r.category_label),
    priority: priority === "high" || priority === "medium" || priority === "low" ? priority : "",
    status: EMAIL_STATUSES.find((s) => s === r.status) ?? "sorted",
    needsReview: toBool(r.needs_review, false),
    reviewReason: toText(r.review_reason),
    hasDraft: toBool(r.has_draft, false),
    sentBy: sentBy === "user" || sentBy === "auto" || sentBy === "agent" ? sentBy : "",
    sentAt: iso(r.sent_at),
    error: toText(r.error),
    leadId: toText(r.lead_id),
    body: toText(r.body),
    replyTo: toText(r.reply_to),
    draftSubject: toText(r.draft_subject),
    draftBody: toText(r.draft_body),
    html: toText(r.html),
    replies: listOf(r.replies).map(toReply),
    at: iso(r.at),
  };
}

export function toEmailThread(data: unknown): EmailThread {
  const d = rowOf(data);
  const m = d.mailbox ? rowOf(d.mailbox) : null;
  const c = rowOf(d.contact);
  const mode = m?.reply_mode;
  const email = toEmailRow(d.email);
  return {
    team: toMarks(d.team),
    contact: {
      name: toText(c.name) || email.fromName,
      email: toText(c.email) || email.replyTo || email.fromEmail,
      phone: toText(c.phone),
      leadId: toText(c.lead_id) || email.leadId,
    },
    email,
    earlier: listOf(d.earlier).map(toEmailRow),
    later: listOf(d.later).map(toEmailRow),
    mailbox: m
      ? {
          id: toText(m.id),
          email: toText(m.email),
          provider: toText(m.provider),
          authType: m.auth_type === "oauth" ? "oauth" : "password",
          canSend: toBool(m.can_send, false),
          replyMode: mode === "auto" || mode === "custom" ? mode : "draft",
          assistant: toBool(m.assistant, false),
          active: toBool(m.is_active, true),
        }
      : null,
  };
}

