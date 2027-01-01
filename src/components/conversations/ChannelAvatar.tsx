import Image from "next/image";
import { CHANNEL_LOOK } from "@/data/conversations";
import { cn } from "@/lib/cn";
import { initialsOf } from "@/lib/format";
import type { InboxChannel } from "@/types/conversations";

const TINT: Record<InboxChannel, string> = {
  web: "bg-accent text-accent-ink",
  sms: "bg-ink text-ground",
  whatsapp: "bg-good text-on-brand",
  messenger: "bg-paper",
  instagram: "bg-paper",
  telegram: "bg-paper",
  facebook_comment: "bg-paper",
  instagram_comment: "bg-paper",
  call: "bg-warn text-on-brand",
  email: "bg-sky text-on-brand",
};

/** The customer's initials, with the channel they came in on as a small badge. */
export function ChannelAvatar({ name, channel, size = "md" }: { name: string; channel: InboxChannel; size?: "md" | "lg" }) {
  const { icon: Icon, label, logo } = CHANNEL_LOOK[channel];
  const digits = /^[+\d\s()-]+$/.test(name);
  return (
    <span className={cn("relative grid shrink-0 place-items-center rounded-full bg-raised font-medium text-ink ring-1 ring-inset ring-line", size === "lg" ? "size-12 text-base" : "size-10 text-sm")}>
      {digits ? <Icon className="size-4 text-muted" aria-hidden /> : initialsOf(name)}
      <span className={cn("absolute -bottom-1 -right-1 grid size-4.5 place-items-center rounded-full ring-2 ring-surface", TINT[channel])} title={label}>
        {logo ? <Image src={`/logos/${logo}.svg`} alt="" width={11} height={11} /> : <Icon className="size-2.5" aria-hidden />}
        <span className="sr-only">{label}</span>
      </span>
    </span>
  );
}
