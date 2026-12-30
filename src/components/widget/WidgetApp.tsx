"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useAsync } from "@/hooks/useAsync";
import { useWidgetChat } from "@/hooks/useWidgetChat";
import { hostOrigin, tellParent } from "@/lib/websiteChat/visitor";
import { fetchWidgetConfig } from "@/services/widget";
import { WidgetLauncher } from "./WidgetLauncher";
import { WidgetPanel } from "./WidgetPanel";

type Props = { widgetKey: string; pageUrl: string; preview: boolean };

/**
 * What runs inside the iframe on the owner's site: the launcher, and the chat
 * once it's opened. The loader script (`/widget.js`) sizes the iframe from
 * the messages `tellParent` sends. A widget that is off, or not allowed on
 * this site, draws nothing.
 */
export function WidgetApp({ widgetKey, pageUrl, preview }: Props) {
  const config = useAsync(() => fetchWidgetConfig(widgetKey, hostOrigin(), preview), [widgetKey, preview], "This chat is not available");
  const chat = useWidgetChat(widgetKey, pageUrl, preview);
  const [open, setOpen] = useState(preview);

  useEffect(() => {
    if (config.data) tellParent(open, config.data.position);
  }, [open, config.data]);

  if (!config.data) return null;

  const style = { "--widget": config.data.color } as CSSProperties;

  return (
    <div style={style} className="flex h-dvh flex-col justify-end">
      {open ? (
        <div className="h-full">
          <WidgetPanel config={config.data} chat={chat} onClose={() => setOpen(false)} />
        </div>
      ) : (
        <WidgetLauncher config={config.data} onOpen={() => setOpen(true)} />
      )}
    </div>
  );
}
