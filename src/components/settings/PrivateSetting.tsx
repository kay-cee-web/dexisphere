"use client";

import { PrivacyButton } from "@/components/workspaces/PrivacyButton";
import { mergeAgentLocally } from "@/lib/agents/actions";
import type { Agent } from "@/types/agent";
import { SettingRow } from "./SettingsSection";

/**
 * Who can see this agent: everyone in the workspace, or private to the person
 * who made it and the teammates they pick (its chat and routines too).
 */
export function PrivateSetting({ agent }: { agent: Agent }) {
  return (
    <SettingRow
      label="Who can see it"
      description={
        agent.isPrivate
          ? "Private. Only its maker and the people they picked can see it, its chat and its routines."
          : "Everyone in this workspace can see and use it."
      }
    >
      <PrivacyButton
        type="agent"
        id={agent.id}
        noun="agent"
        isPrivate={agent.isPrivate}
        onSaved={(privacy) => mergeAgentLocally(agent.id, { isPrivate: privacy.private })}
      />
    </SettingRow>
  );
}
