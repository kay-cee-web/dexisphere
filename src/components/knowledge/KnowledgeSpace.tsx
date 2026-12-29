import { HardDrive } from "lucide-react";
import Link from "next/link";
import { Meter } from "@/components/ui/Meter";
import { Skeleton } from "@/components/ui/Skeleton";
import { ALLOCATION_HREF } from "@/data/workspaces";
import { PLAN_HREF } from "@/lib/plans/plan";
import type { KnowledgeUsage } from "@/types/knowledge";

/** Space used in this workspace, out of what it has. A bar only when there is a real limit. */
export function KnowledgeSpace({ usage, loading }: { usage: KnowledgeUsage | null; loading: boolean }) {
  if (loading && !usage) return <Skeleton className="h-16 w-full rounded-2xl sm:w-72" />;
  if (!usage) return null;
  const limitBytes = (usage.limitMb ?? 0) * 1048576;

  return (
    <div className="grid w-full gap-2 rounded-2xl border border-line bg-surface p-3.5 sm:w-72">
      <div className="flex items-center gap-2 text-sm">
        <HardDrive className="size-4 text-muted" aria-hidden />
        <span className="font-medium text-ink">Knowledge space</span>
        <span className="ml-auto font-mono text-xs text-muted">
          {usage.unlimited ? `${usage.used} · unlimited` : `${usage.used} of ${usage.limitMb} MB`}
        </span>
      </div>
      {!usage.unlimited && (
        <>
          <Meter value={usage.usedBytes} max={Math.max(1, limitBytes)} label="Knowledge space used" tone={usage.full ? "bad" : "accent"} />
          {usage.full && (
            <p className="text-xs text-bad">
              Full. Remove a source, <Link href={ALLOCATION_HREF} className="underline">move space here</Link> or{" "}
              <Link href={PLAN_HREF} className="underline">upgrade</Link>.
            </p>
          )}
        </>
      )}
    </div>
  );
}
