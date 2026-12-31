import { Clock3, FileText } from "lucide-react";
import { Button } from "@/components/ui/Button";

/**
 * The channel's reply window is shut. WhatsApp (24 hours): offer an approved
 * template instead. Messenger and Instagram (7 days for a person): nothing
 * can be sent until they write again, so say so.
 */
export function WindowClosed({ name, onTemplate, meta }: { name: string; onTemplate?: () => void; meta?: "messenger" | "instagram" }) {
  if (meta) {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-warn-soft px-3.5 py-2.5">
        <Clock3 className="size-4 shrink-0 text-warn" aria-hidden />
        <p className="min-w-0 flex-1 text-sm text-ink">
          {name.split(" ")[0] || "They"} last wrote over 7 days ago, so {meta === "instagram" ? "Instagram" : "Messenger"} won&apos;t take a reply until they write again.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-warn-soft px-3.5 py-2.5">
      <Clock3 className="size-4 shrink-0 text-warn" aria-hidden />
      <p className="min-w-0 flex-1 text-sm text-ink">
        {name.split(" ")[0] || "They"} hasn&apos;t written in the last 24 hours, so WhatsApp only takes an approved template until they reply.
      </p>
      {onTemplate && <Button size="sm" variant="secondary" iconRight={<FileText className="size-3.5" />} onClick={onTemplate}>Send a template</Button>}
    </div>
  );
}
