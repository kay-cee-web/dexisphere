"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { PROVIDER_NAMES } from "@/data/paymentLinks";
import { createPaymentLink, fetchPaymentLinks } from "@/services/paymentLinks";
import type { PaymentLink } from "@/types/paymentLink";

type Props = { chatId?: string; customerName?: string; customerEmail?: string; onMade: (link: PaymentLink) => void; onClose: () => void };

/** Request a payment: the amount and what it's for, made on one of the workspace's payment accounts. */
export function PaymentLinkModal({ chatId, customerName = "", customerEmail = "", onMade, onClose }: Props) {
  const state = useAsync(() => fetchPaymentLinks(chatId), [chatId], "Could not load your payment accounts");
  const accounts = state.data?.accounts ?? [];
  const [accountId, setAccountId] = useState("");
  const account = accounts.find((a) => a.id === accountId) ?? accounts[0];
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState(customerEmail);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const needsEmail = Boolean(account && state.data?.needsEmail.includes(account.provider));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const link = await createPaymentLink({ amount, currency: currency || account?.currency || "", description, customerName, customerEmail: email, chatId, connectionId: account?.id });
      toast.success(`Payment link for ${link.label} ready.`);
      onMade(link);
    } catch (err) {
      const msg = extractApiError(err, "Could not make the link");
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const who = customerName ? `A link ${customerName} pays on.` : "A link the customer pays on.";

  return (
    <Modal open onClose={onClose} title="Request a payment" description={`${who} You're told the moment it's paid.`}>
      {state.data && accounts.length === 0 ? (
        <div className="grid gap-3">
          <Alert tone="warn">No payment account can make links yet. Connect Stripe, PayPal, Paystack or Flutterwave.</Alert>
          <Link href="/records/payments" className="text-sm text-accent hover:underline">Connect a payment account</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="grid gap-4">
          {error && <Alert tone="bad">{error}</Alert>}
          {accounts.length > 1 && (
            <label className="grid gap-1.5 text-sm font-medium text-ink">
              Paid into
              <Select value={account?.id ?? ""} onChange={(e) => setAccountId(e.target.value)}>
                {accounts.map((a) => <option key={a.id} value={a.id}>{PROVIDER_NAMES[a.provider] ?? a.provider}{a.currency ? ` · ${a.currency}` : ""}</option>)}
              </Select>
            </label>
          )}
          <div className="grid grid-cols-[1fr_110px] gap-3">
            <TextField id="pl-amount" label="Amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))} placeholder="120.00" required />
            <TextField id="pl-currency" label="Currency" value={currency || account?.currency || ""} onChange={(e) => setCurrency(e.target.value.toUpperCase().slice(0, 3))} placeholder="USD" maxLength={3} />
          </div>
          <TextField id="pl-desc" label="What it's for" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={190} placeholder="Deep tissue massage — Fri 9 Jan, 3pm" required hint="Shown on the checkout page." />
          {(needsEmail || email) && (
            <TextField
              id="pl-email"
              label="Customer's email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required={needsEmail}
              hint={needsEmail && account ? `${PROVIDER_NAMES[account.provider]} needs it to make the link.` : undefined}
            />
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={saving} disabled={!state.data || !amount || !description.trim()}>Make link</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
