"use client";

import { Languages } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { NOTETAKER_LANGUAGES, rememberNotetakerLanguage } from "@/data/notetakerLanguages";

type Props = { id: string; value: string; onChange: (code: string) => void; compact?: boolean };

/** "Language spoken in the call": what Ebunode's notetaker listens for, and what the notes are written in. */
export function NotetakerLanguage({ id, value, onChange, compact }: Props) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="flex items-center gap-1.5 text-sm font-medium text-ink">
        <Languages aria-hidden className="size-4 text-muted" /> Language spoken in the call
      </label>
      <Select
        id={id}
        value={value}
        onChange={(e) => {
          rememberNotetakerLanguage(e.target.value);
          onChange(e.target.value);
        }}
      >
        {NOTETAKER_LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>{l.name}</option>
        ))}
      </Select>
      {!compact && (
        <p className="text-xs text-muted">
          {value === "auto"
            ? "It works the language out itself. Pick one if you know it — names and words come out more accurately."
            : "It listens for this language and writes the notes in it. Your choice is remembered."}
        </p>
      )}
    </div>
  );
}
