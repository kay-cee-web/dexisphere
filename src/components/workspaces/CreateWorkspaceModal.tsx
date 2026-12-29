"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { TextField } from "@/components/ui/TextField";
import { extractApiError, fieldErrors } from "@/lib/api/errors";
import { reloadInto } from "@/lib/workspaces/current";
import { createWorkspace } from "@/services/workspaces";

/**
 * Names a new, empty workspace and opens it. Every limit starts at 0 there
 * (anything unlimited on the plan stays unlimited); the owner moves some in
 * from the main workspace on Settings › Allocation.
 */
export function CreateWorkspaceModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = name.trim();
    if (value.length < 2) return setError("Give it a name of at least 2 characters.");
    setSaving(true);
    setError("");
    try {
      const { message } = await createWorkspace(value, description.trim());
      toast.success(message);
      // The server already made it the active workspace.
      reloadInto("/settings?section=allocation");
    } catch (err) {
      const fields = fieldErrors(err);
      setError(fields.name ?? fields.description ?? extractApiError(err, "Could not create the workspace"));
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title="New workspace"
      description="A separate place with its own agents, customers, connections and members, for a team, a client or a brand."
    >
      <form onSubmit={submit} className="grid gap-4" noValidate>
        {error && <Alert>{error}</Alert>}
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
        <Field id="workspace-description" label="Description" hint="Optional. What it's for.">
          <Textarea
            id="workspace-description"
            rows={2}
            maxLength={500}
            placeholder="e.g. Customer sourcing and outreach for Acme"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
        <p className="text-xs text-muted">
          It starts with no tokens, emails or seats of its own. You&apos;ll move some in from your main workspace next.
        </p>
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
