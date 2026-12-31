import { Skeleton } from "@/components/ui/Skeleton";

type Props = { kind?: "chat" | "email" | "call" };

/**
 * The reading pane while a conversation opens: the same header, body and
 * reply area as the real thing, shimmering, so picking another conversation
 * never shows the last one or an empty box.
 */
export function PaneSkeleton({ kind = "chat" }: Props) {
  return (
    <div role="status" aria-label="Opening the conversation" className="flex min-h-0 flex-1 flex-col">
      <div className="grid gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <Skeleton className="size-11 rounded-full" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-64 max-w-full" />
          </div>
          <Skeleton className="hidden h-8 w-48 rounded-lg sm:block" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-3 w-72 max-w-[60%]" />
        </div>
      </div>

      <div className="grid min-h-0 flex-1 content-start gap-4 overflow-hidden p-5">
        {kind === "email" ? <EmailBody /> : kind === "call" ? <CallBody /> : <ChatBody />}
      </div>

      {kind !== "call" && (
        <div className="grid gap-2 border-t border-line p-5">
          <Skeleton className="h-24 rounded-xl" />
          <div className="flex justify-end"><Skeleton className="h-9 w-24 rounded-lg" /></div>
        </div>
      )}
    </div>
  );
}

function ChatBody() {
  const rows = [
    { side: "start", w: "w-[58%]", h: "h-14" },
    { side: "end", w: "w-[46%]", h: "h-10" },
    { side: "start", w: "w-[64%]", h: "h-20" },
    { side: "end", w: "w-[38%]", h: "h-10" },
    { side: "start", w: "w-[52%]", h: "h-14" },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} className={r.side === "end" ? "flex justify-end" : "flex"}>
          <Skeleton className={`${r.w} ${r.h} rounded-2xl`} />
        </div>
      ))}
    </>
  );
}

function EmailBody() {
  return (
    <>
      <Skeleton className="h-12 rounded-xl" />
      <div className="grid gap-3 rounded-xl border border-line p-4">
        <div className="flex justify-between gap-4"><Skeleton className="h-4 w-56" /><Skeleton className="h-3 w-24" /></div>
        <Skeleton className="h-3 w-80 max-w-full" />
        <Skeleton className="mt-2 h-40 rounded-lg" />
        <Skeleton className="h-3 w-[90%]" />
        <Skeleton className="h-3 w-[75%]" />
      </div>
    </>
  );
}

function CallBody() {
  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        <Skeleton className="h-16 rounded-xl" />
        <Skeleton className="h-16 rounded-xl" />
        <Skeleton className="h-16 rounded-xl" />
      </div>
      <Skeleton className="h-24 rounded-xl" />
      <ChatBody />
    </>
  );
}
