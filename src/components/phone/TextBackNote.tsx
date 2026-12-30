import { MessageSquareText } from "lucide-react";
import { Pill } from "@/components/ui/Pill";
import { formatDateTime } from "@/lib/format";
import type { PhoneCall } from "@/types/phone";

const LOOK: Record<string, { label: string; tone: "good" | "bad" | "neutral" }> = {
  delivered: { label: "Delivered", tone: "good" },
  sent: { label: "Sent", tone: "neutral" },
  undelivered: { label: "Not delivered", tone: "bad" },
  failed: { label: "Not sent", tone: "bad" },
};

/** The text a caller got after a missed or dropped call, and whether it arrived. */
export function TextBackNote({ textBack }: { textBack: NonNullable<PhoneCall["textBack"]> }) {
  const look = LOOK[textBack.status] ?? LOOK.sent;
  return (
    <div className="grid gap-1 rounded-xl border border-line px-3.5 py-2.5">
      <p className="flex flex-wrap items-center gap-2 text-sm text-ink">
        <MessageSquareText className="size-4 text-muted" aria-hidden />
        {textBack.sentAt ? `Texted back ${formatDateTime(textBack.sentAt)}` : "Text-back"}
        <Pill tone={look.tone}>{look.label}</Pill>
      </p>
      {textBack.error && <p className="text-sm text-bad">{textBack.error}</p>}
    </div>
  );
}
