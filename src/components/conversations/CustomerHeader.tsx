"use client";

import Link from "next/link";
import { Globe, ListChecks, Mail, MapPin, Pencil, Phone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { formatDate, initialsOf, timeAgo } from "@/lib/format";
import { statusLabel } from "@/lib/records/status";
import type { CustomerProfile } from "@/types/conversations";

type Props = { customer: CustomerProfile; lastContact: string; onEdit: () => void };

/** Who the customer is, how to reach them, and where they came from. */
export function CustomerHeader({ customer: c, lastContact, onEdit }: Props) {
  const name = c.name || c.email || c.phone || "Customer";
  const where = [c.city, c.country].filter(Boolean).join(", ");
  const site = c.website.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <section className="flex flex-wrap items-start gap-5 rounded-[14px] border border-line bg-surface p-5">
      <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-accent-soft text-xl font-semibold text-accent">{initialsOf(name)}</span>
      <div className="grid min-w-0 flex-1 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-semibold text-ink">{name}</h1>
          {c.status && <Pill tone="accent">{statusLabel(c.status)}</Pill>}
          {c.score && <Pill tone="neutral">Score {c.score}</Pill>}
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
          {c.email && <li className="inline-flex items-center gap-1.5"><Mail className="size-4" aria-hidden /><a href={`mailto:${c.email}`} className="hover:text-ink hover:underline">{c.email}</a></li>}
          {c.phone && <li className="inline-flex items-center gap-1.5"><Phone className="size-4" aria-hidden /><a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className="font-mono hover:text-ink hover:underline">{c.phone}</a></li>}
          {where && <li className="inline-flex items-center gap-1.5"><MapPin className="size-4" aria-hidden />{where}</li>}
          {site && <li className="inline-flex items-center gap-1.5"><Globe className="size-4" aria-hidden /><a href={c.website.startsWith("http") ? c.website : `https://${c.website}`} target="_blank" rel="noreferrer" className="hover:text-ink hover:underline">{site}</a></li>}
          {c.listId && (
            <li className="inline-flex items-center gap-1.5">
              <ListChecks className="size-4" aria-hidden />
              <Link href={`/records/lists/${encodeURIComponent(c.listId)}`} className="hover:text-ink hover:underline">{c.listName || `List ${c.listId}`}</Link>
            </li>
          )}
        </ul>
        <p className="text-xs text-muted">
          {c.source && <>From {c.source} · </>}
          {c.createdAt && <>Customer since {formatDate(c.createdAt)}</>}
          {lastContact && <> · Last in touch {timeAgo(lastContact)}</>}
        </p>
      </div>
      <Button variant="secondary" size="sm" iconRight={<Pencil className="size-3.5" />} onClick={onEdit}>Edit</Button>
    </section>
  );
}
