"use client";

import Link from "next/link";
import { Bell, Code2, CreditCard, Inbox, KeyRound, Mail, MessageCircleMore, Palette, Send, SlidersHorizontal, Store, UserRound, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { WorkspaceMark } from "@/components/workspaces/WorkspaceMark";

export type SectionId =
  | "workspace" | "business" | "members" | "allocation" | "plan" | "keys" | "developers" | "mailboxes" | "inbox" | "social" | "telegram" | "personal" | "notifications" | "appearance";

export const SECTION_IDS: SectionId[] = [
  "workspace", "business", "members", "allocation", "plan", "keys", "developers", "mailboxes", "inbox", "social", "telegram", "personal", "notifications", "appearance",
];

export const sectionHref = (id: SectionId) => `/settings?section=${id}`;

type Item = { id: SectionId; label: string; Icon?: LucideIcon };

const GROUPS: { heading: string; items: Item[] }[] = [
  {
    heading: "Workspace",
    items: [
      { id: "workspace", label: "Workspace" },
      { id: "business", label: "Your business", Icon: Store },
      { id: "members", label: "Members", Icon: Users },
      { id: "allocation", label: "Allocation", Icon: SlidersHorizontal },
      { id: "plan", label: "Plan and billing", Icon: CreditCard },
      { id: "keys", label: "API keys", Icon: KeyRound },
      { id: "developers", label: "Developers", Icon: Code2 },
      { id: "mailboxes", label: "Mailboxes", Icon: Mail },
      { id: "inbox", label: "Inbox assistant", Icon: Inbox },
      { id: "social", label: "Messenger & Instagram", Icon: MessageCircleMore },
      { id: "telegram", label: "Telegram", Icon: Send },
    ],
  },
  {
    heading: "Account",
    items: [
      { id: "personal", label: "Personal settings", Icon: UserRound },
      { id: "notifications", label: "Notifications", Icon: Bell },
      { id: "appearance", label: "Appearance", Icon: Palette },
    ],
  },
];

/** Grouped section list: a sticky column beside the panel, a scrolling row on phones. */
export function SettingsRail({ workspace, personal, value }: { workspace: string; personal: boolean; value: SectionId }) {
  return (
    <nav
      aria-label="Settings sections"
      className="flex gap-1 overflow-x-auto md:sticky md:top-8 md:grid md:gap-5 md:self-start md:overflow-visible"
    >
      {GROUPS.map((group) => (
        <div key={group.heading} className="grid content-start gap-1 md:gap-0.5">
          <span className="hidden px-2.5 pb-1 text-xs font-medium text-faint md:block">{group.heading}</span>
          {group.items.map(({ id, label, Icon }) => (
            <Link
              key={id}
              href={sectionHref(id)}
              scroll={false}
              aria-current={value === id ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-left text-sm transition-colors [&_svg]:size-4",
                value === id
                  ? "bg-surface font-medium text-ink ring-1 ring-inset ring-line"
                  : "text-muted hover:bg-raised hover:text-ink",
              )}
            >
              {Icon ? (
                <Icon />
              ) : (
                <WorkspaceMark name={workspace} personal={personal} className="size-4.5 rounded text-[0.6rem]" />
              )}
              <span className="min-w-0 truncate">{id === "workspace" ? workspace : label}</span>
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
