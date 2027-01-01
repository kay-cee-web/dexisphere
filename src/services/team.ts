import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toText } from "@/lib/api/pick";
import { toNote, toReport, toSavedReply, toSettings, toTeam, toTeammate } from "@/lib/team/normalize";
import type { InboxNote, InboxReport, InboxSettings, SavedReply, TeamState, TeamSubject, Teammate } from "@/types/team";

/** The team inbox (backend 2027-01-01): who has a conversation, notes only the team sees, saved replies, closing quiet ones, reports. */

const path = (s: TeamSubject) => `/conversations/${s.type}/${encodeURIComponent(s.id)}`;

export async function fetchTeam(): Promise<TeamState> {
  const { data } = await api.get("/conversations/team");
  assertEnvelope(data, "Could not load your team");
  return toTeam(data);
}

/** `null` unassigns. */
export async function assignConversation(s: TeamSubject, userId: string | null): Promise<{ assignee: Teammate | null; message: string }> {
  const { data } = await api.put(`${path(s)}/assign`, { user_id: userId ? Number(userId) : null });
  assertEnvelope(data, "Could not assign it");
  return { assignee: data?.assignee ? toTeammate(data.assignee) : null, message: toText(data?.message) };
}

export async function fetchNotes(s: TeamSubject): Promise<InboxNote[]> {
  const { data } = await api.get(`${path(s)}/notes`);
  assertEnvelope(data, "Could not load the notes");
  return (Array.isArray(data?.notes) ? data.notes : []).map(toNote);
}

export async function addNote(s: TeamSubject, body: string): Promise<InboxNote> {
  const { data } = await api.post(`${path(s)}/notes`, { body: body.trim() });
  assertEnvelope(data, "Could not add the note");
  return toNote(data?.note);
}

export async function deleteNote(id: string): Promise<void> {
  const { data } = await api.delete(`/conversations/notes/${encodeURIComponent(id)}`);
  assertEnvelope(data, "Could not delete the note");
}

export type SavedReplyInput = { title: string; body: string; shortcut: string };
const replyBody = (i: SavedReplyInput) => ({ title: i.title.trim(), body: i.body.trim(), shortcut: i.shortcut.trim().replace(/^\//, "") || null });

export async function createSavedReply(input: SavedReplyInput): Promise<SavedReply> {
  const { data } = await api.post("/saved-replies", replyBody(input));
  assertEnvelope(data, "Could not save the reply");
  return toSavedReply(data?.saved_reply);
}

export async function updateSavedReply(id: string, input: SavedReplyInput): Promise<SavedReply> {
  const { data } = await api.put(`/saved-replies/${encodeURIComponent(id)}`, replyBody(input));
  assertEnvelope(data, "Could not save the reply");
  return toSavedReply(data?.saved_reply);
}

export async function deleteSavedReply(id: string): Promise<void> {
  const { data } = await api.delete(`/saved-replies/${encodeURIComponent(id)}`);
  assertEnvelope(data, "Could not delete the reply");
}

/** The reply written out for this conversation ({first_name} and the rest filled in), and counted as used. */
export async function applySavedReply(id: string, chatId?: string): Promise<string> {
  const { data } = await api.post(`/saved-replies/${encodeURIComponent(id)}/use`, { chat_id: chatId ? Number(chatId) : undefined });
  assertEnvelope(data, "Could not use the reply");
  return toText(data?.text);
}

export async function saveInboxSettings(autoCloseHours: number | null): Promise<{ settings: InboxSettings; message: string }> {
  const { data } = await api.put("/conversations/settings", { auto_close_hours: autoCloseHours });
  assertEnvelope(data, "Could not save that");
  return { settings: toSettings(data?.settings), message: toText(data?.message) };
}

export async function fetchInboxReport(days: number): Promise<InboxReport> {
  const { data } = await api.get("/conversations/report", { params: { days } });
  assertEnvelope(data, "Could not load the report");
  return toReport(data);
}
