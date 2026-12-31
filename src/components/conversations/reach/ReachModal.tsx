"use client";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Skeleton } from "@/components/ui/Skeleton";
import { WorkspaceConnectorFlows } from "@/components/plugins/ConnectorFlows";
import { REACH_KINDS } from "@/data/conversations";
import { useReach } from "@/hooks/useReach";
import type { ReachContact, ReachKind } from "@/types/conversations";
import { ReachFields } from "./ReachFields";
import { ReachSetup } from "./ReachSetup";

type Props = { contact: ReachContact; initial: ReachKind; onOpened?: (rowId: string) => void; onClose: () => void };

/**
 * One dialog for every way to reach someone. The tabs switch between call,
 * text, WhatsApp and email without losing what was typed; whatever the
 * workspace lacks for the picked way is offered in place, with its button.
 */
export function ReachModal({ contact, initial, onOpened, onClose }: Props) {
  const state = useReach(contact, initial, onOpened, onClose);
  const { options, kind, missing, ready, sending } = state;
  const look = REACH_KINDS.find((k) => k.value === kind) ?? REACH_KINDS[0];
  const who = contact.name || contact.email || contact.phone || "someone";
  const known = [contact.phone, contact.email].filter(Boolean).join(" · ");

  return (
    <Modal
      open
      onClose={onClose}
      title={`Contact ${who}`}
      description={known || "Type their number or address below."}
      footer={
        options.data && !missing ? (
          <>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button loading={sending} disabled={!ready} iconRight={<look.icon className="size-3.5" />} onClick={() => void state.send()}>
              {look.send}
            </Button>
          </>
        ) : undefined
      }
    >
      <WorkspaceConnectorFlows onChanged={options.reload}>
        <div className="grid gap-5">
          <SegmentedControl<ReachKind>
            label="How to reach them"
            value={kind}
            onChange={state.choose}
            className="w-full [&>button]:flex-1"
            options={REACH_KINDS.map((k) => ({ value: k.value, label: k.label, icon: <k.icon className="size-3.5" /> }))}
          />
          {options.status === "error" && !options.data ? (
            <p className="text-sm text-bad">{options.error}</p>
          ) : !options.data ? (
            <div className="grid gap-3">
              <Skeleton className="h-10 rounded-[10px]" />
              <Skeleton className="h-10 rounded-[10px]" />
              <Skeleton className="h-28 rounded-[10px]" />
            </div>
          ) : missing ? (
            <ReachSetup need={missing} options={options.data} />
          ) : (
            <ReachFields state={state} contact={contact} senders={options.data.senders} />
          )}
        </div>
      </WorkspaceConnectorFlows>
    </Modal>
  );
}
