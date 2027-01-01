"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MessageSquareText, Timer } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useTeam } from "@/hooks/useTeam";
import { extractApiError } from "@/lib/api/errors";
import { saveInboxSettings } from "@/services/team";
import { SavedRepliesModal } from "./SavedRepliesModal";

type Props = { onClose: () => void };

const hoursWord = (h: number) => (h % 24 === 0 ? `${h / 24} ${h === 24 ? "day" : "days"}` : `${h} hours`);

/** The team inbox's own settings: closing quiet conversations, and the saved replies. */
export function InboxSettingsModal({ onClose }: Props) {
  const { team, patch } = useTeam();
  const [saving, setSaving] = useState(false);
  const [replies, setReplies] = useState(false);
  const settings = team?.settings;

  const save = async (value: string) => {
    const hours = value ? Number(value) : null;
    setSaving(true);
    try {
      const res = await saveInboxSettings(hours);
      patch((s) => ({ ...s, settings: res.settings }));
      toast.success(res.message || "Saved.");
    } catch (err) {
      toast.error(extractApiError(err, "Could not save that"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal open={!replies} onClose={onClose} title="Inbox settings" description="How your team's inbox looks after itself.">
        <div className="grid divide-y divide-line rounded-xl border border-line">
          <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="flex gap-3">
              <Timer className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
              <div className="grid gap-0.5">
                <p className="text-sm font-medium text-ink">Close quiet conversations</p>
                <p className="text-xs text-muted">Once the last word was yours or the agent&apos;s and the customer hasn&apos;t written back. Never one where they spoke last, and it opens again when they write.</p>
              </div>
            </div>
            <Select
              aria-label="Close quiet conversations after"
              value={settings?.autoCloseHours ? String(settings.autoCloseHours) : ""}
              onChange={(e) => void save(e.target.value)}
              disabled={!settings || saving}
              className="sm:w-44"
            >
              <option value="">Never</option>
              {(settings?.choices ?? []).map((h) => <option key={h} value={h}>After {hoursWord(h)}</option>)}
            </Select>
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="flex gap-3">
              <MessageSquareText className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
              <div className="grid gap-0.5">
                <p className="text-sm font-medium text-ink">Saved replies</p>
                <p className="text-xs text-muted">{team ? `${team.savedReplies.length} saved, shared by the whole team.` : "Loading…"} Type / in any reply box to use one.</p>
              </div>
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={() => setReplies(true)}>Manage</Button>
          </div>
        </div>
      </Modal>
      {replies && <SavedRepliesModal onClose={() => setReplies(false)} />}
    </>
  );
}
