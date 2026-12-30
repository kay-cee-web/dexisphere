import { BookOpen, Building2, Sheet, Table2 } from "lucide-react";
import type { Connector } from "@/types/connector";
import type { WorkToolEvent } from "@/types/workTool";

/**
 * Apps agents read AND write (backend 2026-12-30): Notion, HubSpot, Airtable
 * and any Google Sheet. They live in /work-tools as mode `app`. Agents write
 * with `write_to_app`; anything new in them can start a flow (`app.event`).
 * They report to nobody unless asked, because most people connect them to run
 * flows, not to get messages.
 *
 * Google Sheets has no key: a script inside the sheet sends its new rows and
 * takes writes, so no Drive permission is ever asked for. The Google `sheets`
 * card is a different thing (logging into a sheet Dexisphere made).
 */
const app = { category: "data", auth: "api_key", store: "work_tools" } as const;

export const DATA_APP_EVENTS: Record<string, WorkToolEvent[]> = {
  notion: [{ value: "new_item", label: "New item in the database" }],
  hubspot: [
    { value: "new_contact", label: "New contact" },
    { value: "new_deal", label: "New deal" },
  ],
  airtable: [{ value: "new_record", label: "New record in the table" }],
  google_sheets: [{ value: "new_row", label: "New row" }],
};

/** What an app writes into, when one has to be picked after connecting. */
export const DATA_APP_TARGETS: Record<string, string> = { notion: "database", airtable: "table" };

export const DATA_APP_CONNECTORS: Connector[] = [
  {
    key: "notion", name: "Notion", Icon: BookOpen, logo: "notion", ...app,
    fields: [{
      name: "token", label: "Internal integration secret", type: "password", required: true, placeholder: "ntn_…",
      help: "notion.so/profile/integrations → New integration. Then share the database with it: ••• → Connections.",
    }],
    description: "Add and update items in your Notion databases.",
  },
  {
    key: "hubspot", name: "HubSpot", Icon: Building2, logo: "hubspot", ...app,
    fields: [{
      name: "token", label: "Private app access token", type: "password", required: true, placeholder: "pat-…",
      help: "Settings → Integrations → Private Apps. Scopes: contacts and deals, read and write.",
    }],
    description: "Keep contacts, deals and notes up to date.",
  },
  {
    key: "airtable", name: "Airtable", Icon: Table2, logo: "airtable", ...app,
    fields: [{
      name: "token", label: "Personal access token", type: "password", required: true, placeholder: "pat…",
      help: "airtable.com/create/tokens. Scopes: data.records read and write, schema.bases read.",
    }],
    description: "Add and update records in an Airtable table.",
  },
  {
    key: "google_sheets", name: "Google Sheet", Icon: Sheet, logo: "sheets", ...app,
    fields: [],
    description: "New rows start flows; agents add rows to any sheet.",
  },
];
