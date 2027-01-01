"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useTeam } from "@/hooks/useTeam";
import { extractApiError } from "@/lib/api/errors";
import { applySavedReply } from "@/services/team";
import type { SavedReply } from "@/types/team";

/** What a "/word" typed at the start of the reply matches: its shortcut first, then its title. */
export function slashMatches(text: string, replies: SavedReply[]): SavedReply[] {
  const m = /^\/([\w-]*)$/.exec(text.trim());
  if (!m) return [];
  const q = m[1].toLowerCase();
  const hit = (r: SavedReply) => (r.shortcut.startsWith(q) ? 0 : r.title.toLowerCase().includes(q) ? 1 : 2);
  return replies.filter((r) => hit(r) < 2).sort((a, b) => hit(a) - hit(b)).slice(0, 5);
}

/** Picks a saved reply: the server writes it out for this conversation ({first_name} and the rest), and counts the use. */
export function useSavedReplyPick(chatId: string | undefined, apply: (text: string) => void) {
  const { team, patch } = useTeam();
  const [busy, setBusy] = useState(false);

  const pick = async (reply: SavedReply) => {
    setBusy(true);
    try {
      apply(await applySavedReply(reply.id, chatId));
      patch((s) => ({ ...s, savedReplies: s.savedReplies.map((r) => (r.id === reply.id ? { ...r, uses: r.uses + 1 } : r)) }));
    } catch (err) {
      toast.error(extractApiError(err, "Could not use that reply"));
    } finally {
      setBusy(false);
    }
  };

  return { replies: team?.savedReplies ?? [], busy, pick };
}
