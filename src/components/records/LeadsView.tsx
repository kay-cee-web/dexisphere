"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { TagPill } from "@/components/tags/TagPill";
import type { Column } from "@/components/ui/DataTable";
import { Select } from "@/components/ui/Select";
import { customerHref } from "@/data/conversations";
import { TAG_COLORS } from "@/data/tags";
import { useAsync } from "@/hooks/useAsync";
import { statusLabel } from "@/lib/records/status";
import { fetchLeads } from "@/services/leads";
import { fetchTags } from "@/services/tags";
import type { Lead } from "@/types/records";
import type { TagColor } from "@/types/tags";
import { TextCell } from "./cells";
import { LEAD_COLUMNS, leadMatches } from "./leadColumns";
import { RecordsView } from "./RecordsView";
import { useCustomerEdit } from "./useCustomerEdit";

const colorOf = (c: string): TagColor => (TAG_COLORS.find((x) => x === c) ?? "slate");

/** Every customer in the workspace, with their tags, and tag and status filters. */
export function LeadsView() {
  const state = useAsync(() => Promise.all([fetchLeads(), fetchTags()]).then(([page, tags]) => ({ ...page, tags })), [], "Could not load customers");
  const [status, setStatus] = useState("");
  const [tag, setTag] = useState("");
  const customerEdit = useCustomerEdit(state.reload);

  // Casing varies (ACTIVE, not_contacted), so filter on the label.
  const statuses = useMemo(
    () => [...new Set((state.data?.leads ?? []).map((lead) => statusLabel(lead.status)).filter(Boolean))].sort(),
    [state.data?.leads],
  );
  const leads = state.data
    ? state.data.leads.filter((lead) => (!status || statusLabel(lead.status) === status) && (!tag || lead.tags.some((t) => t.id === tag)))
    : null;
  const listOf = (id: string) => state.data?.tags.find((t) => t.id === id)?.listId;

  const columns: Column<Lead>[] = [
    ...LEAD_COLUMNS.slice(0, 2),
    {
      key: "tags",
      header: "Tags",
      wide: true,
      cell: (lead) =>
        lead.tags.length ? (
          <span className="relative z-10 flex items-center gap-1">
            {lead.tags.slice(0, 2).map((t) => (
              <Link key={t.id} href={listOf(t.id) ? `/records/lists/${listOf(t.id)}` : "/records/lists"} className="hover:opacity-80">
                <TagPill tag={{ name: t.name, color: colorOf(t.color) }} />
              </Link>
            ))}
            {lead.tags.length > 2 && <span className="font-mono text-[11px] text-muted" title={lead.tags.slice(2).map((t) => t.name).join(", ")}>+{lead.tags.length - 2}</span>}
          </span>
        ) : (
          <TextCell value="" />
        ),
    },
    ...LEAD_COLUMNS.slice(2).filter((c) => c.key !== "score"),
    customerEdit.column,
  ];

  return (
    <div className="grid gap-2">
      <RecordsView
        noun="customers"
        rows={{ ...state, data: leads }}
        columns={columns}
        rowKey={(lead) => lead.id}
        rowHref={(lead) => customerHref(lead.id)}
        matches={(lead, q) => leadMatches(lead, q) || lead.tags.some((t) => t.name.toLowerCase().includes(q))}
        searchPlaceholder="Search by name, email, phone, website or tag"
        toolbar={
          <>
            <label htmlFor="lead-tag" className="sr-only">Filter by tag</label>
            <Select id="lead-tag" className="w-44" value={tag} onChange={(e) => setTag(e.target.value)}>
              <option value="">All tags</option>
              {(state.data?.tags ?? []).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
            <label htmlFor="lead-status" className="sr-only">Filter by status</label>
            <Select id="lead-status" className="w-44" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {statuses.map((label) => <option key={label} value={label}>{label}</option>)}
            </Select>
          </>
        }
        empty={{
          icon: <UserRound />,
          title: tag || status ? "Nobody matches those filters" : "No customers yet",
          description: "Ask an agent to find prospects, or to import customers and tag them.",
        }}
      />
      {state.data?.truncated && <p className="text-xs text-warn">Your workspace is very large; only the first 10,000 customers are shown.</p>}
      {customerEdit.dialog}
    </div>
  );
}
