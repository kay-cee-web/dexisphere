"use client";

import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { isAxiosError } from "axios";
import { extractApiError } from "@/lib/api/errors";
import { toPhoneSettings } from "@/lib/phone/normalize";
import { fetchPhone, savePhone } from "@/services/phone";
import type { PhoneInput, PhoneSettings } from "@/types/phone";

const FIELDS: (keyof PhoneInput)[] = [
  "isActive", "senderId", "phoneNumberId", "answerCalls", "greeting", "voice", "transferTo", "canBook", "maxMinutes", "textBack", "textBackMessage",
  "answerTexts", "answerWhatsapp",
];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * An agent's phone line: edits stay local behind a Save bar and only what
 * changed is sent; the on/off switch saves the moment it moves. A new line
 * starts from the backend's defaults, with the first Twilio number picked.
 */
export function usePhoneSettings(agentId: string) {
  const remote = useAsync(() => fetchPhone(agentId), [agentId], "Could not load the phone settings");
  const [saved, setSaved] = useState<PhoneSettings | null>(null);
  const [draft, setDraft] = useState<Partial<PhoneInput>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const settings = saved ?? remote.data ?? null;
  const base = useMemo<PhoneInput | null>(() => {
    if (!settings) return null;
    const line = settings.line;
    const start = line ? (Object.fromEntries(FIELDS.map((f) => [f, line[f]])) as PhoneInput) : settings.defaults;
    // A new line starts on the first number it can use: a bought one, else the user's own Twilio.
    if (start.senderId || start.phoneNumberId) return start;
    const bought = settings.numbers[0]?.id ?? "";
    return { ...start, phoneNumberId: bought, senderId: bought ? "" : settings.senders[0]?.id ?? "" };
  }, [settings]);
  const form = useMemo(() => (base ? { ...base, ...draft } : null), [base, draft]);
  const changes = useMemo(
    () => (base ? (Object.fromEntries(Object.entries(draft).filter(([k, v]) => !same(v, base[k as keyof PhoneInput]))) as Partial<PhoneInput>) : {}),
    [base, draft],
  );
  const exists = Boolean(settings?.line);
  const dirty = Object.keys(changes).length > 0;

  const set = useCallback(<K extends keyof PhoneInput>(key: K, value: PhoneInput[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setError("");
  }, []);

  const save = useCallback(
    async (patch: Partial<PhoneInput> = changes) => {
      if (!form) return false;
      setSaving(true);
      setError("");
      try {
        // A first save sends the whole form, so the line starts with what's on screen.
        const out = await savePhone(agentId, exists ? patch : { ...form, ...patch });
        setSaved(out.settings);
        setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => !(k in patch))));
        toast.success(out.message);
        return true;
      } catch (err) {
        const message = extractApiError(err, "Could not save the phone settings");
        // A refusal after saving (WhatsApp not set up on the number) still answers the saved line: show that.
        const body: unknown = isAxiosError(err) ? err.response?.data : null;
        if (body && typeof body === "object" && "line" in body && (body as { line: unknown }).line) {
          setSaved(toPhoneSettings(body));
          setDraft({});
        }
        setError(message);
        toast.error(message);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [agentId, changes, exists, form],
  );

  const toggle = (on: boolean) => void save({ ...changes, isActive: on });

  /** Settings the server just sent (after buying a number or giving one back). */
  const replace = useCallback((next: PhoneSettings) => {
    setSaved(next);
    setDraft({});
  }, []);

  return { remote, settings, form, exists, dirty, saving, error, set, save, toggle, replace, reload: () => { setSaved(null); setDraft({}); remote.reload(); }, discard: () => setDraft({}) };
}

export type PhoneSettingsState = ReturnType<typeof usePhoneSettings>;
