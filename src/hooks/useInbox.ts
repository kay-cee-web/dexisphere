"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { INBOX_POLL_MS } from "@/data/conversations";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { fetchInbox } from "@/services/conversations";
import type { InboxCounts, InboxItem, InboxTab } from "@/types/conversations";

const EMPTY: InboxCounts = { waiting: 0, mine: 0, unassigned: 0, web: 0, sms: 0, whatsapp: 0, messenger: 0, instagram: 0, telegram: 0, comments: 0, call: 0, email: 0, missed: 0 };

/** Older pages, kept for the tab and search they were read for. */
type Older = { key: string; items: InboxItem[]; next: string | null | undefined };

/**
 * The inbox list: a tab and a search (read from the server, so search covers
 * everything, not just what's loaded), "Load older" by time, and the first
 * page read again every few seconds while the tab is visible. A re-read keeps
 * older pages already loaded, so polling never throws away what you scrolled to.
 */
export function useInbox() {
  const [tab, setTab] = useState<InboxTab>("");
  const [query, setQuery] = useState("");
  const [q, setQ] = useState("");
  const [older, setOlder] = useState<Older>({ key: "", items: [], next: undefined });
  const [moreError, setMoreError] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const key = `${tab}|${q}`;

  // Typing waits a moment before it asks the server.
  useEffect(() => {
    const timer = window.setTimeout(() => setQ(query), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const first = useAsync(() => fetchInbox({ tab, q }), [tab, q], "Could not load the inbox");
  const { reload } = first;

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") reload();
    }, INBOX_POLL_MS);
    return () => window.clearInterval(timer);
  }, [reload]);

  const mine = useMemo<Older>(() => (older.key === key ? older : { key, items: [], next: undefined }), [older, key]);
  const page = first.data;

  const items = useMemo(() => {
    if (!page) return null;
    const seen = new Set(page.items.map((i) => i.id));
    const oldest = page.items.at(-1)?.at ?? "";
    return [...page.items, ...mine.items.filter((i) => !seen.has(i.id) && (!oldest || i.at <= oldest))];
  }, [page, mine.items]);

  // Until "Load older" has run, the first page says whether there is more.
  const next = mine.next === undefined ? page?.nextBefore ?? null : mine.next;

  const loadMore = useCallback(async () => {
    const before = items?.at(-1)?.at;
    if (!next || !before) return;
    setLoadingMore(true);
    try {
      const more = await fetchInbox({ tab, q, before });
      setOlder((o) => {
        const base = o.key === key ? o.items : [];
        const seen = new Set(base.map((i) => i.id));
        return { key, items: [...base, ...more.items.filter((i) => !seen.has(i.id))], next: more.nextBefore };
      });
      setMoreError("");
    } catch (err) {
      setMoreError(extractApiError(err, "Could not load older conversations"));
    } finally {
      setLoadingMore(false);
    }
  }, [items, next, tab, q, key]);

  return {
    tab,
    setTab,
    query,
    setQuery,
    searching: q.trim() !== "",
    items,
    counts: page?.counts ?? EMPTY,
    error: first.error || moreError,
    hasMore: Boolean(next),
    loadingMore,
    loadMore,
    reload,
  };
}

export type InboxState = ReturnType<typeof useInbox>;
