"use client";

import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { toast } from "sonner";
import { EditableRow } from "@/components/settings/EditableRow";
import { SettingRow } from "@/components/settings/SettingsSection";
import { WorkspaceDangerRows } from "@/components/workspaces/WorkspaceDangerRows";
import { WorkspaceMark } from "@/components/workspaces/WorkspaceMark";
import { Button } from "@/components/ui/Button";
import { buttonStyles } from "@/components/ui/button-styles";
import { MEMBERS_HREF, roleWithArticle } from "@/data/workspaces";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { dexisphereAppLink } from "@/lib/config";
import { firstName } from "@/lib/format";
import { renameWorkspace } from "@/services/workspaces";
import type { User } from "@/types/auth";
import type { Workspace } from "@/types/workspace";
import { PanelHeading, Rows } from "./SettingsPanels";

/** The mark sits after the label, at the right edge, like every settings action. */
function AppLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={buttonStyles({ variant: "secondary", size: "sm" })}>
      {children}
      <ExternalLink className="size-3.5" />
    </a>
  );
}

const who = (w: Workspace) =>
  w.isPersonal
    ? "Your own workspace. Make more from the switcher for a team, a client or a brand."
    : w.mine
      ? `You own it · ${w.membersCount} ${w.membersCount === 1 ? "member" : "members"}`
      : `${w.owner?.name || "Someone"} owns it · you're ${roleWithArticle(w.role)}`;

/** The open workspace: its name, who owns and pays for it, and leave or delete. */
export function WorkspacePanel({ user, onSignOut }: { user: User | null; onSignOut: () => void }) {
  const { current, canManage, reload } = useWorkspaces();
  const name = current?.name ?? (user ? `${firstName(user.name) || "Your"}'s workspace` : "Your workspace");

  async function rename(next: string) {
    if (!current) return;
    await renameWorkspace(current.id, next);
    toast.success("Workspace renamed.");
    await reload();
  }

  return (
    <div className="grid gap-6">
      <PanelHeading title="Workspace settings" description="Everything your agents create belongs to the workspace they work in." />

      <div className="grid justify-items-center gap-3 rounded-[14px] border border-line bg-surface px-6 py-8">
        <WorkspaceMark name={name} personal={current?.isPersonal ?? true} className="size-14 rounded-2xl text-xl shadow-float" />
        <p className="text-base font-medium text-ink">{name}</p>
        <p className="max-w-[52ch] text-center text-sm text-muted">{current ? who(current) : "Loading…"}</p>
      </div>

      <Rows>
        {current && canManage ? (
          <EditableRow label="Name" description="Shown in the switcher for everyone in it." value={current.name} required onSave={rename} />
        ) : (
          <SettingRow label="Name" description="The owner or an admin can rename it.">
            <span className="text-sm text-muted">{name}</span>
          </SettingRow>
        )}
        {current && !current.isPersonal && (
          <SettingRow
            label="Tokens and plan"
            description={current.mine ? "Work in it uses your tokens and your plan's limits." : "Work here uses the owner's tokens and plan, not yours."}
          >
            <span className="font-mono text-sm text-muted">
              {current.tokens === null ? "–" : `${current.tokens.toLocaleString("en-US")} tokens`}
            </span>
          </SettingRow>
        )}
        <SettingRow label="Members" description="Invite people with a link and choose what each can do.">
          <Link href={MEMBERS_HREF} className={buttonStyles({ variant: "secondary", size: "sm" })}>
            Members
          </Link>
        </SettingRow>
        {current && <WorkspaceDangerRows workspace={current} />}
        <SettingRow label="Sign out" description="Ends this session in this browser.">
          <Button variant="secondary" size="sm" iconRight={<LogOut className="size-3.5" />} onClick={onSignOut}>
            Sign out
          </Button>
        </SettingRow>
      </Rows>
    </div>
  );
}

export function KeysPanel() {
  return (
    <div className="grid gap-6">
      <PanelHeading
        title="API keys"
        description="Bring your own Anthropic, OpenAI or Gemini key and agents on that provider run on it instead of your plan's tokens."
      />
      <Rows>
        <SettingRow label="AI providers" description="Add or remove a key from the model catalogue.">
          <Link href="/agents/workbench/models" className={buttonStyles({ variant: "secondary", size: "sm" })}>
            Models
          </Link>
        </SettingRow>
        <SettingRow label="Connectors" description="Mailboxes, Twilio and Google keys are set up per agent, under Plugins.">
          <AppLink href={dexisphereAppLink("/settings")}>Dexisphere</AppLink>
        </SettingRow>
      </Rows>
    </div>
  );
}
