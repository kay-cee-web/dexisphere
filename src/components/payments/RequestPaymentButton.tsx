"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { paymentLinkText } from "@/data/paymentLinks";
import { PaymentLinkModal } from "./PaymentLinkModal";

type Props = { chatId?: string; customerName?: string; customerEmail?: string; onText: (text: string) => void };

/** The reply box's "Request payment": makes a link and puts it in the reply, ready to send. */
export function RequestPaymentButton({ chatId, customerName, customerEmail, onText }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-muted hover:bg-raised hover:text-ink">
        <CreditCard className="size-3.5" aria-hidden />
        <span className="hidden sm:inline">Request payment</span>
      </button>
      {open && (
        <PaymentLinkModal
          chatId={chatId}
          customerName={customerName}
          customerEmail={customerEmail}
          onClose={() => setOpen(false)}
          onMade={(link) => { onText(paymentLinkText(link.description, link.label, link.url)); setOpen(false); }}
        />
      )}
    </>
  );
}
