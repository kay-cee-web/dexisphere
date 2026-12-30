"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyField } from "@/components/ui/CopyField";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { DATA_APP_TARGETS } from "@/data/connectors/dataApps";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { fetchSheetScript, fetchWorkToolTargets, setWorkToolTarget } from "@/services/workTools";
import type { Connector } from "@/types/connector";
import type { WorkToolTarget } from "@/types/workTool";

type Props = { connector: Connector; connectionId: string; onDone: () => void; onClose: () => void };

/** Pick the Notion database or Airtable table an app writes into and watches. */
export function WorkToolTargetPicker({ connector, connectionId, targets: given, onDone, onClose }: Props & { targets?: WorkToolTarget[] }) {
  const word = DATA_APP_TARGETS[connector.key] ?? "target";
  const read = useAsync(
    () => (given?.length ? Promise.resolve({ targets: given, current: "" }) : fetchWorkToolTargets(connectionId, connector.name)),
    [connectionId], `Could not read ${connector.name}`,
  );
  const [picked, setPicked] = useState("");
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState("");
  const targets = read.data?.targets ?? [];
  const value = picked || read.data?.current || targets[0]?.id || "";

  async function save() {
    const target = targets.find((t) => t.id === value);
    if (!target) return;
    setSaving(true);
    try {
      await setWorkToolTarget(connectionId, target, connector.name);
      toast.success(`${connector.name} now uses ${target.name}.`);
      onDone();
      onClose();
    } catch (err) {
      setFailure(extractApiError(err, `Could not save the ${word}`));
      setSaving(false);
    }
  }

  if (read.status === "loading") return <Skeleton className="h-10 w-full rounded-lg" />;
  if (!targets.length) {
    return (
      <div className="grid gap-4">
        <Alert>{read.error || `${connector.name} can't see any ${word} yet. Share one with the integration, then try again.`}</Alert>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Later</Button>
          <Button onClick={read.reload} loading={read.refreshing}>Look again</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="grid gap-4">
      <Field id="work-target" label={`Which ${word}?`} hint="Agents write here, and new entries in it can start flows.">
        <Select id="work-target" value={value} onChange={(e) => setPicked(e.target.value)}>
          {targets.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </Select>
      </Field>
      {failure && <Alert>{failure}</Alert>}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Later</Button>
        <Button onClick={() => void save()} loading={saving}>Use this {word}</Button>
      </div>
    </div>
  );
}

const STEPS = [
  "Open the sheet, then Extensions → Apps Script.",
  "Delete what's there, paste the script below and save.",
  "Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone. Deploy and allow access.",
  "Back in the editor, pick setup in the function list and click Run.",
];

/** Google Sheets: the script that sends new rows and takes writes, with the steps to install it. */
export function SheetScriptSteps({ connectionId, script: given, onDone, onClose }: Omit<Props, "connector"> & { script?: string }) {
  const read = useAsync(() => (given ? Promise.resolve(given) : fetchSheetScript(connectionId)), [connectionId], "Could not load the script");
  return (
    <div className="grid gap-4">
      <ol className="grid list-decimal gap-1.5 pl-5 text-sm text-ink">
        {STEPS.map((step) => <li key={step}>{step}</li>)}
      </ol>
      {read.data ? <CopyField label="Script" value={read.data} variant="block" /> : read.status === "loading"
        ? <Skeleton className="h-40 w-full rounded-xl" /> : <Alert>{read.error}</Alert>}
      <p className="text-xs text-muted">
        New rows reach Dexisphere within five minutes. The script only touches this one sheet, so Dexisphere never asks for your Drive.
      </p>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Later</Button>
        <Button onClick={() => { onDone(); onClose(); }}>I&apos;ve run setup</Button>
      </div>
    </div>
  );
}
