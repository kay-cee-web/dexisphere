"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { DATA_APP_TARGETS } from "@/data/connectors/dataApps";
import { eventsFor } from "@/data/connectors/workTools";
import { useAsync } from "@/hooks/useAsync";
import { fetchWorkToolProviders } from "@/services/workTools";
import type { Connector } from "@/types/connector";
import type { WorkToolConnected } from "@/types/workTool";
import { useConnectorFlows } from "./ConnectorFlows";
import { WorkToolForm } from "./WorkToolForm";
import { SheetScriptSteps, WorkToolTargetPicker } from "./WorkToolNextStep";

type Props = { connector: Connector; onClose: () => void; onConnected: () => void };
/**
 * A work tool's key form, built from GET /work-tools/providers, or the
 * connector's own fields if that fails. A watcher also picks what it reports and
 * where, because the backend refuses to save one with nowhere to report.
 */
export function WorkToolConnectModal(props: Props) {
  const { connector, onClose, onConnected } = props;
  const [next, setNext] = useState<WorkToolConnected | null>(null);
  const flows = useConnectorFlows();
  const providers = useAsync(fetchWorkToolProviders, [], "Could not load the work tools");
  const provider = providers.data?.find((p) => p.key === connector.key);
  const fields = provider?.fields.length ? provider.fields : connector.fields ?? [];
  const events = provider?.events.length ? provider.events : eventsFor(connector.key);

  if (next) {
    const sheet = Boolean(next.script);
    return (
      <Modal
        open
        onClose={onClose}
        title={sheet ? "Add the script to your sheet" : `Pick a ${DATA_APP_TARGETS[connector.key]}`}
        description={sheet ? "It sends new rows to Dexisphere and lets agents add rows. About a minute." : undefined}
      >
        {sheet ? (
          <SheetScriptSteps connectionId={next.id} script={next.script} onDone={onConnected} onClose={onClose} />
        ) : (
          <WorkToolTargetPicker connector={connector} connectionId={next.id} targets={next.targets} onDone={onConnected} onClose={onClose} />
        )}
      </Modal>
    );
  }

  return (
    <Modal open onClose={onClose} title={`Connect ${connector.name}`} description={provider?.help || connector.description}>
      {providers.status === "loading" ? (
        <div className="grid gap-3" aria-busy>
          <Skeleton className="h-4 w-24 rounded" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      ) : (
        // Keyed on the field list, so the form starts fresh with the fields it will send.
        <WorkToolForm
          key={fields.map((f) => f.name).join()}
          {...props}
          fields={fields}
          events={events}
          connections={flows?.connections ?? null}
          onNext={setNext}
        />
      )}
    </Modal>
  );
}
