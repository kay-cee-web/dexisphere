"use client";

import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TRY_EXAMPLES } from "@/data/knowledge";
import { extractApiError } from "@/lib/api/errors";
import { searchKnowledge } from "@/services/knowledge";
import type { KnowledgePassage } from "@/types/knowledge";

/** Ask what a customer would ask and see the passages the agent would answer from. Free: no AI runs. */
export function TryQuestion({ agentId, agentName }: { agentId: string; agentName: string }) {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ passages: KnowledgePassage[]; note: string } | null>(null);
  const [error, setError] = useState("");

  async function run(text: string) {
    if (!text.trim()) return;
    setQuery(text);
    setBusy(true);
    setError("");
    try {
      setResult(await searchKnowledge(agentId, text.trim()));
    } catch (err) {
      setError(extractApiError(err, "Could not search"));
    }
    setBusy(false);
  }

  const submit = (event: FormEvent) => (event.preventDefault(), void run(query));

  return (
    <section className="grid gap-3 rounded-2xl border border-line bg-surface p-4" aria-labelledby="knowledge-try">
      <div className="grid gap-0.5">
        <h3 id="knowledge-try" className="font-sans text-base font-semibold tracking-normal">Try a question</h3>
        <p className="text-sm text-muted">See what {agentName} would find before it answers. This costs no tokens.</p>
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <Input className="flex-1" aria-label="Question" placeholder="What does a deep tissue massage cost?" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Button type="submit" loading={busy} icon={<Search className="size-4" />}>Search</Button>
      </form>
      {!result && !error && (
        <div className="flex flex-wrap gap-2">
          {TRY_EXAMPLES.map((q) => (
            <button key={q} type="button" onClick={() => void run(q)} className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:bg-raised hover:text-ink">
              {q}
            </button>
          ))}
        </div>
      )}
      {error && <p className="text-sm text-bad">{error}</p>}
      {result && (
        result.passages.length === 0 ? (
          <p className="rounded-xl bg-raised px-3 py-2.5 text-sm text-muted">{result.note || "Nothing found."}</p>
        ) : (
          <ol className="grid gap-2">
            {result.passages.slice(0, 3).map((p, i) => (
              <li key={i} className="grid gap-1 rounded-xl border border-line bg-raised/40 p-3">
                <p className="text-xs font-medium text-accent">{p.source}{p.page ? ` · ${p.page.replace(/^https?:\/\//, "")}` : ""}</p>
                <p className="line-clamp-4 whitespace-pre-line text-sm text-ink">{p.text}</p>
              </li>
            ))}
          </ol>
        )
      )}
    </section>
  );
}
