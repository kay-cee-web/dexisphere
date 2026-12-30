"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MessagesSquare } from "lucide-react";
import { ChatThreadModal } from "@/components/websiteChat/ChatThreadModal";
import type { Column } from "@/components/ui/DataTable";
import { FilterChips } from "@/components/ui/FilterChips";
import { Pill } from "@/components/ui/Pill";
import { CHAT_FILTERS, STATUS_LOOK, chatHref } from "@/data/websiteChat";
import { useAsync } from "@/hooks/useAsync";
import { timeAgo } from "@/lib/format";
import { visitorOf } from "@/lib/websiteChat/normalize";
import { fetchChats } from "@/services/websiteChat";
import type { ChatStatus, VisitorChat } from "@/types/websiteChat";
import { Blank, TextCell } from "./cells";
import { RecordsSection } from "./RecordsSection";
import { RecordsView } from "./RecordsView";

/**
 * Records › Chats: every conversation visitors had with an agent's website
 * chat, newest activity first. "Waiting for you" means a visitor asked for a
 * person. A row opens the conversation (`?chat=` in the URL, so a link from a
 * notification or Briefing lands on it).
 */
export function ChatsView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [filter, setFilter] = useState<"" | ChatStatus>("");
  const list = useAsync(() => fetchChats({ status: filter }), [filter], "Could not load website chats");
  const open = params.get("chat");
  const rows = { ...list, data: list.data?.chats ?? null };

  const go = (chatId: string | null) => router.replace(chatId ? `${pathname}?chat=${encodeURIComponent(chatId)}` : pathname, { scroll: false });

  const columns: Column<VisitorChat>[] = [
    {
      key: "visitor",
      header: "Visitor",
      cell: (row) => (
        <div className="grid min-w-0 gap-0.5">
          <span className="flex items-center gap-2 truncate font-medium text-ink">
            {row.unread && <span className="size-2 shrink-0 rounded-full bg-warn" aria-label="Needs you" />}
            {visitorOf(row)}
          </span>
          {row.lastMessage && <span className="line-clamp-1 text-xs text-muted">{row.lastMessage.role === "visitor" ? "" : "↳ "}{row.lastMessage.text}</span>}
        </div>
      ),
    },
    {
      key: "agent",
      header: "Agent",
      cell: (row) =>
        row.agentId ? (
          <Link href={`/agents/${encodeURIComponent(row.agentId)}/settings?section=website`} className="relative z-10 text-ink hover:text-accent hover:underline">
            {row.agentName || "Open agent"}
          </Link>
        ) : (
          <Blank />
        ),
    },
    { key: "site", header: "Website", wide: true, cell: (row) => (row.site ? <TextCell value={row.site} muted /> : <Blank />) },
    { key: "status", header: "Status", cell: (row) => <Pill tone={STATUS_LOOK[row.status].tone} dot>{STATUS_LOOK[row.status].label}</Pill> },
    { key: "when", header: "Last message", cell: (row) => <TextCell value={timeAgo(row.lastMessageAt) || "—"} muted /> },
  ];

  const waiting = list.data?.waiting ?? 0;

  return (
    <div className="grid gap-10">
      <RecordsSection
        title="Chats"
        description={`Conversations visitors had with your agents' website chat.${waiting ? ` ${waiting} waiting for you.` : ""} Turn it on in an agent's Settings › Website chat.`}
      >
        <RecordsView
          noun="chats"
          rows={rows}
          columns={columns}
          rowKey={(row) => row.id}
          rowHref={(row) => chatHref(row.id)}
          matches={(row, q) => [visitorOf(row), row.visitorEmail, row.agentName, row.site, row.lastMessage?.text ?? ""].some((t) => t.toLowerCase().includes(q))}
          searchPlaceholder="Search by visitor, email, agent or site"
          toolbar={<FilterChips label="Filter chats" value={filter} items={CHAT_FILTERS} onChange={setFilter} variant="outline" />}
          empty={{
            icon: <MessagesSquare />,
            title: filter ? `No chats ${CHAT_FILTERS.find((f) => f.value === filter)?.label.toLowerCase()}` : "No website chats yet",
            description: "Switch on an agent's website chat and paste its code on your site. Conversations show up here.",
          }}
        />
      </RecordsSection>
      {open && <ChatThreadModal chatId={open} onChanged={list.reload} onClose={() => go(null)} />}
    </div>
  );
}
