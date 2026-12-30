"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { DATA_APP_TARGETS } from "@/data/connectors/dataApps";
import { modeOf } from "@/data/connectors/workTools";
import { extractApiError, fieldErrors } from "@/lib/api/errors";
import { connectWorkTool } from "@/services/workTools";
import type { Connections, Connector, ConnectorField } from "@/types/connector";
import type { WorkToolConnected, WorkToolEvent } from "@/types/workTool";
import { CredentialFields, initialValues, missingFields } from "./CredentialFields";
import { WorkToolWatchFields, defaultNotify, notifyChannelsIn } from "./WorkToolWatchFields";

type FormProps = {
  connector: Connector;
  onClose: () => void;
  onConnected: () => void;
  fields: ConnectorField[];
  events: WorkToolEvent[];
  connections: Connections | null;
  onNext: (result: WorkToolConnected) => void;
};

/** Laravel names a nested field `credentials.token`; the form knows it as `token`. */
const unnest = (errors: Record<string, string>) =>
  Object.fromEntries(Object.entries(errors).map(([key, value]) => [key.replace(/^credentials\./, ""), value]));

/** The key fields, and for a watcher or an app what it watches for and where it says so. */
export function WorkToolForm({ connector, fields, events, connections, onClose, onConnected, onNext }: FormProps) {
  const mode = modeOf(connector.key);
  const watching = mode !== "speak";
  const app = mode === "app";
  const channels = notifyChannelsIn(connections);
  const [values, setValues] = useState<Record<string, string>>(() => initialValues(fields));
  // An app watches for everything it can by default; a watcher for its first event.
  const [watch, setWatch] = useState<string[]>(() => (app ? events : events.slice(0, 1)).map((event) => event.value));
  const [notify, setNotify] = useState(() => defaultNotify(app));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState("");

  const set = (name: string, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: "" }));
    setFailure("");
  };

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const missing = missingFields(fields, values);
    if (Object.keys(missing).length) return setErrors(missing);

    setSaving(true);
    try {
      const credentials = Object.fromEntries(fields.map((f) => [f.name, values[f.name].trim()]));
      const setup = watching ? { credentials, watch, notifyChannel: notify } : { credentials };
      const result = await connectWorkTool(connector.key, setup, connector.name);
      toast.success(result.message);
      onConnected();
      // An app's setup goes on: a database or table to pick, or a script to paste.
      if (result.id && (result.script || DATA_APP_TARGETS[connector.key])) onNext(result);
      else onClose();
    } catch (err) {
      // The credentials are tried before they're saved, so a bad one lands here.
      // Its words go in the form as well as the toast, since the dialog can cover one.
      const message = extractApiError(err, `Could not connect ${connector.name}`);
      setErrors(unnest(fieldErrors(err)));
      setFailure(message);
      toast.error(message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <CredentialFields idPrefix={`work-${connector.key}`} fields={fields} values={values} errors={errors} onChange={set} />
      {watching && (
        <WorkToolWatchFields
          idPrefix={`work-${connector.key}`}
          events={events}
          watch={watch}
          onWatch={setWatch}
          channels={channels}
          notify={notify}
          onNotify={setNotify}
          app={app}
          error={errors.notify_channel}
        />
      )}
      {failure && <Alert>{failure}</Alert>}
      <p className="text-xs text-muted">
        {app
          ? "Agents add and update records here when you ask, and flows can start from anything new. Nothing is deleted."
          : watching
          ? "Read-only: agents report what changed, and never write anything back. The first check only marks where you are now, so you'll hear about what happens next rather than everything already waiting."
          : `Connecting posts a short test message to ${connector.name}, so you can see it works straight away.`}
      </p>
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={saving}>Connect {connector.name}</Button>
      </div>
    </form>
  );
}
