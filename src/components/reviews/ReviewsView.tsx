"use client";

import { useState } from "react";
import Link from "next/link";
import { Send, Settings2, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Column } from "@/components/ui/DataTable";
import { Pill } from "@/components/ui/Pill";
import { StatGrid, type Stat } from "@/components/ui/StatGrid";
import { CreatedCell, StackCell, TextCell } from "@/components/records/cells";
import { RecordsView } from "@/components/records/RecordsView";
import { customerHref } from "@/data/conversations";
import { useAsync } from "@/hooks/useAsync";
import { cn } from "@/lib/cn";
import { fetchReviews } from "@/services/reviews";
import type { ReviewRequest, ReviewsState } from "@/types/review";
import { AskReviewModal } from "./AskReviewModal";
import { ReviewSettingsModal } from "./ReviewSettingsModal";

const SOURCE = { appointment: "After a visit", payment: "After a payment", manual: "Sent by you" };

function Stars({ n }: { n: number }) {
  return (
    <span aria-label={`${n} out of 5`} className="inline-flex">
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} aria-hidden className={cn("size-3.5", i <= n ? "fill-warn text-warn" : "text-line")} />)}
    </span>
  );
}

const columns: Column<ReviewRequest>[] = [
  {
    key: "who", header: "Customer",
    cell: (r) => <StackCell primary={r.leadId ? <Link href={customerHref(r.leadId)} className="hover:underline">{r.name || r.email || r.phone}</Link> : r.name || r.email || r.phone} secondary={[r.phone, r.email].filter(Boolean).join(" · ")} />,
  },
  { key: "source", header: "Why", wide: true, cell: (r) => <TextCell value={SOURCE[r.source]} muted /> },
  {
    key: "rating", header: "Rating",
    cell: (r) => (r.rating ? <span className="grid gap-1"><Stars n={r.rating} />{r.feedback && <span className="line-clamp-2 max-w-[36ch] text-xs text-muted">“{r.feedback}”</span>}</span> : <TextCell value={r.sent ? "Not rated yet" : ""} muted />),
  },
  {
    key: "status", header: "Status",
    cell: (r) => (!r.sent ? <span className="grid justify-items-start gap-1"><Pill tone="neutral">Not sent</Pill>{r.problem && <span className="text-xs text-muted">{r.problem}</span>}</span> : r.clicked ? <Pill tone="good" dot>Went to review page</Pill> : r.rating && r.rating <= 3 ? <Pill tone="warn" dot>Follow up</Pill> : <Pill tone="neutral" dot>Sent</Pill>),
  },
  { key: "when", header: "When", cell: (r) => <CreatedCell value={r.ratedAt || r.sentAt || r.createdAt || null} /> },
];

const statsOf = (s: ReviewsState["summary"]): Stat[] => [
  { label: "Asked", value: s.sent.toLocaleString(), note: `in the last ${s.days} days` },
  { label: "Rated", value: s.rated.toLocaleString(), note: s.sent ? `${Math.round((s.rated / s.sent) * 100)}% of those asked` : "nobody asked yet" },
  { label: "Average rating", value: s.average === null ? "" : `${s.average.toFixed(1)} ★`, note: `${s.low} rated 3 or lower` },
  { label: "Went to your review page", value: s.clicked.toLocaleString(), note: "clicked through to leave a public review" },
];

const matches = (r: ReviewRequest, q: string) => [r.name, r.email, r.phone, r.feedback].some((f) => f.toLowerCase().includes(q));

/** Records › Reviews: who was asked, how they rated, and the settings. */
export function ReviewsView() {
  const state = useAsync(() => fetchReviews(30), [], "Could not load review requests");
  const [dialog, setDialog] = useState<"settings" | "ask" | null>(null);
  const d = state.data;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <h2 className="font-sans text-lg font-medium tracking-normal text-ink">Reviews</h2>
          <p className="max-w-[72ch] text-sm text-muted">After a visit or a payment, customers get a short message asking how it went. Everyone who rates can leave a public review; low scores come to you first, so you can make it right.</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" size="sm" iconRight={<Settings2 className="size-3.5" />} onClick={() => setDialog("settings")} disabled={!d}>Settings</Button>
          <Button type="button" size="sm" iconRight={<Send className="size-3.5" />} onClick={() => setDialog("ask")} disabled={!d}>Ask a customer</Button>
        </div>
      </div>

      {d && !d.settings.enabled && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-line bg-surface px-4 py-3 text-sm">
          <span className="text-muted">Review requests are off. Add your Google review link and switch them on.</span>
          <Button type="button" size="sm" onClick={() => setDialog("settings")}>Set up</Button>
        </div>
      )}

      <StatGrid stats={d ? statsOf(d.summary) : state.status === "error" ? [] : null} />

      <RecordsView
        noun="review requests"
        rows={{ ...state, data: d ? d.requests : null }}
        columns={columns}
        rowKey={(r) => r.id}
        matches={matches}
        searchPlaceholder="Search by customer or what they wrote"
        empty={{ icon: <Star />, title: "No review requests yet", description: "They go out on their own once switched on, or send one with Ask a customer." }}
      />

      {dialog === "settings" && d && (
        <ReviewSettingsModal settings={d.settings} delays={d.delays} defaultMessage={d.defaultMessage} onClose={() => setDialog(null)} onSaved={() => { setDialog(null); state.reload(); }} />
      )}
      {dialog === "ask" && <AskReviewModal onClose={() => setDialog(null)} onSent={() => { setDialog(null); state.reload(); }} />}
    </div>
  );
}
