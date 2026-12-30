"use client";

import { Modal } from "@/components/ui/Modal";
import { DATA_APP_TARGETS } from "@/data/connectors/dataApps";
import type { Connector } from "@/types/connector";
import { SheetScriptSteps, WorkToolTargetPicker } from "./WorkToolNextStep";

type Props = { connector: Connector; connectionId: string; onClose: () => void; onSaved: () => void };

/** A connected app's own setup, opened again: the sheet's script, or the database or table it uses. */
export function WorkToolSetupModal({ connector, connectionId, onClose, onSaved }: Props) {
  if (connector.key === "google_sheets") {
    return (
      <Modal open onClose={onClose} title="Your sheet's script" description="Paste it again if you made a new sheet or the setup didn't finish.">
        <SheetScriptSteps connectionId={connectionId} onDone={onSaved} onClose={onClose} />
      </Modal>
    );
  }
  return (
    <Modal open onClose={onClose} title={`Change the ${DATA_APP_TARGETS[connector.key] ?? "target"}`}>
      <WorkToolTargetPicker connector={connector} connectionId={connectionId} onDone={onSaved} onClose={onClose} />
    </Modal>
  );
}
