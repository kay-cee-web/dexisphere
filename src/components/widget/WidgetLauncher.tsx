import { MessageCircle } from "lucide-react";
import type { WidgetConfig } from "@/types/websiteChat";

/** The closed widget: the owner's colour, a chat mark and, if set, their short label. */
export function WidgetLauncher({ config, onOpen }: { config: WidgetConfig; onOpen: () => void }) {
  return (
    <div className={config.position === "left" ? "flex justify-start p-3" : "flex justify-end p-3"}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={config.launcherText || `Chat with ${config.title}`}
        className="flex h-14 items-center gap-2.5 rounded-full bg-(--widget) pl-4 pr-5 text-sm font-medium text-on-brand shadow-lg ring-1 ring-line transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <MessageCircle className="size-6" aria-hidden />
        {config.launcherText && <span className="max-w-48 truncate">{config.launcherText}</span>}
      </button>
    </div>
  );
}
