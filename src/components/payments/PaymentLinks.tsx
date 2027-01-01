"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Link2, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Column } from "@/components/ui/DataTable";
import { IconButton } from "@/components/ui/IconButton";
import { Pill } from "@/components/ui/Pill";
import { ConnectorCell, CreatedCell, StackCell, TextCell } from "@/components/records/cells";
import { RecordsSection } from "@/components/records/RecordsSection";
import { RecordsView } from "@/components/records/RecordsView";
import { inboxChatHref } from "@/data/conversations";
import { useAsync } from "@/hooks/useAsync";
import { useClipboard } from "@/hooks/useClipboard";
import { fetchPaymentLinks } from "@/services/paymentLinks";
import type { PaymentLink } from "@/types/paymentLink";
import { PaymentLinkModal } from "./PaymentLinkModal";

function CopyLink({ url }: { url: string }) {
  const { copied, copy } = useClipboard();
  return (
    <IconButton label={copied ? "Copied" : "Copy link"} size="sm" onClick={() => void copy(url)}>
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </IconButton>
  );
}

const columns: Column<PaymentLink>[] = [
  { key: "status", header: "Status", cell: (l) => <Pill tone={l.status === "paid" ? "good" : "neutral"} dot>{l.status === "paid" ? "Paid" : "Waiting"}</Pill> },
  { key: "what", header: "For", cell: (l) => <StackCell primary={l.description} secondary={l.customerName || l.customerEmail || "No customer named"} /> },
  { key: "amount", header: "Amount", numeric: true, cell: (l) => <TextCell value={l.label} /> },
  {
    key: "by", header: "Sent by", wide: true,
    cell: (l) => <TextCell value={l.chatId ? <Link href={inboxChatHref(l.chatId)} className="text-accent hover:underline">{l.byAgent ? "Agent, in a chat" : "Your team, in a chat"}</Link> : l.byAgent ? "Agent" : "Your team"} />,
  },
  { key: "provider", header: "Via", wide: true, cell: (l) => <ConnectorCell connectorKey={l.provider} /> },
  { key: "when", header: "Made", cell: (l) => <CreatedCell value={l.paidAt || l.createdAt || null} /> },
  { key: "copy", header: "Link", hideHeader: true, cell: (l) => (l.status === "open" ? <CopyLink url={l.url} /> : null) },
];

const matches = (l: PaymentLink, q: string) => [l.description, l.customerName, l.customerEmail, l.label, l.provider].some((f) => f.toLowerCase().includes(q));

/** Payment links agents and the team sent, whether each is paid yet, and a way to make one. */
export function PaymentLinks() {
  const links = useAsync(() => fetchPaymentLinks(), [], "Could not load payment links");
  const [making, setMaking] = useState(false);
  const rows = links.data ? links.data.links : null;

  return (
    <RecordsSection title="Payment links" description="Links your agents and your team sent customers. You're told the moment one is paid.">
      <RecordsView
        noun="payment links"
        rows={{ ...links, data: rows }}
        columns={columns}
        rowKey={(l) => l.id}
        matches={matches}
        searchPlaceholder="Search by customer or what it's for"
        toolbar={<Button type="button" size="sm" iconRight={<Plus className="size-3.5" />} onClick={() => setMaking(true)}>New link</Button>}
        empty={{ icon: <Link2 />, title: "No payment links yet", description: "Make one here, use Request payment in the inbox, or switch on Take payments in an agent's settings." }}
      />
      {making && <PaymentLinkModal onClose={() => setMaking(false)} onMade={() => { setMaking(false); links.reload(); }} />}
    </RecordsSection>
  );
}
