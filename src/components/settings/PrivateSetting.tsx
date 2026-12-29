"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/Switch";
import { useAuth } from "@/hooks/useAuth";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { updateAgent } from "@/lib/agents/actions";
import { extractApiError } from "@/lib/api/errors";
import type { Agent } from "@/types/agent";
import { SettingRow } from "./SettingsSection";

/**
 * The Private switch: a private agent is seen only by the person who made it,
 * even by the workspace's owner. Its maker switches it (the owner too, which
 * makes it theirs); everyone else sees why they can't.
 */
export function PrivateSetting({ agent }: { agent: Agent }) {
  const { user } = useAuth();
  const { current, role } = useWorkspaces();
  const [saving, setSaving] = useState(false);
  const me = String(user?.id ?? "");
  const allowed = agent.createdBy === me || role === "owner";
  const shared = Boolean(current && (current.membersCount > 1 || !current.isPersonal));

  async function toggle(on: boolean) {
    setSaving(true);
    try {
      await updateAgent(agent.id, { isPrivate: on });
      toast.success(on ? `${agent.name} is private. Only you can see it.` : `${agent.name} is visible to everyone in the workspace.`);
    } catch (err) {
      toast.error(extractApiError(err, "Could not change who can see this agent"));
    }
    setSaving(false);
  }

  const description = !allowed
    ? "Only the person who made this agent can make it private."
    : agent.isPrivate
      ? "On. Only you can see and use this agent, its chat and its routines."
      : shared
        ? "Off. Everyone in this workspace can see and use it."
        : "Off. Matters once others join this workspace: a private agent stays yours alone.";

  return (
    <SettingRow label="Private" htmlFor="private-switch" description={description}>
      <Switch
        id="private-switch"
        label="Only I can see this agent"
        checked={agent.isPrivate}
        disabled={saving || !allowed}
        onChange={(on) => void toggle(on)}
      />
    </SettingRow>
  );
}
