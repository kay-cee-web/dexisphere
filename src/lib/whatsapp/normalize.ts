import { toBool, toText } from "@/lib/api/pick";
import type { TemplateStatus, WhatsappState, WhatsappStatus, WhatsappTemplate } from "@/types/whatsapp";

type Row = Record<string, unknown>;
const rowOf = (v: unknown): Row => (v && typeof v === "object" ? (v as Row) : {});
const STATUSES: WhatsappStatus[] = ["none", "signing_up", "creating", "online", "offline"];
const TEMPLATE_STATUSES: TemplateStatus[] = ["pending", "approved", "rejected", "paused", "disabled"];

export function toWhatsappState(raw: unknown): WhatsappState {
  const r = rowOf(raw);
  return {
    bought: toBool(r.bought, false),
    ready: toBool(r.ready, false),
    appId: toText(r.app_id),
    configId: toText(r.config_id),
    solutionId: toText(r.solution_id),
    graphVersion: toText(r.graph_version) || "v21.0",
    status: STATUSES.find((s) => s === r.status) ?? "none",
    name: toText(r.name),
    wabaId: toText(r.waba_id),
    code: toText(r.code),
    codeAt: toText(r.code_at),
    error: toText(r.error),
    answering: toBool(r.answering, false),
  };
}

export function toTemplate(raw: unknown): WhatsappTemplate {
  const r = rowOf(raw);
  const samples = rowOf(r.samples);
  return {
    id: toText(r.id),
    name: toText(r.name),
    category: r.category === "marketing" ? "marketing" : "utility",
    language: toText(r.language) || "en",
    body: toText(r.body),
    samples: Object.fromEntries(Object.entries(samples).map(([k, v]) => [k, toText(v)])),
    variables: Array.isArray(r.variables) ? r.variables.map((v) => toText(v)) : variablesOf(toText(r.body)),
    status: TEMPLATE_STATUSES.find((s) => s === r.status) ?? "pending",
    rejectionReason: toText(r.rejection_reason),
    createdAt: toText(r.created_at),
  };
}

const VAR = /\{\{\s*([A-Za-z0-9_]{1,16})\s*\}\}/g;

/** The template's variable keys, in order of first use. */
export const variablesOf = (body: string) => [...new Set([...body.matchAll(VAR)].map((m) => m[1]))];

/** The template as the customer will read it; an empty value keeps its {{placeholder}}. */
export const renderTemplate = (body: string, values: Record<string, string>) =>
  body.replace(VAR, (whole, key: string) => values[key]?.trim() || whole);

/** A template name as WhatsApp keeps it: lower case, digits and underscores. */
export const templateName = (label: string) => label.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");

/** What WhatsApp would refuse, in words, while the template is being written (the server checks the same). */
export function templateProblems(body: string, samples: Record<string, string>): string[] {
  const text = body.trim();
  if (!text) return [];
  const vars = variablesOf(text);
  const out: string[] = [];
  if (text.length > 1024) out.push("Keep it under 1,024 characters.");
  if (/^\{\{[^}]+\}\}/.test(text) || /\{\{[^}]+\}\}[\s\p{P}]*$/u.test(text)) out.push("It can't start or end with a {{variable}}. Add words before and after.");
  if (/\}\}\s*\{\{/.test(text)) out.push("Two {{variables}} can't sit side by side. Put words between them.");
  const nums = vars.filter((v) => /^\d+$/.test(v)).map(Number);
  if (nums.length && Math.max(...nums) !== new Set(nums).size) out.push("Number the {{variables}} 1, 2, 3… without skipping.");
  const words = text.replace(/\{\{[^}]+\}\}/g, " ").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  if (vars.length && words < 2 * vars.length + 1) out.push(`Add more words around the {{variables}}: WhatsApp wants at least ${2 * vars.length + 1} words for ${vars.length}.`);
  for (const v of vars) {
    if (!samples[v]?.trim()) out.push(`Give an example for {{${v}}} so Meta can review it.`);
  }
  return out;
}
