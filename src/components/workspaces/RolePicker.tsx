"use client";

import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { INVITE_ROLES, ROLE_HELP, ROLE_LABEL } from "@/data/workspaces";
import type { InviteRole } from "@/types/workspace";

/** Editor, Viewer or Admin, with a line on what the picked one can do. */
export function RolePicker({ value, onChange }: { value: InviteRole; onChange: (role: InviteRole) => void }) {
  return (
    <div className="grid gap-1.5">
      <p className="text-sm font-medium text-ink">Role</p>
      <SegmentedControl
        label="Role"
        value={value}
        onChange={onChange}
        options={INVITE_ROLES.map((role) => ({ value: role, label: ROLE_LABEL[role] }))}
        className="w-full [&>button]:flex-1"
      />
      <p className="text-xs text-muted">{ROLE_HELP[value]}.</p>
    </div>
  );
}
