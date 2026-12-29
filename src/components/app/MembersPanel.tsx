"use client";

import Link from "next/link";
import { CircleAlert, Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { InviteLinks } from "@/components/workspaces/InviteLinks";
import { MembersTable } from "@/components/workspaces/MembersTable";
import { roleWithArticle } from "@/data/workspaces";
import { useAsync } from "@/hooks/useAsync";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { PLAN_HREF } from "@/lib/plans/plan";
import { fetchMembers } from "@/services/workspaces";
import type { Seats, Workspace } from "@/types/workspace";
import type { User } from "@/types/auth";
import { PanelHeading } from "./SettingsPanels";

const isFull = (seats: Seats | null) => Boolean(seats && seats.allowed !== null && seats.used >= seats.allowed);

function SeatsNote({ seats, workspace }: { seats: Seats | null; workspace: Workspace }) {
  if (!seats) return null;
  const full = isFull(seats);
  const text =
    seats.allowed === null
      ? "Your plan has no limit on team members."
      : seats.allowed === 0
        ? "Your plan includes no team members, so nobody can be invited yet."
        : `${seats.used} of ${seats.allowed} team ${seats.allowed === 1 ? "seat" : "seats"} on the plan used, across all ${workspace.mine ? "your" : "the owner's"} workspaces.`;

  return (
    <p className={`flex flex-wrap items-center gap-2 rounded-xl px-3 py-2.5 text-xs ${full ? "bg-warn-soft text-warn" : "bg-raised/60 text-muted"}`}>
      <Info className="size-3.5 shrink-0" />
      <span className="flex-1">{text}</span>
      {full && workspace.mine && (
        <Link href={PLAN_HREF} className="font-medium underline underline-offset-2">
          Upgrade plan
        </Link>
      )}
    </p>
  );
}

/** Who's in the open workspace, their roles, and the invite links. */
export function MembersPanel({ user }: { user: User | null }) {
  const { current, canManage } = useWorkspaces();
  const id = current?.id ?? "";
  const data = useAsync(() => (id ? fetchMembers(id) : new Promise<never>(() => {})), [id], "Could not load the members");

  return (
    <div className="grid gap-6">
      <PanelHeading
        title="Members"
        description={
          current?.isPersonal
            ? "Invite people to your own workspace, or make a new workspace for a team or client from the switcher."
            : `Who works in ${current?.name ?? "this workspace"}, and what they can do. Their work here uses ${current?.mine ? "your" : "the owner's"} tokens and plan.`
        }
      />

      {current && canManage && data.data && (
        <>
          <SeatsNote seats={data.data.seats} workspace={current} />
          <InviteLinks workspaceId={current.id} invites={data.data.invites} full={isFull(data.data.seats)} onChanged={data.reload} />
        </>
      )}

      {current && !canManage && (
        <p className="flex items-start gap-2 rounded-xl bg-raised/60 px-3 py-2.5 text-xs text-muted">
          <Info className="mt-px size-3.5 shrink-0" />
          You&apos;re {roleWithArticle(current.role)} here. The owner
          or an admin invites people and changes roles.
        </p>
      )}

      {data.status === "error" ? (
        <p role="alert" className="flex flex-wrap items-center gap-2 rounded-xl bg-bad-soft px-4 py-3 text-sm text-bad">
          <CircleAlert className="size-4" />
          {data.error}
          <Button variant="ghost" size="sm" className="ml-auto" loading={data.refreshing} onClick={data.reload}>
            Try again
          </Button>
        </p>
      ) : (
        <MembersTable
          workspaceId={id}
          rows={data.data?.members ?? null}
          meId={String(user?.id ?? "")}
          canManage={canManage}
          onChanged={data.reload}
        />
      )}
    </div>
  );
}
