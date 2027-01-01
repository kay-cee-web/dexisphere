"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { useOAuthPopup } from "@/hooks/useOAuthPopup";
import { extractApiError } from "@/lib/api/errors";
import { fetchMetaPages, removeMetaPage, updateMetaPage } from "@/services/metaPages";
import type { Connector } from "@/types/connector";
import { applyInput } from "@/lib/metaPages/normalize";
import type { MetaPage, MetaPageInput } from "@/types/metaPages";
import { MessageCircleMore } from "lucide-react";

/** The Facebook sign-in, as a connector the OAuth popup understands. */
const META: Connector = {
  key: "meta", name: "Facebook", category: "messaging", auth: "oauth", Icon: MessageCircleMore, logo: "facebook",
  description: "Messenger and Instagram messages in your inbox", connect: "/connectors/meta/redirect",
};

/**
 * Settings › Messenger & Instagram: the Pages, connecting more through
 * Facebook's popup, and per-Page changes that show at once and roll back
 * when the server refuses (a Page answered in another workspace, a token
 * Meta no longer accepts).
 */
export function useMetaPages() {
  const read = useAsync(fetchMetaPages, [], "Could not load your Facebook Pages");
  const [edits, setEdits] = useState<Record<string, MetaPage>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const oauth = useOAuthPopup(({ ok, message }) => {
    if (ok) toast.success(message || "Facebook is connected.");
    else if (message) toast.error(message);
    setEdits({});
    read.reload();
  });

  const pages = (read.data?.pages ?? []).map((p) => edits[p.id] ?? p);
  const keep = (page: MetaPage) => setEdits((e) => ({ ...e, [page.id]: page }));

  const save = useCallback(async (page: MetaPage, input: MetaPageInput, agentName?: string) => {
    keep({ ...applyInput(page, input), ...(agentName !== undefined ? { agentName } : {}) });
    setBusy(page.id);
    try {
      const res = await updateMetaPage(page.id, input);
      keep(res.page);
      // Switching a Page, saving typed text, or a word from the server (e.g. "connect Facebook again") is said out loud.
      const typed = "commentPublicText" in input || "commentKeywords" in input;
      if ("isActive" in input || typed || res.message !== "Saved.") toast.success(res.message);
    } catch (err) {
      keep(page);
      toast.error(extractApiError(err, "Could not save the Page"));
      read.reload();
    } finally {
      setBusy(null);
    }
  }, [read]);

  const remove = useCallback(async (page: MetaPage) => {
    try {
      toast.success(await removeMetaPage(page.id));
      setEdits({});
      read.reload();
    } catch (err) {
      toast.error(extractApiError(err, "Could not remove the Page"));
    }
  }, [read]);

  return {
    status: read.status, error: read.error, ready: read.data?.ready ?? false, pages, busy,
    connecting: oauth.pending === META.key,
    connect: () => void oauth.connect(META),
    save, remove,
  };
}
