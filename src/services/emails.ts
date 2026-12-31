import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { toEmailThread } from "@/lib/conversations/email";
import type { EmailThread } from "@/types/conversations";

/**
 * Emails the inbox assistant sorted, as the inbox reads and answers them.
 * The thread is `/conversations/email/{id}`; replying, rewriting and
 * dismissing are the assistant's own `/inbox/{id}/…` routes (the ones
 * Briefing used), which send from the mailbox itself — SMTP with the app
 * password, or Microsoft Graph for an Outlook sign-in.
 */
const path = (id: string) => `/inbox/${encodeURIComponent(id)}`;

export async function fetchEmailThread(id: string): Promise<EmailThread> {
  const { data } = await api.get(`/conversations/email/${encodeURIComponent(id)}`);
  assertEnvelope(data, "Could not open that email");
  return toEmailThread(data);
}

/** Sends the reply as written here (the draft, edited or not); a [placeholder] left in it is refused. */
export async function sendEmailReply(id: string, reply: { subject?: string; body: string }): Promise<string> {
  const { data } = await api.post(`${path(id)}/send`, reply);
  assertEnvelope(data, "Could not send the reply");
  return toText(data?.message) || "Reply sent.";
}

/** "Shorter", "offer Friday at 3": the assistant rewrites the draft. Costs a token. */
export async function redraftEmail(id: string, instruction: string): Promise<void> {
  const { data } = await api.post(`${path(id)}/redraft`, { instruction });
  assertEnvelope(data, "Could not rewrite the reply");
}

/** Nothing to send: it leaves "Waiting for you". */
export async function dismissEmail(id: string): Promise<void> {
  const { data } = await api.post(`${path(id)}/dismiss`);
  assertEnvelope(data, "Could not dismiss it");
}

/** A follow-up to an email already answered, drafted from the whole conversation. Nothing is saved or sent. Costs a token. */
export async function draftFollowUp(id: string, instruction: string): Promise<{ subject: string; body: string }> {
  const { data } = await api.post(`${path(id)}/follow-up`, { instruction: instruction || null });
  assertEnvelope(data, "Could not draft the follow-up");
  return { subject: toText(data?.draft?.subject), body: toText(data?.draft?.body) };
}
