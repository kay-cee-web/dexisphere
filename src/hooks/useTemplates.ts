"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { createTemplate, deleteTemplate, fetchTemplates } from "@/services/whatsapp";
import type { TemplateInput } from "@/types/whatsapp";

/** The WhatsApp templates on an agent's number: listed (ones waiting on Meta re-read by the server), made and deleted. */
export function useTemplates(agentId: string) {
  const list = useAsync(() => fetchTemplates(agentId), [agentId], "Could not load the templates");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { reload } = list;

  const create = useCallback(
    async (input: TemplateInput) => {
      setSaving(true);
      setError("");
      try {
        const out = await createTemplate(agentId, input);
        toast.success(out.message || "Sent to WhatsApp for approval.");
        reload();
        return true;
      } catch (err) {
        setError(extractApiError(err, "Could not create the template"));
        return false;
      } finally {
        setSaving(false);
      }
    },
    [agentId, reload],
  );

  const remove = useCallback(
    async (id: string) => {
      try {
        toast.success(await deleteTemplate(agentId, id));
        reload();
        return true;
      } catch (err) {
        toast.error(extractApiError(err, "Could not delete the template"));
        return false;
      }
    },
    [agentId, reload],
  );

  return { list, saving, error, setError, create, remove };
}
