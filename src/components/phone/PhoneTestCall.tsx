"use client";

import { useState, type FormEvent } from "react";
import { PhoneOutgoing } from "lucide-react";
import { toast } from "sonner";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { extractApiError } from "@/lib/api/errors";
import { testCall } from "@/services/phone";

/** "Call me": hear the agent on a real call before customers do. */
export function PhoneTestCall({ agentId, agentName, disabled }: { agentId: string; agentName: string; disabled: boolean }) {
  const [to, setTo] = useState("");
  const [calling, setCalling] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setCalling(true);
    try {
      toast.success(await testCall(agentId, to.trim()));
    } catch (err) {
      toast.error(extractApiError(err, "Could not place the call"));
    } finally {
      setCalling(false);
    }
  }

  return (
    <SettingsSection title="Hear it" description={`${agentName} rings you and talks as it would to a customer. It's a real call: it shows in Records › Calls and uses tokens.`}>
      <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2 p-4">
        <Input aria-label="Your phone number" className="w-56 font-mono" inputMode="tel" placeholder="+15125550142" value={to} onChange={(e) => setTo(e.target.value)} disabled={disabled} />
        <Button type="submit" variant="secondary" loading={calling} disabled={disabled || !to.trim()} icon={<PhoneOutgoing className="size-4" />}>
          Call me
        </Button>
        {disabled && <span className="text-sm text-muted">Switch the phone on and save first.</span>}
      </form>
    </SettingsSection>
  );
}
