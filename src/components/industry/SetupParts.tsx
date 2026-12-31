"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { SETUP_PARTS } from "@/data/industries";
import type { SetupPart } from "@/types/industry";

type Props = { value: SetupPart[]; onChange: (parts: SetupPart[]) => void; newAgent: boolean };

/** What the click sets up; everything is ticked, and a new agent always gets its brief. */
export function SetupParts({ value, onChange, newAgent }: Props) {
  const toggle = (id: SetupPart, on: boolean) => onChange(on ? [...value, id] : value.filter((p) => p !== id));

  return (
    <fieldset className="grid gap-2.5 rounded-xl border border-line bg-raised/40 p-4">
      <legend className="px-1 text-sm font-medium text-ink">What to set up</legend>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {SETUP_PARTS.map((p) => (
          <Checkbox key={p.id} id={`setup-part-${p.id}`} checked={value.includes(p.id) || (newAgent && p.id === "agent")}
            disabled={newAgent && p.id === "agent"} onChange={(e) => toggle(p.id, e.target.checked)}
            label={<span className="grid gap-0.5"><span className="font-medium text-ink">{p.label}</span><span className="text-xs">{p.detail}</span></span>} />
        ))}
      </div>
    </fieldset>
  );
}
