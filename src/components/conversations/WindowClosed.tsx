import { Clock3, FileText } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** WhatsApp's 24-hour window is shut: a free reply would be refused, so offer an approved template instead. */
export function WindowClosed({ name, onTemplate }: { name: string; onTemplate: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-warn-soft px-3.5 py-2.5">
      <Clock3 className="size-4 shrink-0 text-warn" aria-hidden />
      <p className="min-w-0 flex-1 text-sm text-ink">
        {name.split(" ")[0] || "They"} hasn&apos;t written in the last 24 hours, so WhatsApp only takes an approved template until they reply.
      </p>
      <Button size="sm" variant="secondary" iconRight={<FileText className="size-3.5" />} onClick={onTemplate}>Send a template</Button>
    </div>
  );
}
