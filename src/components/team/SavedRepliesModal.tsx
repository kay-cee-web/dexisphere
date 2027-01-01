"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Modal } from "@/components/ui/Modal";
import { useTeam } from "@/hooks/useTeam";
import { extractApiError } from "@/lib/api/errors";
import { deleteSavedReply } from "@/services/team";
import type { SavedReply } from "@/types/team";
import { SavedReplyForm } from "./SavedReplyForm";

type Props = { onClose: () => void };

/** Every saved reply in the workspace, shared by the whole team: add, edit, delete. Most used first. */
export function SavedRepliesModal({ onClose }: Props) {
  const { team, patch } = useTeam();
  const [editing, setEditing] = useState<SavedReply | "new" | null>(null);
  const replies = team?.savedReplies ?? [];

  const saved = (r: SavedReply) => {
    patch((s) => ({ ...s, savedReplies: s.savedReplies.some((x) => x.id === r.id) ? s.savedReplies.map((x) => (x.id === r.id ? r : x)) : [r, ...s.savedReplies] }));
    setEditing(null);
  };

  const remove = async (r: SavedReply) => {
    try {
      await deleteSavedReply(r.id);
      patch((s) => ({ ...s, savedReplies: s.savedReplies.filter((x) => x.id !== r.id) }));
      toast.success("Saved reply deleted.");
    } catch (err) {
      toast.error(extractApiError(err, "Could not delete it"));
    }
  };

  return (
    <Modal open onClose={onClose} size="lg" title="Saved replies" description="Answers your team gives again and again. Pick one in any reply box, or type / and its shortcut.">
      <div className="grid gap-3">
        {editing ? (
          <SavedReplyForm key={editing === "new" ? "new" : editing.id} reply={editing === "new" ? null : editing} onSaved={saved} onCancel={() => setEditing(null)} />
        ) : (
          <Button type="button" variant="secondary" size="sm" iconRight={<Plus className="size-3.5" />} onClick={() => setEditing("new")} className="justify-self-start">
            New saved reply
          </Button>
        )}
        {replies.length === 0 && !editing && <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">None yet. Start with your opening hours, prices or how to book.</p>}
        {replies.length > 0 && (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {replies.map((r) => (
              <li key={r.id} className="flex items-start gap-3 p-3.5">
                <div className="grid min-w-0 flex-1 gap-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
                    {r.title}
                    {r.shortcut && <span className="rounded bg-raised px-1.5 font-mono text-[11px] text-muted ring-1 ring-inset ring-line">/{r.shortcut}</span>}
                    <span className="font-mono text-[11px] font-normal text-muted">used {r.uses}×</span>
                  </p>
                  <p className="line-clamp-2 whitespace-pre-wrap text-xs text-muted">{r.body}</p>
                </div>
                <IconButton label={`Edit ${r.title}`} size="sm" onClick={() => setEditing(r)}><Pencil className="size-3.5" /></IconButton>
                <IconButton label={`Delete ${r.title}`} size="sm" onClick={() => void remove(r)}><Trash2 className="size-3.5" /></IconButton>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
