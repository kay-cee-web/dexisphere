import { toBool, toText } from "@/lib/api/pick";
import { listOf, rowOf } from "@/lib/conversations/rows";
import type { BusinessProfile, Industry, IndustryState, SetupResult, SetupStep, TemplateSuggestion } from "@/types/industry";

const texts = (raw: unknown) => listOf(raw).map((v) => toText(v)).filter(Boolean);

function toTemplate(raw: unknown): TemplateSuggestion {
  const r = rowOf(raw);
  const samples: Record<string, string> = {};
  for (const [k, v] of Object.entries(rowOf(r.samples))) samples[k] = toText(v);
  return { name: toText(r.name), category: r.category === "marketing" ? "marketing" : "utility", body: toText(r.body), samples };
}

function toIndustry(raw: unknown): Industry {
  const r = rowOf(raw);
  return {
    key: toText(r.key),
    label: toText(r.label),
    blurb: toText(r.blurb),
    customers: toText(r.customers) || "customers",
    questions: listOf(r.questions).map((q) => {
      const x = rowOf(q);
      return { key: toText(x.key), label: toText(x.label), placeholder: toText(x.placeholder), long: toBool(x.long, false) };
    }),
    suggestions: texts(r.suggestions),
    templates: listOf(r.templates).map(toTemplate),
  };
}

function toProfile(raw: unknown): BusinessProfile | null {
  if (!raw) return null;
  const r = rowOf(raw);
  const answers: Record<string, string> = {};
  for (const [k, v] of Object.entries(rowOf(r.answers))) answers[k] = toText(v);
  return { industry: toText(r.industry), name: toText(r.name), answers, agentId: toText(r.agent_id), appliedAt: toText(r.applied_at) };
}

export function toIndustryState(data: unknown): IndustryState {
  const d = rowOf(data);
  return { industries: listOf(d.industries).map(toIndustry), current: toProfile(d.current) };
}

const toStep = (raw: unknown): SetupStep => {
  const r = rowOf(raw);
  return { part: toText(r.part), label: toText(r.label), detail: toText(r.detail) };
};

export function toSetupResult(data: unknown): SetupResult {
  const d = rowOf(data);
  const agent = rowOf(d.agent);
  return {
    message: toText(d.message),
    agentId: toText(agent.id),
    agentName: toText(agent.name),
    done: listOf(d.done).map(toStep),
    skipped: listOf(d.skipped).map(toStep),
    state: toIndustryState(data),
  };
}
