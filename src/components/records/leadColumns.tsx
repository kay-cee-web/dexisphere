import type { Column } from "@/components/ui/DataTable";
import type { Lead } from "@/types/records";
import { CreatedCell, StackCell, StatusCell, TextCell } from "./cells";

/** Customer table columns, shared by one list's customers and the all-customers view. */
export const LEAD_COLUMNS: Column<Lead>[] = [
  { key: "name", header: "Customer", cell: (lead) => <span className="block min-w-36"><StackCell primary={lead.name} secondary={lead.website} /></span> },
  { key: "email", header: "Email", cell: (lead) => <TextCell value={lead.email} /> },
  { key: "phone", header: "Phone", wide: true, cell: (lead) => <span className="whitespace-nowrap"><TextCell value={lead.phone} muted /></span> },
  { key: "status", header: "Status", cell: (lead) => <StatusCell status={lead.status} /> },
  { key: "score", header: "Score", numeric: true, wide: true, cell: (lead) => <TextCell value={lead.score} /> },
  { key: "location", header: "Location", wide: true, cell: (lead) => <span className="block min-w-44"><TextCell value={lead.location} muted /></span> },
  { key: "created", header: "Added", cell: (lead) => <CreatedCell value={lead.createdAt} /> },
];

export const leadMatches = (lead: Lead, q: string) =>
  [lead.name, lead.email, lead.phone, lead.website, lead.location].some((field) => field.toLowerCase().includes(q));
