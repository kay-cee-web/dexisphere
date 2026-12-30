"use client";

import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { fetchWebsiteChat, rotateWebsiteChatKey, saveWebsiteChat } from "@/services/websiteChat";
import type { WebsiteChat, WebsiteChatInput } from "@/types/websiteChat";

const FIELDS: (keyof WebsiteChatInput)[] = ["isActive", "title", "greeting", "color", "position", "askEmail", "launcherText", "allowedDomains", "dailyLimit", "canBook"];

const pick = (c: WebsiteChat): WebsiteChatInput => Object.fromEntries(FIELDS.map((f) => [f, c[f]])) as WebsiteChatInput;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * The agent's website chat settings: edits stay local behind a Save bar and
 * only what changed is sent; the on/off switch saves the moment it moves.
 */
export function useWebsiteChatSettings(agentId: string) {
  const remote = useAsync(() => fetchWebsiteChat(agentId), [agentId], "Could not load the website chat");
  const [saved, setSaved] = useState<WebsiteChat | null>(null);
  const [draft, setDraft] = useState<Partial<WebsiteChatInput>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const current = saved ?? remote.data?.chat ?? null;
  const exists = Boolean(saved) || Boolean(remote.data?.saved);
  const form = useMemo(() => (current ? { ...pick(current), ...draft } : null), [current, draft]);
  const changes = useMemo(() => {
    if (!current) return {};
    const base = pick(current);
    return Object.fromEntries(Object.entries(draft).filter(([k, v]) => !same(v, base[k as keyof WebsiteChatInput]))) as Partial<WebsiteChatInput>;
  }, [current, draft]);
  // A never-saved chat needs one save to get its code, even with nothing edited.
  const dirty = Object.keys(changes).length > 0 || !exists;

  const set = useCallback(<K extends keyof WebsiteChatInput>(key: K, value: WebsiteChatInput[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setError("");
  }, []);

  const save = useCallback(
    async (patch: Partial<WebsiteChatInput> = changes) => {
      setSaving(true);
      setError("");
      try {
        const out = await saveWebsiteChat(agentId, exists ? patch : { ...(form ?? {}), ...patch });
        setSaved(out.chat);
        setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => !(k in patch))));
        toast.success(out.message);
        return true;
      } catch (err) {
        const message = extractApiError(err, "Could not save the website chat");
        setError(message);
        toast.error(message);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [agentId, changes, exists, form],
  );

  /** The switch: saves on its own, with whatever else is pending left as it is. */
  const toggle = (on: boolean) => void save({ isActive: on });

  const rotate = useCallback(async () => {
    try {
      const out = await rotateWebsiteChatKey(agentId);
      setSaved(out.chat);
      toast.success(out.message);
      return true;
    } catch (err) {
      toast.error(extractApiError(err, "Could not make a new code"));
      return false;
    }
  }, [agentId]);

  return { remote, current, form, exists, dirty, saving, error, set, save, toggle, rotate, discard: () => setDraft({}) };
}

export type WebsiteChatSettingsState = ReturnType<typeof useWebsiteChatSettings>;
