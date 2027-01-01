"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { NotebookPen, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FloatingPanel } from "@/components/ui/FloatingPanel";
import { IconButton } from "@/components/ui/IconButton";
import { Skeleton } from "@/components/ui/Skeleton";
import { Textarea } from "@/components/ui/Textarea";
import { useTeam } from "@/hooks/useTeam";
import { cn } from "@/lib/cn";
import { timeAgo } from "@/lib/format";
import type { TeamSubject } from "@/types/team";
import { PersonAvatar } from "./PersonAvatar";
import { useNotes } from "./useNotes";

type Props = { subject: TeamSubject; count: number };

/** Internal notes: what the team knows about this conversation. The customer never sees them; @name tells a teammate. */
export function NotesButton({ subject, count: initial }: Props) {
  const [opened, setOpened] = useState(false);
  const [count, setCount] = useState(initial);
  const [text, setText] = useState("");
  const { notes, error, saving, add, remove } = useNotes(subject, opened, setCount);
  const { team } = useTeam();
  const firsts = (team?.people ?? []).filter((p) => p.id !== team?.me).map((p) => p.name.split(" ")[0]).slice(0, 3);

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (text.trim() && (await add(text))) setText("");
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void submit();
  };

  return (
    <FloatingPanel
      label="Internal notes"
      width={380}
      trigger={(props) => (
        <button
          {...props}
          onClick={(e) => { setOpened(true); props.onClick(e); }}
          type="button"
          className={cn("inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs text-ink hover:border-faint", count > 0 && "bg-warn-soft")}
        >
          <NotebookPen className="size-3.5" aria-hidden />
          Notes{count > 0 && <span className="font-mono text-[11px]">{count}</span>}
        </button>
      )}
    >
      {() => (
        <div className="grid gap-3 p-4">
          <div className="grid gap-0.5">
            <p className="text-sm font-medium text-ink">Internal notes</p>
            <p className="text-xs text-muted">Only your team sees these.{firsts.length > 0 && ` Type @${firsts[0]} to tell them.`}</p>
          </div>
          <form onSubmit={submit} className="grid gap-2">
            <Textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKey} maxLength={4000} placeholder="Add a note for the team…" aria-label="New note" />
            <Button type="submit" size="sm" loading={saving} disabled={!text.trim()} className="justify-self-end">Add note</Button>
          </form>
          {error && <p className="text-xs text-bad">{error}</p>}
          {!notes && !error && <Skeleton className="h-16 rounded-xl" />}
          {notes && notes.length === 0 && <p className="py-2 text-center text-xs text-muted">No notes yet.</p>}
          {notes && notes.length > 0 && (
            <ul className="grid max-h-80 gap-2 overflow-y-auto">
              {notes.map((n) => (
                <li key={n.id} className="group grid gap-1.5 rounded-xl bg-warn-soft/60 p-3 ring-1 ring-inset ring-line">
                  <div className="flex items-center gap-2">
                    <PersonAvatar name={n.author.name} picture={n.author.picture} size="xs" />
                    <span className="text-xs font-medium text-ink">{n.author.name}</span>
                    <span className="font-mono text-[11px] text-muted">{timeAgo(n.at)}</span>
                    <IconButton label="Delete note" size="sm" className="ml-auto opacity-0 group-hover:opacity-100 focus-visible:opacity-100" onClick={() => void remove(n.id)}>
                      <Trash2 className="size-3.5" />
                    </IconButton>
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-ink">{n.body}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </FloatingPanel>
  );
}
