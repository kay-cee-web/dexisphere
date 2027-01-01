"use client";

import type { TeamMarks } from "@/types/conversations";
import type { TeamSubject } from "@/types/team";
import { AssigneePicker } from "./AssigneePicker";
import { NotesButton } from "./NotesButton";

type Props = { subject: TeamSubject; marks?: Partial<TeamMarks>; onChanged?: () => void };

/** A reading pane's team row: who has it and the internal notes. Keyed by the subject, so a new conversation starts clean. */
export function TeamTools({ subject, marks, onChanged }: Props) {
  return (
    <span className="inline-flex items-center gap-2">
      <AssigneePicker key={`a-${subject.id}-${marks?.assignee?.id ?? ""}`} subject={subject} assignee={marks?.assignee ?? null} onChanged={onChanged} />
      <NotesButton key={`n-${subject.id}`} subject={subject} count={marks?.notes ?? 0} />
    </span>
  );
}
