"use client";

import Link from "next/link";
import { Inbox, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { INBOX_TABS } from "@/data/conversations";
import type { InboxState } from "@/hooks/useInbox";
import { cn } from "@/lib/cn";
import { InboxRow } from "./InboxRow";

type Props = { inbox: InboxState; selected: string | null; onOpen: (id: string) => void; className?: string };

/** The left pane: search, the channel tabs with their counts, and the conversations newest first. */
export function InboxList({ inbox, selected, onOpen, className }: Props) {
  const { items, counts } = inbox;

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="grid gap-3 border-b border-line p-4">
        <Input
          leading={<Search />}
          placeholder="Search name, email or number"
          value={inbox.query}
          onChange={(e) => inbox.setQuery(e.target.value)}
          aria-label="Search the inbox"
        />
        <div role="tablist" aria-label="Show" className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto px-1">
          {INBOX_TABS.map((t) => {
            const n = t.count ? counts[t.count] : 0;
            const active = inbox.tab === t.value;
            return (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => inbox.setTab(t.value)}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs transition-colors",
                  active ? "bg-ink font-medium text-ground" : "bg-raised/70 text-muted hover:text-ink",
                )}
              >
                {t.label}
                {n > 0 && (
                  <span className={cn("rounded-full px-1.5 font-mono text-[10px]", t.value === "waiting" ? "bg-warn text-on-brand" : active ? "bg-ground/20" : "bg-surface")}>
                    {n}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {inbox.error && !items && <p className="p-4 text-sm text-bad">{inbox.error}</p>}
        {!items && !inbox.error && (
          <div className="grid gap-3 p-4">
            {Array.from({ length: 7 }, (_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        )}
        {items && items.length === 0 && (
          <div className="grid justify-items-center gap-2 px-6 py-16 text-center">
            <span className="grid size-10 place-items-center rounded-xl bg-raised text-muted ring-1 ring-inset ring-line"><Inbox className="size-5" aria-hidden /></span>
            <p className="text-sm font-medium text-ink">{inbox.searching ? "Nothing matches that search" : inbox.tab === "waiting" ? "Nobody is waiting for you" : "Nothing here yet"}</p>
            <p className="max-w-[34ch] text-xs text-muted">
              {inbox.searching
                ? "Try a name, an email or the last digits of a number."
                : "Website chats, texts, WhatsApp, Messenger and Instagram messages and calls your agents handle show up here as they happen."}
            </p>
            {!inbox.searching && (inbox.tab === "messenger" || inbox.tab === "instagram") && (
              <Link href="/settings?section=social" className="mt-1 text-xs font-medium text-accent hover:underline">Connect your Facebook Page</Link>
            )}
          </div>
        )}
        {items && items.length > 0 && (
          <ul>
            {items.map((item) => (
              <InboxRow key={item.id} item={item} selected={item.id === selected} onOpen={() => onOpen(item.id)} />
            ))}
          </ul>
        )}
        {inbox.hasMore && items && items.length > 0 && (
          <div className="p-4">
            <Button variant="ghost" size="sm" block loading={inbox.loadingMore} onClick={() => void inbox.loadMore()}>
              Load older
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
