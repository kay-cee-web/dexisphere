"use client";

import { useState } from "react";
import { Globe2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Modal } from "@/components/ui/Modal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Spinner } from "@/components/ui/Spinner";
import { useAsync } from "@/hooks/useAsync";
import { useAuth } from "@/hooks/useAuth";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { extractApiError } from "@/lib/api/errors";
import { fetchPrivacy, savePrivacy } from "@/services/privacy";
import { fetchMembers } from "@/services/workspaceMembers";
import type { Privacy, PrivateItemType } from "@/types/workspace";

type Props = { open: boolean; onClose: () => void; type: PrivateItemType; id: string; noun: string; onSaved?: (privacy: Privacy) => void };

/**
 * "Who can see this": everyone in the workspace, or private — only you and the
 * teammates you tick, nobody else, admins and the owner included. Only the
 * person who made it can change it; anyone else sees who it's shared with.
 */
export function PrivacyDialog(props: Props) {
  return props.open ? <PrivacyForm {...props} /> : null;
}

function PrivacyForm({ onClose, type, id, noun, onSaved }: Props) {
  const { user } = useAuth();
  const { current } = useWorkspaces();
  const me = String(user?.id ?? "");
  const data = useAsync(async () => {
    const [privacy, members] = await Promise.all([fetchPrivacy(type, id), current ? fetchMembers(current.id) : null]);
    return { privacy, people: (members?.members ?? []).filter((m) => m.userId !== me) };
  }, [type, id, current?.id, me], "Could not load who can see this");
  const [mode, setMode] = useState<"everyone" | "private" | null>(null);
  const [picked, setPicked] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const privacy = data.data?.privacy;
  const chosenMode = mode ?? (privacy?.private ? "private" : "everyone");
  const chosen = picked ?? privacy?.people.map((p) => p.id) ?? [];
  const canManage = Boolean(privacy?.canManage);

  async function save() {
    setSaving(true);
    setError("");
    try {
      const result = await savePrivacy(type, id, { private: chosenMode === "private", userIds: chosenMode === "private" ? chosen : [] });
      toast.success(result.message);
      onSaved?.(result.privacy);
      onClose();
    } catch (err) {
      setError(extractApiError(err, "Could not save who can see this"));
      setSaving(false);
    }
  }

  const toggle = (userId: string) => setPicked(chosen.includes(userId) ? chosen.filter((v) => v !== userId) : [...chosen, userId]);

  return (
    <Modal open onClose={onClose} size="sm" title="Who can see this" description={`Choose who in ${current?.name ?? "the workspace"} sees this ${noun}.`}>
      {data.status === "loading" ? (
        <div className="grid place-items-center py-8">
          <Spinner className="size-5 text-muted" label="Loading" />
        </div>
      ) : data.status === "error" ? (
        <Alert>{data.error}</Alert>
      ) : (
        <div className="grid gap-4">
          {error && <Alert>{error}</Alert>}
          <SegmentedControl
            label="Who can see it"
            value={chosenMode}
            onChange={(v) => canManage && setMode(v)}
            options={[
              { value: "everyone", label: "Everyone", icon: <Globe2 className="size-4" /> },
              { value: "private", label: "Private", icon: <Lock className="size-4" /> },
            ]}
            className="w-full [&>button]:flex-1"
          />
          <p className="text-xs text-muted">
            {chosenMode === "everyone"
              ? `Everyone in the workspace can see and use this ${noun}.`
              : `Only you${chosen.length ? " and the people ticked below" : ""} can see it. Nobody else, admins and the owner included.`}
          </p>
          {chosenMode === "private" && (
            <div className="grid max-h-56 gap-2 overflow-y-auto rounded-xl border border-line p-3">
              {data.data?.people.length ? (
                data.data.people.map((person) => (
                  <Checkbox
                    key={person.userId}
                    id={`share-${person.userId}`}
                    label={`${person.name} · ${person.email}`}
                    checked={chosen.includes(person.userId)}
                    disabled={!canManage}
                    onChange={() => toggle(person.userId)}
                  />
                ))
              ) : (
                <p className="text-xs text-muted">Nobody else is in this workspace yet.</p>
              )}
            </div>
          )}
          {!canManage && <p className="text-xs text-muted">Only the person who made it can change who sees it.</p>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose}>
              {canManage ? "Cancel" : "Close"}
            </Button>
            {canManage && (
              <Button loading={saving} onClick={() => void save()}>
                Save
              </Button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
