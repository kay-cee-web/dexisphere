"use client";

import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { Textarea } from "@/components/ui/Textarea";
import { useAgents } from "@/hooks/useAgents";
import type { Industry, SetupPart } from "@/types/industry";
import { SetupParts } from "./SetupParts";

export type DetailsDraft = { businessName: string; answers: Record<string, string>; agentId: string; parts: SetupPart[] };

type Props = { industry: Industry; draft: DetailsDraft; onChange: (draft: DetailsDraft) => void };

/**
 * The business's own facts — the only facts the agent will state — then who
 * gets them (a new agent, or one already working) and what to set up.
 * Every question is optional; the examples are placeholders, never saved.
 */
export function BusinessDetailsForm({ industry, draft, onChange }: Props) {
  const { agents } = useAgents();
  const set = (patch: Partial<DetailsDraft>) => onChange({ ...draft, ...patch });
  const answer = (key: string, value: string) => set({ answers: { ...draft.answers, [key]: value } });

  return (
    <div className="grid gap-5">
      <TextField id="business-name" label="Business name" required autoFocus value={draft.businessName} placeholder="Glow Studio"
        onChange={(e) => set({ businessName: e.target.value })} hint={`How your agent introduces you to ${industry.customers}.`} />

      <div className="grid gap-4 sm:grid-cols-2">
        {industry.questions.map((q) => (
          <div key={q.key} className={q.long ? "sm:col-span-2" : undefined}>
            {q.long ? (
              <Field id={`answer-${q.key}`} label={q.label}>
                <Textarea id={`answer-${q.key}`} rows={2} value={draft.answers[q.key] ?? ""} placeholder={q.placeholder} onChange={(e) => answer(q.key, e.target.value)} />
              </Field>
            ) : (
              <TextField id={`answer-${q.key}`} label={q.label} value={draft.answers[q.key] ?? ""} placeholder={q.placeholder} onChange={(e) => answer(q.key, e.target.value)} />
            )}
          </div>
        ))}
      </div>
      <p className="-mt-2 text-xs text-muted">Leave anything you&apos;re not sure about empty — your agent says it will check rather than guess. You can change these later in Settings › Your business.</p>

      <Field id="setup-agent" label="Which agent works for this business">
        <Select id="setup-agent" value={draft.agentId} onChange={(e) => set({ agentId: e.target.value })}>
          <option value="">A new agent, named for your business</option>
          {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </Select>
      </Field>

      <SetupParts value={draft.parts} newAgent={!draft.agentId} onChange={(parts) => set({ parts })} />
    </div>
  );
}
