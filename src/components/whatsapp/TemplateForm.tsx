"use client";

import { useRef, useState } from "react";
import { Braces, SendHorizontal } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { Textarea } from "@/components/ui/Textarea";
import { TEMPLATE_CATEGORIES, TEMPLATE_LANGUAGES, TEMPLATE_STARTER } from "@/data/whatsapp";
import { templateName, templateProblems, variablesOf } from "@/lib/whatsapp/normalize";
import type { TemplateSuggestion } from "@/types/industry";
import type { TemplateCategory, TemplateInput } from "@/types/whatsapp";
import { TemplatePreview } from "./TemplatePreview";

type Props = { saving: boolean; error: string; onSubmit: (input: TemplateInput) => Promise<boolean>; onCancel: () => void; initial?: TemplateSuggestion | null };

/** A new template: what it says (with {{1}} variables and their examples), its category and language, checked live against WhatsApp's rules. */
export function TemplateForm({ saving, error, onSubmit, onCancel, initial }: Props) {
  const [label, setLabel] = useState(initial ? initial.name.replace(/_/g, " ") : "");
  const [category, setCategory] = useState<TemplateCategory>(initial?.category ?? "utility");
  const [language, setLanguage] = useState("en");
  const [body, setBody] = useState(initial?.body ?? TEMPLATE_STARTER);
  const [samples, setSamples] = useState<Record<string, string>>(initial?.samples ?? { "1": "Sarah" });
  const box = useRef<HTMLTextAreaElement>(null);
  const vars = variablesOf(body);
  const problems = templateProblems(body, samples);
  const name = templateName(label);

  const addVariable = () => {
    const next = String(Math.max(0, ...vars.filter((v) => /^\d+$/.test(v)).map(Number)) + 1);
    const el = box.current;
    const at = el?.selectionStart ?? body.length;
    const end = el?.selectionEnd ?? at;
    setBody(`${body.slice(0, at)}{{${next}}}${body.slice(end)}`);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(at + next.length + 4, at + next.length + 4);
    });
  };

  const submit = () => void onSubmit({ name, category, language, body: body.trim(), samples: Object.fromEntries(vars.map((v) => [v, samples[v] ?? ""])) });

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
        <TextField id="tpl-name" label="Name" value={label} maxLength={100} onChange={(e) => setLabel(e.target.value)} placeholder="Booking reminder" hint={name ? <span className="font-mono">{name}</span> : "Only you see it."} />
        <Field id="tpl-lang" label="Language">
          <Select id="tpl-lang" value={language} onChange={(e) => setLanguage(e.target.value)}>
            {TEMPLATE_LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
          </Select>
        </Field>
      </div>
      <Field id="tpl-cat" label="Category" hint={TEMPLATE_CATEGORIES.find((c) => c.value === category)?.hint}>
        <SegmentedControl<TemplateCategory> label="Category" value={category} onChange={setCategory} options={TEMPLATE_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))} />
      </Field>
      <Field
        id="tpl-body"
        label="Message"
        aside={<Button variant="ghost" size="sm" icon={<Braces className="size-3.5" />} onClick={addVariable}>Add variable</Button>}
        hint="A {{1}} is filled in each time you send it, like the customer's name or a date."
      >
        <Textarea id="tpl-body" ref={box} rows={5} maxLength={1024} value={body} onChange={(e) => setBody(e.target.value)} />
      </Field>
      {vars.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {vars.map((v) => (
            <TextField key={v} id={`tpl-s-${v}`} label={`Example for {{${v}}}`} value={samples[v] ?? ""} maxLength={200} onChange={(e) => setSamples({ ...samples, [v]: e.target.value })} placeholder={v === "1" ? "Sarah" : "Friday at 3pm"} />
          ))}
        </div>
      )}
      <TemplatePreview body={body} values={samples} />
      {problems.length > 0 && (
        <ul className="grid gap-1 rounded-xl bg-warn-soft px-4 py-3 text-sm text-ink">
          {problems.map((p) => <li key={p}>• {p}</li>)}
        </ul>
      )}
      {error && <Alert>{error}</Alert>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">WhatsApp reviews it, usually within minutes, sometimes a day.</p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button loading={saving} disabled={!name || !body.trim() || problems.length > 0} iconRight={<SendHorizontal className="size-3.5" />} onClick={submit}>Send for approval</Button>
        </div>
      </div>
    </div>
  );
}
