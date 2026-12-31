"use client";

import { useState } from "react";
import { FileText, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { IconButton } from "@/components/ui/IconButton";
import { Modal } from "@/components/ui/Modal";
import { Pill } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { TEMPLATE_CATEGORIES, TEMPLATE_STATUS_LOOK } from "@/data/whatsapp";
import { useIndustries } from "@/hooks/useIndustries";
import { useTemplates } from "@/hooks/useTemplates";
import { formatDate } from "@/lib/format";
import type { TemplateSuggestion } from "@/types/industry";
import type { WhatsappTemplate } from "@/types/whatsapp";
import { TemplateSuggestions } from "./TemplateSuggestions";
import { TemplateForm } from "./TemplateForm";

type Props = { agentId: string; onClose: () => void; onChanged?: () => void; startNew?: boolean };

/** The number's WhatsApp templates: what each says and where WhatsApp's review is, and a form for a new one. */
export function TemplatesModal({ agentId, onClose, onChanged, startNew = false }: Props) {
  const t = useTemplates(agentId);
  const [adding, setAdding] = useState(startNew);
  const [removing, setRemoving] = useState<WhatsappTemplate | null>(null);
  const [seed, setSeed] = useState<TemplateSuggestion | null>(null);
  const { industry } = useIndustries();
  const rows = t.list.data ?? [];
  // Suggestions for this kind of business that the number doesn't have yet.
  const ideas = (industry?.templates ?? []).filter((s) => !rows.some((r) => r.name === s.name));

  return (
    <Modal open onClose={onClose} size="lg" title={adding ? "New WhatsApp template" : "WhatsApp templates"}
      description={adding ? "Write it once; WhatsApp approves it; then it starts conversations with anyone, any time." : "Approved messages that start a WhatsApp conversation after the 24-hour window, or with someone new."}>
      {adding ? (
        <div className="grid gap-4">
        {ideas.length > 0 && <TemplateSuggestions label={industry?.label ?? ""} ideas={ideas} picked={seed?.name ?? ""} onPick={setSeed} />}
        <TemplateForm
          key={seed?.name ?? "blank"}
          initial={seed}
          saving={t.saving}
          error={t.error}
          onCancel={() => (rows.length || !startNew ? setAdding(false) : onClose())}
          onSubmit={async (input) => {
            const ok = await t.create(input);
            if (ok) {
              setAdding(false);
              onChanged?.();
            }
            return ok;
          }}
        />
        </div>
      ) : (
        <div className="grid gap-4">
          <div className="flex justify-end">
            <Button size="sm" icon={<Plus className="size-3.5" />} onClick={() => { t.setError(""); setAdding(true); }}>New template</Button>
          </div>
          {!t.list.data ? (
            t.list.status === "error" ? <p className="text-sm text-bad">{t.list.error}</p> : <div className="grid gap-2"><Skeleton className="h-20 rounded-xl" /><Skeleton className="h-20 rounded-xl" /></div>
          ) : rows.length === 0 ? (
            <div className="grid justify-items-center gap-2 rounded-xl border border-dashed border-line p-8 text-center">
              <FileText className="size-6 text-muted" aria-hidden />
              <p className="text-sm font-medium text-ink">No templates yet</p>
              <p className="max-w-[44ch] text-sm text-muted">Make one for the messages you send most, like a booking reminder or a “we&apos;d love to see you again”.</p>
            </div>
          ) : (
            <ul className="grid gap-2">
              {rows.map((r) => {
                const look = TEMPLATE_STATUS_LOOK[r.status];
                return (
                  <li key={r.id} className="grid gap-2 rounded-xl border border-line p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-medium text-ink">{r.name}</span>
                      <Pill tone="neutral">{TEMPLATE_CATEGORIES.find((c) => c.value === r.category)?.label}</Pill>
                      <Pill tone={look.tone} dot>{look.label}</Pill>
                      <span className="ml-auto font-mono text-[11px] text-muted">{r.language} · {formatDate(r.createdAt)}</span>
                      <IconButton label={`Delete ${r.name}`} onClick={() => setRemoving(r)}><Trash2 className="size-4" /></IconButton>
                    </div>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-muted">{r.body}</p>
                    {r.rejectionReason && <p className="rounded-lg bg-bad-soft px-3 py-2 text-xs text-bad">{r.rejectionReason}</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
      {removing && (
        <ConfirmModal
          title={`Delete ${removing.name}?`}
          description="It's removed from WhatsApp too. Messages already sent with it stay in the inbox."
          confirmLabel="Delete"
          onConfirm={async () => {
            const ok = await t.remove(removing.id);
            if (ok) onChanged?.();
            return ok;
          }}
          onClose={() => setRemoving(null)}
        />
      )}
    </Modal>
  );
}
