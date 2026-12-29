"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { READING_POLL_MS } from "@/data/knowledge";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { isReading } from "@/lib/knowledge/normalize";
import {
  addKnowledgeFile,
  addKnowledgeText,
  addKnowledgeUrl,
  fetchKnowledge,
  refreshKnowledgeSource,
  removeKnowledgeSource,
} from "@/services/knowledge";

/**
 * One agent's knowledge base: the list (read again every few seconds while a
 * source is still being read) and every change to it. Each change toasts the
 * backend's own words and re-reads the list.
 */
export function useKnowledge(agentId: string) {
  const base = useAsync(() => fetchKnowledge(agentId), [agentId], "Could not load what this agent knows");
  const [uploading, setUploading] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const { reload } = base;
  const reading = base.data?.sources.some(isReading) ?? false;

  useEffect(() => {
    if (!reading) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") reload();
    }, READING_POLL_MS);
    return () => window.clearInterval(timer);
  }, [reading, reload]);

  /** Files go one after another, so a refusal (space full) stops the rest and says why. */
  const uploadFiles = useCallback(
    async (files: File[]) => {
      if (!files.length) return;
      setUploading(files.map((f) => f.name));
      try {
        for (const file of files) {
          try {
            await addKnowledgeFile(agentId, file);
          } catch (err) {
            toast.error(extractApiError(err, `Could not add ${file.name}`));
            break;
          } finally {
            setUploading((names) => names.filter((n) => n !== file.name));
          }
        }
        toast.success(files.length === 1 ? `Reading ${files[0].name}.` : `Reading ${files.length} files.`);
      } finally {
        setUploading([]);
        reload();
      }
    },
    [agentId, reload],
  );

  /** For the dialogs: resolves true when saved, so the dialog closes; a refusal is returned as text to show in it. */
  const addUrl = useCallback(
    async (url: string, wholeSite: boolean): Promise<string | null> => {
      try {
        const { message } = await addKnowledgeUrl(agentId, url, wholeSite);
        toast.success(message);
        reload();
        return null;
      } catch (err) {
        return extractApiError(err, "Could not add that website");
      }
    },
    [agentId, reload],
  );

  const addText = useCallback(
    async (title: string, text: string): Promise<string | null> => {
      try {
        const { message } = await addKnowledgeText(agentId, title, text);
        toast.success(message);
        reload();
        return null;
      } catch (err) {
        return extractApiError(err, "Could not add that text");
      }
    },
    [agentId, reload],
  );

  const refresh = useCallback(
    async (sourceId: string) => {
      setBusy(sourceId);
      try {
        toast.success((await refreshKnowledgeSource(agentId, sourceId)).message);
      } catch (err) {
        toast.error(extractApiError(err, "Could not read it again"));
      } finally {
        setBusy(null);
        reload();
      }
    },
    [agentId, reload],
  );

  /** For ConfirmModal: true closes it. */
  const remove = useCallback(
    async (sourceId: string) => {
      try {
        toast.success(await removeKnowledgeSource(agentId, sourceId));
        reload();
        return true;
      } catch (err) {
        toast.error(extractApiError(err, "Could not remove it"));
        return false;
      }
    },
    [agentId, reload],
  );

  return { base, uploading, busy, uploadFiles, addUrl, addText, refresh, remove };
}

export type KnowledgeActions = ReturnType<typeof useKnowledge>;
