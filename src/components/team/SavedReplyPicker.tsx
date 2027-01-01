"use client";

import { useState } from "react";
import { MessageSquareText, Search, Settings2 } from "lucide-react";
import { FloatingPanel } from "@/components/ui/FloatingPanel";
import { Input } from "@/components/ui/Input";
import type { SavedReply } from "@/types/team";
import { SavedRepliesModal } from "./SavedRepliesModal";

type Props = { replies: SavedReply[]; busy: boolean; onPick: (reply: SavedReply) => void };

/** The reply box's saved replies: search them, pick one, or add and edit them. */
export function SavedReplyPicker({ replies, busy, onPick }: Props) {
  const [q, setQ] = useState("");
  const [managing, setManaging] = useState(false);
  const needle = q.trim().toLowerCase();
  const shown = replies.filter((r) => !needle || `${r.title} ${r.body} ${r.shortcut}`.toLowerCase().includes(needle));

  return (
    <>
      <FloatingPanel
        label="Saved replies"
        width={360}
        trigger={(props) => (
          <button {...props} type="button" disabled={busy} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-muted hover:bg-raised hover:text-ink disabled:opacity-60">
            <MessageSquareText className="size-3.5" aria-hidden />
            <span className="hidden sm:inline">Saved replies</span>
          </button>
        )}
      >
        {(close) => (
          <div className="grid gap-2 p-3">
            <Input leading={<Search />} placeholder="Search saved replies" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search saved replies" />
            {replies.length === 0 ? (
              <p className="px-1 py-4 text-center text-xs text-muted">No saved replies yet. Save the answers your team gives again and again, then type / to use one.</p>
            ) : shown.length === 0 ? (
              <p className="px-1 py-4 text-center text-xs text-muted">Nothing matches.</p>
            ) : (
              <ul className="grid max-h-72 gap-0.5 overflow-y-auto">
                {shown.map((r) => (
                  <li key={r.id}>
                    <button type="button" onClick={() => { onPick(r); close(); }} className="grid w-full gap-0.5 rounded-lg px-2.5 py-2 text-left hover:bg-raised">
                      <span className="flex items-center gap-2 text-sm font-medium text-ink">
                        <span className="truncate">{r.title}</span>
                        {r.shortcut && <span className="ml-auto font-mono text-[11px] text-muted">/{r.shortcut}</span>}
                      </span>
                      <span className="line-clamp-2 text-xs text-muted">{r.body}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button type="button" onClick={() => { close(); setManaging(true); }} className="inline-flex items-center gap-1.5 justify-self-start rounded-lg px-2 py-1.5 text-xs text-accent hover:bg-accent-soft">
              <Settings2 className="size-3.5" aria-hidden />
              Add or edit saved replies
            </button>
          </div>
        )}
      </FloatingPanel>
      {managing && <SavedRepliesModal onClose={() => setManaging(false)} />}
    </>
  );
}
