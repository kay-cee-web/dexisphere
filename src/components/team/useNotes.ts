"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/errors";
import { addNote, deleteNote, fetchNotes } from "@/services/team";
import type { InboxNote, TeamSubject } from "@/types/team";

/** A conversation's internal notes: read when the panel first opens, newest first. */
export function useNotes(subject: TeamSubject, open: boolean, onCount?: (n: number) => void) {
  const [notes, setNotes] = useState<InboxNote[] | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const { type, id } = subject;

  useEffect(() => {
    if (!open || notes) return;
    let live = true;
    fetchNotes({ type, id })
      .then((n) => live && setNotes(n))
      .catch((err) => live && setError(extractApiError(err, "Could not load the notes")));
    return () => { live = false; };
  }, [open, notes, type, id]);

  const add = useCallback(async (body: string) => {
    setSaving(true);
    try {
      const note = await addNote({ type, id }, body);
      setNotes((n) => {
        const next = [note, ...(n ?? [])];
        onCount?.(next.length);
        return next;
      });
      return true;
    } catch (err) {
      toast.error(extractApiError(err, "Could not add the note"));
      return false;
    } finally {
      setSaving(false);
    }
  }, [type, id, onCount]);

  const remove = useCallback(async (noteId: string) => {
    try {
      await deleteNote(noteId);
      setNotes((n) => {
        const next = (n ?? []).filter((x) => x.id !== noteId);
        onCount?.(next.length);
        return next;
      });
    } catch (err) {
      toast.error(extractApiError(err, "Could not delete the note"));
    }
  }, [onCount]);

  return { notes, error, saving, add, remove };
}
