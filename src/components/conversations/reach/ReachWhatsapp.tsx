"use client";

import { useState } from "react";
import { FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { Textarea } from "@/components/ui/Textarea";
import { TemplatePreview } from "@/components/whatsapp/TemplatePreview";
import { TemplatesModal } from "@/components/whatsapp/TemplatesModal";
import type { ReachState } from "@/hooks/useReach";
import { formatDateTime } from "@/lib/format";

/**
 * WhatsApp's half of the reach form. Inside the 24-hour window after their
 * last message a free message goes; outside it (or to someone new) only an
 * approved template can, so that's what it starts on, with its values and a
 * preview. A missing template can be written right here.
 */
export function ReachWhatsapp({ state, name }: { state: ReachState; name: string }) {
  const { draft, set, line, template } = state;
  const [writing, setWriting] = useState(false);
  const open = Boolean(line?.windowUntil);
  const templates = line?.templates ?? [];

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl<"text" | "template">
          label="Message type"
          value={draft.waMode ?? "text"}
          onChange={(waMode) => set({ waMode })}
          options={[{ value: "text", label: "Message" }, { value: "template", label: "Template", icon: <FileText className="size-3.5" /> }]}
        />
        <span className={open ? "text-xs text-good" : "text-xs text-muted"}>
          {open ? `They wrote recently: free messages until ${formatDateTime(line?.windowUntil ?? "")}` : "They haven't written in 24 hours, so WhatsApp needs a template."}
        </span>
      </div>

      {draft.waMode === "template" ? (
        templates.length === 0 ? (
          <div className="grid justify-items-start gap-2 rounded-xl border border-dashed border-line p-4">
            <p className="text-sm font-medium text-ink">No approved templates on {line?.number} yet</p>
            <p className="text-sm text-muted">Write one now. WhatsApp usually approves it within minutes, then it shows here.</p>
            <Button size="sm" icon={<Plus className="size-3.5" />} onClick={() => setWriting(true)}>New template</Button>
          </div>
        ) : (
          <>
            <Field id="reach-tpl" label="Template" aside={<button type="button" className="text-xs font-medium text-accent hover:underline" onClick={() => setWriting(true)}>New template</button>}>
              <Select id="reach-tpl" value={template?.id ?? ""} onChange={(e) => set({ templateId: e.target.value, variables: {} })}>
                {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
            </Field>
            {template && template.variables.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {template.variables.map((v) => (
                  <TextField
                    key={v}
                    id={`reach-var-${v}`}
                    label={`{{${v}}}`}
                    value={draft.variables[v] ?? ""}
                    maxLength={300}
                    placeholder={template.samples[v] || ""}
                    onChange={(e) => set({ variables: { ...draft.variables, [v]: e.target.value.replace(/\n/g, " ") } })}
                  />
                ))}
              </div>
            )}
            {template && <TemplatePreview body={template.body} values={draft.variables} />}
          </>
        )
      ) : (
        <Field id="reach-text" label="Message" hint={open ? `Sent on WhatsApp from ${line?.number}. Their reply comes to this inbox.` : "Outside the 24-hour window WhatsApp will refuse a free message. Use a template instead."}>
          <Textarea id="reach-text" rows={4} maxLength={2000} value={draft.text} onChange={(e) => set({ text: e.target.value })} placeholder={`Hi ${name}, `} />
        </Field>
      )}

      {writing && line && <TemplatesModal agentId={line.agentId} startNew onClose={() => setWriting(false)} onChanged={() => { setWriting(false); state.options.reload(); }} />}
    </div>
  );
}
