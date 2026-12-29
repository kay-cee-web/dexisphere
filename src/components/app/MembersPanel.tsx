"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleAlert, Info, Link2, Lock, Mail, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { InviteEmailModal } from "@/components/workspaces/InviteEmailModal";
import { InviteLinkModal } from "@/components/workspaces/InviteLinkModal";
import { ManageLinksModal } from "@/components/workspaces/ManageLinksModal";
import { MembersStats } from "@/components/workspaces/MembersStats";
import { MembersTable } from "@/components/workspaces/MembersTable";
import { PendingInvites } from "@/components/workspaces/PendingInvites";
import { ALLOCATION_HREF, roleWithArticle } from "@/data/workspaces";
import { useAsync } from "@/hooks/useAsync";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { PLAN_HREF } from "@/lib/plans/plan";
import { fetchInvites, fetchMembers } from "@/services/workspaceMembers";
import type { User } from "@/types/auth";
import { PanelHeading } from "./SettingsPanels";

type Dialog = "email" | "link" | "links" | null;

const never = () => new Promise<never>(() => {});

/** Who's in the open workspace, their roles, pending invites and invite links (Ebunode's Members tab). */
export function MembersPanel({ user }: { user: User | null }) {
  const { current, canManage } = useWorkspaces();
  const id = current?.id ?? "";
  const members = useAsync(() => (id ? fetchMembers(id) : never()), [id], "Could not load the members");
  const invites = useAsync(() => (id && canManage ? fetchInvites(id) : Promise.resolve([])), [id, canManage], "Could not load the invites");
  const [dialog, setDialog] = useState<Dialog>(null);

  const open = (invites.data ?? []).filter((invite) => invite.status === "pending");
  const emailInvites = open.filter((invite) => invite.type === "email");
  const links = open.filter((invite) => invite.type === "link");
  const seats = members.data?.seats ?? null;
  // A pending email invite holds its seat until it's accepted or cancelled.
  const free = seats?.free == null ? null : Math.max(0, seats.free - emailInvites.length);
  const full = free === 0;
  const reload = () => {
    members.reload();
    invites.reload();
  };

  return (
    <div className="grid gap-6">
      <PanelHeading
        title="Members"
        description={`Who works in ${current?.name ?? "this workspace"} and what each can do. Invite people by email or with a link; they join with their own Dexisphere account.`}
      />

      <MembersStats members={members.data?.members ?? null} pending={emailInvites.length} links={links.length} />

      {current && canManage && (
        <div className="flex flex-wrap items-center gap-2">
          {full ? (
            <Link href={current.isPersonal ? PLAN_HREF : ALLOCATION_HREF} className={buttonStyles({ size: "sm" })}>
              <Lock className="size-4" />
              {current.isPersonal ? "Upgrade for more seats" : "Move seats here"}
            </Link>
          ) : (
            <>
              <Button size="sm" iconRight={<Mail className="size-4" />} onClick={() => setDialog("email")}>
                Invite people
              </Button>
              <Button size="sm" variant="secondary" iconRight={<Link2 className="size-4" />} onClick={() => setDialog("link")}>
                Create invite link
              </Button>
            </>
          )}
          <Button size="sm" variant="ghost" iconRight={<Settings2 className="size-4" />} onClick={() => setDialog("links")}>
            Manage links{links.length ? ` (${links.length})` : ""}
          </Button>
          {seats && (
            <span className="ml-auto flex items-center gap-1.5 text-xs text-muted">
              <Info className="size-3.5" />
              {seats.limit === null ? "Unlimited seats" : `${seats.used} of ${seats.limit} team ${seats.limit === 1 ? "seat" : "seats"} used`}
            </span>
          )}
        </div>
      )}

      {current && !canManage && (
        <p className="flex items-start gap-2 rounded-xl bg-raised/60 px-3 py-2.5 text-xs text-muted">
          <Info className="mt-px size-3.5 shrink-0" />
          You&apos;re {roleWithArticle(current.role)} here. The owner or an admin invites people and changes roles.
        </p>
      )}

      {members.status === "error" ? (
        <p role="alert" className="flex flex-wrap items-center gap-2 rounded-xl bg-bad-soft px-4 py-3 text-sm text-bad">
          <CircleAlert className="size-4" />
          {members.error}
          <Button variant="ghost" size="sm" className="ml-auto" loading={members.refreshing} onClick={members.reload}>
            Try again
          </Button>
        </p>
      ) : (
        <MembersTable workspaceId={id} rows={members.data?.members ?? null} meId={String(user?.id ?? "")} canManage={canManage} onChanged={reload} />
      )}

      <PendingInvites workspaceId={id} invites={emailInvites} canManage={canManage} onChanged={reload} />

      {current && canManage && (
        <>
          <InviteEmailModal
            open={dialog === "email"}
            workspaceId={id}
            workspaceName={current.name}
            onClose={() => setDialog(null)}
            onInvited={reload}
            onUseLink={() => setDialog("link")}
          />
          <InviteLinkModal open={dialog === "link"} workspaceId={id} freeSeats={free} onClose={() => setDialog(null)} onCreated={reload} />
          <ManageLinksModal
            open={dialog === "links"}
            workspaceId={id}
            links={links}
            onClose={() => setDialog(null)}
            onCreateNew={() => setDialog(full ? null : "link")}
            onChanged={reload}
          />
        </>
      )}
    </div>
  );
}
