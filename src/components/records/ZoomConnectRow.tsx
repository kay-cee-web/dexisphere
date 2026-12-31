"use client";

import Image from "next/image";
import { ConnectorActions } from "@/components/plugins/ConnectorActions";
import { CONNECTORS_BY_KEY } from "@/data/connectors";

/** Under a Zoom booking with Zoom not connected: sign in here and the meeting is made for you, or paste a link. */
export function ZoomConnectRow() {
  const zoom = CONNECTORS_BY_KEY.zoom;
  if (!zoom) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-raised/40 p-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-paper">
        <Image src="/logos/zoom.svg" alt="" width={22} height={22} />
      </span>
      <p className="min-w-0 flex-1 text-sm text-muted">
        <span className="font-medium text-ink">Connect Zoom</span> and a meeting is made on your account for every Zoom booking — or paste a link above.
      </p>
      <ConnectorActions connector={zoom} compact />
    </div>
  );
}
