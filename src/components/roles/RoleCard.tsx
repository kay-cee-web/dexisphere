"use client";

import { Clock } from "lucide-react";
import { PortraitCard } from "@/components/agents/PortraitCard";
import { Button } from "@/components/ui/Button";
import { roleCharacter } from "@/data/characters";
import { missingNeeds, NEEDS, scheduleWords, setUpTitle } from "@/data/roles";
import type { WorkbenchRole } from "@/types/workbenchRole";
import { NeedFix } from "./MissingNeeds";

/**
 * A Workbench role card (handoff v2) in the monday style: the role's own
 * character, Ready / Partly, what it's for, three ✓ outcomes and when it
 * usually runs. While the role still misses something the button becomes the
 * fix ("Connect Creativeklux"). The title stretches over the card and opens
 * the dialog either way, which shows what's missing before anything is made.
 */
export function RoleCard({ role, onSetUp, disabled }: { role: WorkbenchRole; onSetUp: () => void; disabled?: boolean }) {
  const ready = role.ready === "ready";
  const fix = missingNeeds(role.needs, role.missing).find((need) => NEEDS[need]);
  const when = scheduleWords(role.defaultSchedule);

  return (
    <PortraitCard
      portrait={roleCharacter(role.role)}
      disabled={disabled}
      badge={{
        label: ready ? "Ready" : "Partly",
        tone: ready ? "good" : "warn",
        title: ready ? "Works end to end today" : role.missing.join(" ") || "Some of it needs a connection first",
      }}
      eyebrow="Role"
      title={
        <button
          type="button"
          onClick={onSetUp}
          disabled={disabled}
          aria-label={`${setUpTitle(role.label)}. ${role.about} Usually ${when}.`}
          className="block w-full truncate text-left after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none"
        >
          {role.label}
        </button>
      }
      about={role.about}
      outcomes={role.outcomes}
      meta={
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted">
          <Clock aria-hidden className="size-3.5 shrink-0" />
          <span className="truncate first-letter:uppercase">{when}</span>
        </span>
      }
      action={
        fix ? (
          <NeedFix need={fix} compact />
        ) : (
          <Button size="sm" onClick={onSetUp} disabled={disabled}>
            Set up
          </Button>
        )
      }
    />
  );
}
