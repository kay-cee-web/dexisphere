"use client";

import { Check, Copy } from "lucide-react";
import { Spinner } from "@/components/ui/Spinner";
import { useClipboard } from "@/hooks/useClipboard";

type Props = { number: string; code: string; open: boolean };

/**
 * What to do in the Facebook window, and Meta's code the moment it reaches
 * the number: the customer never needs the SIM, because the number lives in
 * Dexisphere and its texts come here.
 */
export function SignupSteps({ number, code, open }: Props) {
  const { copied, copy } = useClipboard();

  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
      <ol className="grid gap-2.5 text-sm text-muted">
        {[
          "Sign in with Facebook, then choose your business or create one.",
          `When asked for a phone number, pick “Add a new number”, type ${number} and choose Text message for the code.`,
          "The code appears here. Type it in the Facebook window and finish.",
        ].map((step, i) => (
          <li key={i} className="flex gap-2.5">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent-soft font-mono text-[11px] font-semibold text-accent">{i + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      {open && (
        <div aria-live="polite" className="grid min-w-52 content-center justify-items-center gap-2 rounded-xl border border-line bg-raised/60 px-5 py-4 text-center">
          {code ? (
            <>
              <span className="text-xs text-muted">WhatsApp&apos;s code</span>
              <span className="font-mono text-3xl font-semibold tracking-[0.2em] text-ink">{code}</span>
              <button type="button" onClick={() => void copy(code.replace(/\D/g, ""))} className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline">
                {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                {copied ? "Copied" : "Copy code"}
              </button>
            </>
          ) : (
            <>
              <Spinner className="size-5 text-accent" label="Waiting for the code" />
              <span className="text-xs text-muted">Waiting for WhatsApp&apos;s code…</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
