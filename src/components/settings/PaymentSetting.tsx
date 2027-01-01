"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Switch } from "@/components/ui/Switch";
import { updateAgent } from "@/lib/agents/actions";
import { extractApiError } from "@/lib/api/errors";
import type { Agent } from "@/types/agent";
import { SettingRow } from "./SettingsSection";

/**
 * Whether the agent may send customers a payment link in a conversation, on
 * the workspace's own Stripe, PayPal, Paystack or Flutterwave. Off by default:
 * only prices the business gave it, and the team hears about every payment.
 */
export function PaymentSetting({ agent }: { agent: Agent }) {
  const [saving, setSaving] = useState(false);

  const toggle = async (on: boolean) => {
    setSaving(true);
    try {
      await updateAgent(agent.id, { canTakePayment: on });
      toast.success(on ? "It can now send payment links to customers." : "It no longer sends payment links.");
    } catch (err) {
      toast.error(extractApiError(err, "Could not change that"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SettingRow
      label="Take payments in conversations"
      htmlFor="payment-switch"
      description={
        <span>
          {agent.canTakePayment
            ? "On. When a customer wants to pay, it sends a link for a price from its Knowledge, and you're told when it's paid."
            : "Off. It can tell customers prices but won't send payment links."}{" "}
          Works on your website chat, texts, WhatsApp, Messenger and Instagram, with a payment account from{" "}
          <Link href="/records/payments" className="text-accent hover:underline">Payments</Link>.
        </span>
      }
    >
      <Switch id="payment-switch" label="Send payment links to customers" checked={agent.canTakePayment} disabled={saving} onChange={(on) => void toggle(on)} />
    </SettingRow>
  );
}
