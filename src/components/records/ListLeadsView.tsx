"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, UserRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { customerHref } from "@/data/conversations";
import { useAsync } from "@/hooks/useAsync";
import { fetchLeads } from "@/services/leads";
import { fetchTags } from "@/services/tags";
import { TagEditModal } from "@/components/tags/TagEditModal";
import { TagPill } from "@/components/tags/TagPill";
import { ExportCustomers } from "./ExportCustomers";
import { LEAD_COLUMNS, leadMatches } from "./leadColumns";
import { RecordsView } from "./RecordsView";
import { useCustomerEdit } from "./useCustomerEdit";

export function ListLeadsView({ listId }: { listId: string }) {
  const state = useAsync(
    () => Promise.all([fetchTags(), fetchLeads({ listId })]).then(([tags, page]) => ({ list: tags.find((t) => t.listId === listId) ?? null, ...page })),
    [listId],
    "Could not load this tag",
  );
  const list = state.data?.list;
  const [editing, setEditing] = useState(false);
  const customerEdit = useCustomerEdit(state.reload);

  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <Link href="/records/lists" className="inline-flex w-fit items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-3.5" /> All tags
        </Link>
        {state.data ? (
          <div className="grid gap-1">
            {list ? <TagPill tag={list} className="h-8 w-fit px-3 text-base" /> : <h2 className="text-2xl font-semibold">Tag not found</h2>}
            <p className="max-w-[64ch] text-sm text-muted">{list ? `Everyone tagged “${list.name}”. A customer can have many tags.` : "This tag wasn’t found. It may have been deleted."}</p>
          </div>
        ) : (
          <Skeleton className="h-7 w-56" />
        )}
      </div>

      <RecordsView
        noun="customers"
        rows={{ ...state, data: state.data?.leads ?? null }}
        columns={[...LEAD_COLUMNS, customerEdit.column]}
        rowKey={(lead) => lead.id}
        rowHref={(lead) => customerHref(lead.id)}
        matches={leadMatches}
        searchPlaceholder="Search by name, email, phone or website"
        toolbar={
          <>
            {list && (
              <Button variant="secondary" icon={<Pencil className="size-3.5" />} onClick={() => setEditing(true)}>
                Edit
              </Button>
            )}
            <ExportCustomers customers={state.data?.leads ?? null} title={list?.name ?? `Tag ${listId}`} />
          </>
        }
        empty={{
          icon: <UserRound />,
          title: "Nobody has this tag yet",
          description: "Tag customers on their page, or ask an agent to find prospects and tag them.",
        }}
      />
      {state.data?.truncated && (
        <p className="text-xs text-warn">This tag is on a lot of customers; only the first 10,000 are shown.</p>
      )}
      {customerEdit.dialog}
      {editing && list && <TagEditModal tag={list} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); state.reload(); }} />}
    </div>
  );
}
