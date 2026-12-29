import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { pickList, toText } from "@/lib/api/pick";
import { nameFromEmail } from "@/lib/format";
import type { TeamMember } from "@/types/team";

/**
 * Workspace members (Macrid's CRM → Team, same routes). `GET /teams` answers
 * with the rows at `data`. `POST /teams` makes the person a sign-in and emails
 * them the Dexisphere invite with a temporary password (2026-12-29); its
 * `message` says whether the email went, and `invited: false` when it didn't.
 */
const normalize = (row: Record<string, unknown>): TeamMember => {
  const username = toText(row.username);
  return {
    id: toText(row.id),
    // A row with neither name nor username still draws, rather than reading as a failed load.
    name: toText(row.name) || username || "Unnamed",
    username,
    email: toText(row.email),
    role: toText(row.role) || "Member",
    addedAt: toText(row.created_at),
  };
};

export async function fetchTeam(): Promise<TeamMember[]> {
  const { data } = await api.get("/teams");
  assertEnvelope(data, "Could not load your members");
  return pickList<Record<string, unknown>>(data, "teams").map(normalize);
}

/**
 * The name and username come from the address (`nameFromEmail`); the member
 * can change both in their own settings. Answers the backend's own line.
 */
export async function inviteMember(email: string, role = "member"): Promise<{ message: string; invited: boolean }> {
  const address = email.trim();
  const { handle, name } = nameFromEmail(address);
  const { data } = await api.post("/teams", { name, username: handle, email: address, role });
  assertEnvelope(data, "Could not add that member");
  const body = (data ?? {}) as Record<string, unknown>;
  return {
    message: toText(body.message) || `${address} was added to this workspace.`,
    invited: body.invited !== false,
  };
}

export async function removeMember(id: string): Promise<void> {
  const { data } = await api.delete(`/teams/${id}`);
  assertEnvelope(data, "Could not remove that member");
}
