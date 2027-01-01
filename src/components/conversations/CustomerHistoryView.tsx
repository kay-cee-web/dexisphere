"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserRound } from "lucide-react";
import { CustomerEditModal } from "@/components/records/CustomerEditModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatGrid, type Stat } from "@/components/ui/StatGrid";
import { HISTORY_FILTERS, inboxRowHref } from "@/data/conversations";
import { useAsync } from "@/hooks/useAsync";
import { paidWords } from "@/lib/conversations/normalize";
import { fetchCustomerHistory } from "@/services/conversations";
import type { CustomerHistory, HistoryEventType } from "@/types/conversations";
import type { Lead } from "@/types/records";
import { CustomerHeader } from "./CustomerHeader";
import { CustomerTimeline } from "./CustomerTimeline";
import { CustomerTags } from "@/components/tags/CustomerTags";
import { ReachActions } from "./reach/ReachActions";

/** The editor works on the customers table's shape. */
const asLead = ({ customer: c }: CustomerHistory): Lead => ({
  id: c.id, name: c.name, email: c.email, phone: c.phone, website: c.website, city: c.city, country: c.country,
  location: [c.city, c.country].filter(Boolean).join(", "), status: c.status, score: c.score ? Number(c.score) : null,
  listId: c.listId, tags: [], createdAt: c.createdAt || null,
});

const statsOf = ({ summary: s }: CustomerHistory): Stat[] => [
  { label: "Conversations", value: s.conversations.toLocaleString(), note: "website, texts, WhatsApp" },
  { label: "Calls", value: s.calls.toLocaleString() },
  { label: "Appointments", value: s.appointments.toLocaleString() },
  { label: "Paid", value: s.paid.length ? paidWords(s.paid) : "—", note: s.payments ? `${s.payments} payment event${s.payments === 1 ? "" : "s"}` : "no payments yet" },
];

/**
 * Records › Customers › one customer: who they are, every conversation, call,
 * booking, email, form entry and payment newest first, and a box to text or
 * WhatsApp them from an agent's number.
 */
export function CustomerHistoryView({ leadId }: { leadId: string }) {
  const router = useRouter();
  const history = useAsync(() => fetchCustomerHistory(leadId), [leadId], "Could not load this customer");
  const [filter, setFilter] = useState<"" | HistoryEventType>("");
  const [editing, setEditing] = useState(false);
  const h = history.data;
  const events = useMemo(() => (h ? h.events.filter((e) => !filter || e.type === filter) : []), [h, filter]);

  const back = (
    <Link href="/records/customers" className="inline-flex w-fit items-center gap-1.5 text-sm text-muted hover:text-ink">
      <ArrowLeft className="size-4" aria-hidden />
      All customers
    </Link>
  );

  if (!h) {
    return (
      <div className="grid gap-6">
        {back}
        {history.status === "error" ? (
          <EmptyState tone="bad" icon={<UserRound />} title="Couldn't open this customer" description={history.error} />
        ) : (
          <>
            <Skeleton className="h-32 rounded-[14px]" />
            <Skeleton className="h-24 rounded-[14px]" />
            <Skeleton className="h-96 rounded-[14px]" />
          </>
        )}
      </div>
    );
  }

  const name = h.customer.name || h.customer.email || "this customer";

  return (
    <div className="grid gap-6">
      {back}
      <CustomerHeader customer={h.customer} lastContact={h.summary.lastContact} onEdit={() => setEditing(true)} />
      <StatGrid stats={statsOf(h)} />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <section className="grid min-w-0 gap-4" aria-label="History">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-sans text-lg font-medium text-ink">History</h2>
            <FilterChips label="Show" value={filter} items={HISTORY_FILTERS} onChange={setFilter} variant="outline" />
          </div>
          {h.events.length ? (
            <CustomerTimeline events={events} />
          ) : (
            <EmptyState
              icon={<UserRound />}
              title={`Nothing with ${name} yet`}
              description="Conversations, calls, bookings, emails and payments show up here as they happen."
            />
          )}
        </section>
        <aside className="grid gap-4 lg:sticky lg:top-6">
          <section className="grid gap-2.5 rounded-[14px] border border-line bg-surface p-4">
            <h2 className="text-sm font-semibold text-ink">Tags</h2>
            <CustomerTags key={h.customer.id} leadId={h.customer.id} initial={h.tags} />
            <p className="text-[11px] text-muted">Send a broadcast to everyone with a tag from Records › Campaigns › Broadcasts.</p>
          </section>
          <section className="grid gap-3 rounded-[14px] border border-line bg-surface p-4">
            <h2 className="text-sm font-semibold text-ink">Get in touch with {h.customer.name.split(" ")[0] || "them"}</h2>
            <ReachActions
              layout="grid"
              contact={{ name: h.customer.name, phone: h.customer.phone, email: h.customer.email, leadId: h.customer.id }}
              onOpened={(rowId) => router.push(inboxRowHref(rowId))}
            />
            <p className="text-[11px] text-muted">An agent makes the call; texts and WhatsApp open their thread in the inbox; emails go out from your mailbox.</p>
          </section>
          <p className="px-1 text-xs text-muted">
            Your agents see the latest of this when {h.customer.name.split(" ")[0] || "they"} calls, texts or messages on WhatsApp, so nobody has to repeat themselves.
          </p>
        </aside>
      </div>
      {editing && <CustomerEditModal lead={asLead(h)} onClose={() => setEditing(false)} onSaved={history.reload} />}
    </div>
  );
}
