"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { extractApiError } from "@/lib/api/errors";
import { formatCount, sanitizeAmount } from "@/lib/workspaces/limits";
import { moveAllocation } from "@/services/workspaces";
import type { LimitKey, UsageLimit } from "@/types/workspace";

type Direction = "in" | "back";

type Props = {
  workspaceId: string;
  workspaceName: string;
  mainName: string;
  resource: LimitKey;
  title: string;
  /** The picked limit here and in the main workspace, for the "unused" hint. */
  here: UsageLimit | undefined;
  main: UsageLimit | undefined;
  onMoved: () => void;
};

/** Move part of the picked limit in from the main workspace, or give it back. Only the unused part moves. */
export function AllocationMover({ workspaceId, workspaceName, mainName, resource, title, here, main, onMoved }: Props) {
  const [direction, setDirection] = useState<Direction>("in");
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const amount = Number(value);
  const source = direction === "in" ? main : here;
  const unused = source?.unused ?? null;
  const unlimited = Boolean(here?.unlimited);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!amount || saving) return;
    setSaving(true);
    try {
      const { message } = await moveAllocation(workspaceId, resource, direction === "in" ? amount : -amount);
      toast.success(message);
      setValue("");
      onMoved();
    } catch (err) {
      toast.error(extractApiError(err, "Could not move this limit"));
    }
    setSaving(false);
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-[14px] border border-line bg-surface p-4 sm:p-5">
      <div className="grid gap-1">
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="text-sm text-muted">
          {unlimited
            ? "Unlimited on your plan, in every workspace. Nothing to move."
            : unused === null
              ? " "
              : `${formatCount(unused)} unused in ${direction === "in" ? mainName : workspaceName}.`}
        </p>
      </div>
      {!unlimited && (
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            label="Direction"
            value={direction}
            onChange={setDirection}
            options={[
              { value: "in", label: "Move here" },
              { value: "back", label: "Give back" },
            ]}
          />
          <Input
            aria-label="Amount to move"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Amount"
            value={value}
            onChange={(event) => setValue(sanitizeAmount(event.target.value))}
            className="h-10 w-36 font-mono"
          />
          <Button type="submit" size="sm" loading={saving} disabled={!amount}>
            {direction === "in" ? "Move here" : "Give back"}
          </Button>
        </div>
      )}
    </form>
  );
}
