"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TextField } from "@/components/ui/TextField";
import { extractApiError, fieldErrors } from "@/lib/api/errors";
import { switchWorkspace } from "@/lib/workspaces/current";
import { createWorkspace } from "@/services/workspaces";

/** Names a new, empty workspace and opens it. */
export function CreateWorkspaceModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = name.trim();
    if (value.length < 2) return setError("Give it a name of at least 2 characters.");
    setSaving(true);
    setError("");
    try {
      const { workspace, message } = await createWorkspace(value);
      toast.success(message);
      switchWorkspace(workspace.id);
    } catch (err) {
      const text = fieldErrors(err).name ?? extractApiError(err, "Could not create the workspace");
      setError(text);
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title="New workspace"
      description="A separate place with its own agents, customers, connections and members. Its work uses your tokens and plan."
    >
      <form onSubmit={submit} className="grid gap-4" noValidate>
        {error && <Alert tone="bad">{error}</Alert>}
        <TextField
          id="workspace-name"
          label="Name"
          placeholder="e.g. Acme Marketing"
          autoComplete="off"
          maxLength={120}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Create workspace
          </Button>
        </div>
      </form>
    </Modal>
  );
}
