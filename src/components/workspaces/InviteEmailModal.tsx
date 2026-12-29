"use client";

import { useState, type FormEvent } from "react";
import { Link2 } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { TextField } from "@/components/ui/TextField";
import { extractApiError, fieldErrors } from "@/lib/api/errors";
import { inviteByEmail } from "@/services/workspaceMembers";
import type { InviteRole } from "@/types/workspace";
import { RolePicker } from "./RolePicker";

type Props = { open: boolean; workspaceId: string; workspaceName: string; onClose: () => void; onInvited: () => void; onUseLink: () => void };

/** Invite one person by email. The email's link opens only for that address. */
export function InviteEmailModal({ open, workspaceId, workspaceName, onClose, onInvited, onUseLink }: Props) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InviteRole>("editor");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!email.trim()) return setError("Enter their email address.");
    setSending(true);
    setError("");
    try {
      toast.success(await inviteByEmail(workspaceId, email, role));
      setEmail("");
      onInvited();
      onClose();
    } catch (err) {
      setError(fieldErrors(err).email ?? extractApiError(err, "Could not send the invite"));
    }
    setSending(false);
  }

  return (
    <Modal open={open} onClose={onClose} size="sm" title="Invite people" description={`They'll join ${workspaceName}.`}>
      <form onSubmit={submit} className="grid gap-4" noValidate>
        {error && <Alert>{error}</Alert>}
        <TextField
          id="invite-email"
          type="email"
          label="Email"
          placeholder="teammate@company.com"
          autoComplete="off"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError("");
          }}
        />
        <RolePicker value={role} onChange={setRole} />
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button type="button" onClick={onUseLink} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
            <Link2 className="size-3.5" /> Invite with a link
          </button>
          <Button type="submit" loading={sending}>
            Send invite
          </Button>
        </div>
      </form>
    </Modal>
  );
}
