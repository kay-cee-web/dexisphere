"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import { ALLOCATION_HREF } from "@/data/workspaces";
import { useWorkspaces } from "@/hooks/useWorkspaces";

/**
 * Outside the main workspace the plan shown is the owner's, which every one of
 * their workspaces shares; what this workspace itself can use is on Allocation.
 */
export function SharedPlanNote() {
  const { current } = useWorkspaces();
  if (!current || current.isPersonal) return null;

  return (
    <p className="flex flex-wrap items-center gap-2 rounded-xl bg-raised/60 px-3 py-2.5 text-xs text-muted">
      <Info className="size-3.5 shrink-0" />
      <span className="flex-1">
        {current.mine ? "This is your plan, shared by all your workspaces." : `${current.owner?.name || "The owner"}'s plan, shared by all their workspaces.`}{" "}
        What {current.name} itself can use is on Allocation.
      </span>
      <Link href={ALLOCATION_HREF} className="font-medium text-accent underline-offset-2 hover:underline">
        Allocation
      </Link>
    </p>
  );
}
