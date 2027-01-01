"use client";

import { useState } from "react";
import { Pencil, Plus, Tags, Trash } from "lucide-react";
import { toast } from "sonner";
import { TagEditModal } from "@/components/tags/TagEditModal";
import { TagPill } from "@/components/tags/TagPill";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import type { Column } from "@/components/ui/DataTable";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { deleteTag, fetchTags } from "@/services/tags";
import type { Tag } from "@/types/tags";
import { CreatedCell, TextCell } from "./cells";
import { RecordsView } from "./RecordsView";
import { actionsColumn } from "./rowActions";

const columns: Column<Tag>[] = [
  { key: "name", header: "Tag", cell: (t) => <TagPill tag={t} /> },
  { key: "customers", header: "Customers", numeric: true, cell: (t) => <TextCell value={(t.customers ?? 0).toLocaleString()} /> },
  { key: "created", header: "Made", cell: (t) => <CreatedCell value={t.createdAt || null} /> },
];

/**
 * Records › Tags (lists became tags, 2027-01-01): every tag with how many
 * customers carry it. A customer can have many. Opening one lists its
 * customers; deleting one never deletes them.
 */
export function ListsView() {
  const rows = useAsync(fetchTags, [], "Could not load your tags");
  const [pending, setPending] = useState<Tag | null>(null);
  const [editing, setEditing] = useState<Tag | "new" | null>(null);

  async function remove(tag: Tag) {
    try {
      await deleteTag(tag.id);
      toast.success(`Deleted “${tag.name}”. Its customers stay.`);
      rows.reload();
      return true;
    } catch (err) {
      toast.error(extractApiError(err, "Could not delete the tag"));
      return false;
    }
  }

  const withActions = [
    ...columns,
    actionsColumn<Tag>([
      { label: "Edit tag", icon: <Pencil />, onSelect: setEditing },
      { label: "Delete tag", icon: <Trash />, tone: "danger", onSelect: setPending },
    ]),
  ];

  return (
    <>
      <RecordsView
        noun="tags"
        rows={rows}
        columns={withActions}
        rowKey={(t) => t.id}
        rowHref={(t) => `/records/lists/${t.listId}`}
        matches={(t, q) => t.name.toLowerCase().includes(q)}
        searchPlaceholder="Search tags"
        toolbar={<Button type="button" size="sm" iconRight={<Plus className="size-3.5" />} onClick={() => setEditing("new")}>New tag</Button>}
        empty={{ icon: <Tags />, title: "No tags yet", description: "Make one here, tag customers on their page, or ask an agent, e.g. “Tag everyone who booked a facial as Facials”." }}
      />
      {editing && <TagEditModal tag={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); rows.reload(); }} />}
      {pending && (
        <ConfirmModal
          title={`Delete “${pending.name}”?`}
          description={`The tag comes off ${pending.customers ? `its ${pending.customers} customers` : "everyone"}. The customers themselves stay, with their other tags.`}
          confirmLabel="Delete tag"
          onConfirm={() => remove(pending)}
          onClose={() => setPending(null)}
        />
      )}
    </>
  );
}
