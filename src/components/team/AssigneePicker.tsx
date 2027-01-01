"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ChevronDown, UserRoundPlus, UserRoundX } from "lucide-react";
import { Menu, type MenuItem } from "@/components/ui/Menu";
import { useTeam } from "@/hooks/useTeam";
import { extractApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { assignConversation } from "@/services/team";
import type { TeamSubject, Teammate } from "@/types/team";
import { PersonAvatar } from "./PersonAvatar";

type Props = { subject: TeamSubject; assignee: Teammate | null; onChanged?: (assignee: Teammate | null) => void };

/** Who has this conversation: pick a teammate, take it yourself or unassign. Shown at once, rolled back if the save fails. */
export function AssigneePicker({ subject, assignee, onChanged }: Props) {
  const { team } = useTeam();
  const [current, setCurrent] = useState<Teammate | null>(assignee);
  const [busy, setBusy] = useState(false);
  const me = team?.me ?? "";

  const pick = async (person: Teammate | null) => {
    if ((person?.id ?? null) === (current?.id ?? null)) return;
    const before = current;
    setCurrent(person);
    setBusy(true);
    try {
      const res = await assignConversation(subject, person?.id ?? null);
      setCurrent(res.assignee);
      toast.success(res.message || "Saved.");
      onChanged?.(res.assignee);
    } catch (err) {
      setCurrent(before);
      toast.error(extractApiError(err, "Could not assign it"));
    } finally {
      setBusy(false);
    }
  };

  const people = [...(team?.people ?? [])].sort((a, b) => Number(b.id === me) - Number(a.id === me));
  const items: MenuItem[] = [
    ...people.map((p) => ({
      key: p.id,
      label: p.id === me ? `${p.name} (you)` : p.name,
      description: p.email,
      icon: <PersonAvatar name={p.name} picture={p.picture} size="xs" />,
      checked: current?.id === p.id,
      onSelect: () => void pick(p),
    })),
    ...(current ? [{ key: "none", label: "Unassign", divider: true, icon: <UserRoundX className="size-4" />, onSelect: () => void pick(null) }] : []),
  ];

  return (
    <Menu
      align="end"
      scroll
      items={items}
      listClassName="min-w-64"
      trigger={(props) => (
        <button
          {...props}
          type="button"
          disabled={busy || !team}
          aria-label={current ? `Assigned to ${current.name}. Change` : "Assign this conversation"}
          className={cn(
            "inline-flex h-8 max-w-44 items-center gap-1.5 rounded-lg border px-2 text-xs transition-colors disabled:opacity-60",
            current ? "border-line bg-surface text-ink hover:border-faint" : "border-dashed border-line text-muted hover:border-faint hover:text-ink",
          )}
        >
          {current ? <PersonAvatar name={current.name} picture={current.picture} size="xs" /> : <UserRoundPlus className="size-3.5" aria-hidden />}
          <span className="truncate">{current ? (current.id === me ? "You" : current.name.split(" ")[0]) : "Assign"}</span>
          <ChevronDown className="size-3 shrink-0 text-muted" aria-hidden />
        </button>
      )}
    />
  );
}
