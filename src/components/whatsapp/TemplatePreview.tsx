import { renderTemplate } from "@/lib/whatsapp/normalize";

/** How the template reads on the customer's phone: a WhatsApp-style bubble, examples filled in. */
export function TemplatePreview({ body, values, business }: { body: string; values: Record<string, string>; business?: string }) {
  return (
    <div className="grid gap-2 rounded-xl bg-raised/70 p-4 ring-1 ring-inset ring-line">
      <span className="text-[11px] font-medium uppercase tracking-wide text-muted">Preview{business ? ` · from ${business}` : ""}</span>
      <div className="max-w-[90%] justify-self-start whitespace-pre-line break-words rounded-2xl rounded-tl-sm bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-ink shadow-sm ring-1 ring-line">
        {body.trim() ? renderTemplate(body, values) : <span className="text-muted">Your message shows here as you write it.</span>}
      </div>
    </div>
  );
}
