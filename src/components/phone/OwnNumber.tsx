"use client";

import { useState, type FormEvent } from "react";
import { BadgeCheck, PhoneForwarded } from "lucide-react";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useCallerId } from "@/hooks/useCallerId";
import type { PhoneLine } from "@/types/phone";

/** Same country calling code? Rough, but enough to warn before an international forward. */
const sameCountry = (a: string, b: string) => a.slice(0, 3) === b.slice(0, 3);

/**
 * The user's own SIM or office number: shown on the agent's calls once Twilio
 * has verified it, and forwarded by their carrier to the agent's number so
 * calls to it reach the agent. GSM forwarding codes work on most mobile networks.
 */
export function OwnNumber({ agentId, line }: { agentId: string; line: PhoneLine }) {
  const caller = useCallerId(agentId, { number: line.callerId, status: line.callerIdStatus });
  const [raw, setRaw] = useState("");
  const agentNumber = line.phoneNumber;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (raw.trim()) void caller.verify(raw.trim());
  };

  const codes = [
    ["Every call", `**21*${agentNumber}#`],
    ["Calls you don't answer", `**61*${agentNumber}#`],
    ["When you're busy", `**67*${agentNumber}#`],
    ["Turn forwarding off", "##21#"],
  ];

  return (
    <SettingsSection title="Use your own number" description="Keep the number your customers already have. Forward it to the agent, and show it on the calls the agent makes.">
      <div className="grid gap-3 p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-ink"><BadgeCheck className="size-4 text-accent" aria-hidden />Show your number on the agent&apos;s calls</p>
        {caller.status === "verified" ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">Calls the agent makes show <span className="font-mono text-ink">{caller.number}</span>.</p>
            <Button variant="ghost" size="sm" onClick={() => void caller.remove()}>Remove</Button>
          </div>
        ) : caller.code ? (
          <div className="grid gap-2 rounded-xl bg-accent-soft p-4">
            <p className="text-sm text-ink">Twilio is calling <span className="font-mono">{caller.number}</span>. Answer it and type this code:</p>
            <p className="font-mono text-3xl font-semibold tracking-[0.3em] text-ink" aria-live="polite">{caller.code}</p>
            <p className="text-xs text-muted">This page updates by itself once it&apos;s done.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
            <Input aria-label="Your phone number" className="w-60 font-mono" inputMode="tel" placeholder="+2348031234567" value={raw} onChange={(e) => setRaw(e.target.value)} disabled={!agentNumber} />
            <Button type="submit" variant="secondary" loading={caller.busy} disabled={!raw.trim() || !agentNumber}>Verify</Button>
            {caller.status === "failed" && <span className="text-sm text-bad">The code wasn&apos;t entered. Try again.</span>}
          </form>
        )}
      </div>

      <div className="grid gap-3 border-t border-line p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-ink"><PhoneForwarded className="size-4 text-accent" aria-hidden />Forward your calls to the agent</p>
        {agentNumber ? (
          <>
            <p className="text-sm text-muted">On the phone with your number, dial one of these and press call:</p>
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {codes.map(([label, code]) => (
                <li key={label} className="flex items-center justify-between gap-3 rounded-lg bg-raised px-3 py-2 ring-1 ring-inset ring-line">
                  <span className="text-sm text-ink">{label}</span>
                  <span className="font-mono text-sm text-ink">{code}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted">If your network uses other codes, look for Call forwarding in your phone&apos;s settings.</p>
            {caller.number && !sameCountry(caller.number, agentNumber) && (
              <Alert>Your number and the agent&apos;s are in different countries, so your network bills each forwarded call as an international call. A number in your own country avoids that.</Alert>
            )}
          </>
        ) : (
          <p className="text-sm text-muted">Pick or buy the agent&apos;s number first.</p>
        )}
      </div>
    </SettingsSection>
  );
}
