"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { SettingRow } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Select } from "@/components/ui/Select";
import type { PhoneSettingsState } from "@/hooks/usePhoneSettings";
import { extractApiError } from "@/lib/api/errors";
import { formatDate } from "@/lib/format";
import { releaseNumber } from "@/services/phone";
import { BuyNumberModal } from "./BuyNumberModal";

/**
 * Which number the agent answers: one bought through Dexisphere (`n:`) or one
 * of the user's own Twilio numbers (`s:`), and Buy a number beside it. A bought
 * number shows its rent and renewal, and can be given back.
 */
export function NumberPicker({ state, agentId }: { state: PhoneSettingsState; agentId: string }) {
  const [buying, setBuying] = useState(false);
  const [giveBack, setGiveBack] = useState(false);
  const f = state.form;
  const s = state.settings;
  if (!f || !s) return null;

  const value = f.phoneNumberId ? `n:${f.phoneNumberId}` : f.senderId ? `s:${f.senderId}` : "";
  const bought = s.numbers.find((n) => n.id === f.phoneNumberId);
  const none = !s.numbers.length && !s.senders.length;

  const pick = (v: string) => {
    const [kind, id] = [v.slice(0, 1), v.slice(2)];
    state.set("phoneNumberId", kind === "n" ? id : "");
    state.set("senderId", kind === "s" ? id : "");
  };

  async function release() {
    if (!bought) return false;
    try {
      toast.success(await releaseNumber(bought.id));
      state.reload();
      return true;
    } catch (err) {
      toast.error(extractApiError(err, "Could not give the number back"));
      return false;
    }
  }

  const rent = bought
    ? bought.status === "grace"
      ? `On hold: top up before ${formatDate(bought.graceUntil)} or it's released.`
      : `${bought.monthlyTokens.toLocaleString()} tokens a month · renews ${formatDate(bought.renewsAt)}`
    : "The agent answers this number and calls from it.";

  return (
    <>
      <SettingRow label="Phone number" htmlFor="ph-number" description={none ? `Buy one here — from ${s.monthlyFrom.toLocaleString()} tokens (US$${(s.monthlyFrom / 4000).toFixed(2)}) a month.` : rent}>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {!none && (
            <Select id="ph-number" className="w-56 font-mono" value={value} onChange={(e) => pick(e.target.value)}>
              {s.numbers.length > 0 && (
                <optgroup label="Bought in Dexisphere">
                  {s.numbers.map((n) => <option key={n.id} value={`n:${n.id}`}>{n.number}</option>)}
                </optgroup>
              )}
              {s.senders.length > 0 && (
                <optgroup label="Your Twilio">
                  {s.senders.map((n) => <option key={n.id} value={`s:${n.id}`}>{n.number}</option>)}
                </optgroup>
              )}
            </Select>
          )}
          <Button variant={none ? "primary" : "secondary"} icon={<ShoppingCart className="size-4" />} onClick={() => setBuying(true)}>
            Buy a number
          </Button>
          {bought && <Button variant="ghost" size="sm" onClick={() => setGiveBack(true)}>Give back</Button>}
        </div>
      </SettingRow>
      {buying && <BuyNumberModal agentId={agentId} tokensPerMinute={s.tokensPerMinuteNumber} onBought={state.replace} onClose={() => setBuying(false)} />}
      {giveBack && bought && (
        <ConfirmModal
          title={`Give back ${bought.number}?`}
          description="Nothing more is charged for it, the agent stops answering it, and the number goes back to the carrier — it can't be got back."
          confirmLabel="Give it back"
          onConfirm={release}
          onClose={() => setGiveBack(false)}
        />
      )}
    </>
  );
}
