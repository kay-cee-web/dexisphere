"use client";

import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/Input";

type Props = {
  title: string;
  note: string;
  submitLabel: string;
  busy: boolean;
  /** Shown as a "Skip" link when the details are optional. */
  onSkip?: () => void;
  onSubmit: (details: { name: string; email: string }) => void;
};

/** Name and email: before the chat (if the owner asks for it) or when the team should follow up. */
export function WidgetDetailsForm({ title, note, submitLabel, busy, onSkip, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (valid) onSubmit({ name: name.trim(), email: email.trim() });
  };

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sm">
      <div className="grid gap-0.5">
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="text-xs text-muted">{note}</p>
      </div>
      <Input aria-label="Your name" placeholder="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
      <Input aria-label="Your email" type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <div className="flex items-center gap-3">
        <button type="submit" disabled={!valid || busy} className="h-10 flex-1 rounded-xl bg-(--widget) text-sm font-medium text-on-brand disabled:opacity-50">
          {busy ? "One moment…" : submitLabel}
        </button>
        {onSkip && (
          <button type="button" onClick={onSkip} className="text-sm text-muted hover:text-ink">
            Skip
          </button>
        )}
      </div>
    </form>
  );
}
