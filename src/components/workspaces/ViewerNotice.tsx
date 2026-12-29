"use client";

import { Eye } from "lucide-react";
import { useWorkspaces } from "@/hooks/useWorkspaces";

/** A slim line over every page while the person is a viewer: they can look, not change. */
export function ViewerNotice() {
  const { current, role } = useWorkspaces();
  if (!current || role !== "viewer") return null;

  return (
    <p className="flex items-center justify-center gap-2 border-b border-line bg-accent-soft px-4 py-2 text-center text-xs text-accent lg:col-start-2 lg:row-start-1">
      <Eye className="size-3.5 shrink-0" aria-hidden />
      You&apos;re viewing {current.name}. You can look around, but changes need Editor access from its owner or an admin.
    </p>
  );
}
