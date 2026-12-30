"use client";

import { Button } from "@/components/ui/Button";
import { DATA_APP_TARGETS } from "@/data/connectors/dataApps";
import { modeOf } from "@/data/connectors/workTools";
import type { Connector } from "@/types/connector";
import { useConnectorFlows } from "./ConnectorFlows";

/**
 * A connected work tool or app. A watcher offers "Check now" — the same look as
 * `check_work_tool` in chat, which deliberately doesn't move the cursor. An app
 * also offers its own setup: the database or table it uses, or (Google Sheets)
 * the script again. A sheet pushes its rows by itself, so it has no Check now.
 */
export function WorkToolActions({ connector }: { connector: Connector }) {
  const flows = useConnectorFlows();
  if (!flows) return null;
  const state = flows.connections?.state[connector.key];
  const broken = state?.status === "attention";
  const mode = modeOf(connector.key);
  const sheet = connector.key === "google_sheets";
  const target = DATA_APP_TARGETS[connector.key];
  const busy = flows.pending === connector.key;

  // An app that needs its setup finished: that's the fix, not a new key.
  const setupLabel = sheet ? (broken ? "Finish setup" : "Script") : target ? (broken ? `Pick a ${target}` : `Change ${target}`) : "";

  return (
    <>
      {mode === "app" && setupLabel && (
        <Button size="sm" variant={broken ? "primary" : "secondary"} onClick={() => flows.setUp(connector)}>
          {setupLabel}
        </Button>
      )}
      {broken && !setupLabel ? (
        <Button size="sm" loading={busy} onClick={() => flows.connect(connector)}>
          Reconnect
        </Button>
      ) : (
        mode !== "speak" && !sheet && !broken && (
          <Button variant="secondary" size="sm" loading={busy} onClick={() => flows.check(connector)}>
            Check now
          </Button>
        )
      )}
      <Button variant={broken ? "ghost" : "secondary"} size="sm" onClick={() => flows.disconnect(connector)}>
        Disconnect
      </Button>
    </>
  );
}
