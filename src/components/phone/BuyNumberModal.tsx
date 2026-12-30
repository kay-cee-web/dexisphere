"use client";

import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useAsync } from "@/hooks/useAsync";
import { extractApiError } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { buyNumber, fetchCountries, searchNumbers } from "@/services/phone";
import type { NumberSearch, PhoneSettings } from "@/types/phone";

type Props = { agentId: string; tokensPerMinute: number; onBought: (settings: PhoneSettings) => void; onClose: () => void };

const usd = (tokens: number) => `US$${(tokens / 4000).toFixed(2)}`;

/** Pick a country and area code, pick a number, buy it: the first month is charged and the agent answers it at once. */
export function BuyNumberModal({ agentId, tokensPerMinute, onBought, onClose }: Props) {
  const countries = useAsync(fetchCountries, [], "Could not load the countries");
  const [country, setCountry] = useState("US");
  const [area, setArea] = useState("");
  const [found, setFound] = useState<NumberSearch | null>(null);
  const [picked, setPicked] = useState("");
  const [busy, setBusy] = useState<"" | "search" | "buy">("");
  const [failure, setFailure] = useState("");

  async function search(e?: FormEvent) {
    e?.preventDefault();
    setBusy("search");
    setFailure("");
    setPicked("");
    try {
      const result = await searchNumbers(country, area.trim());
      setFound(result);
      if (!result.numbers.length) setFailure("No numbers match. Try another area code, or leave it empty.");
    } catch (err) {
      setFound(null);
      setFailure(extractApiError(err, "Could not search numbers"));
    } finally {
      setBusy("");
    }
  }

  async function buy() {
    setBusy("buy");
    setFailure("");
    try {
      const out = await buyNumber(agentId, picked, country);
      toast.success(out.message);
      onBought(out.settings);
      onClose();
    } catch (err) {
      setFailure(extractApiError(err, "Could not buy the number"));
      setBusy("");
    }
  }

  return (
    <Modal open onClose={onClose} title="Buy a phone number" description="The agent answers it straight away. Rent and calls are paid in tokens, so there's nothing else to sign up for.">
      <div className="grid gap-4">
        <form onSubmit={search} className="grid gap-3 sm:grid-cols-[1fr_140px_auto] sm:items-end">
          <Field id="buy-country" label="Country">
            <Select id="buy-country" value={country} onChange={(e) => { setCountry(e.target.value); setFound(null); }}>
              {(countries.data ?? [{ iso: "US", name: "United States" }]).map((c) => <option key={c.iso} value={c.iso}>{c.name}</option>)}
            </Select>
          </Field>
          <Field id="buy-area" label="Area code">
            <Input id="buy-area" inputMode="numeric" className="font-mono" placeholder="512" maxLength={6} value={area} onChange={(e) => setArea(e.target.value)} />
          </Field>
          <Button type="submit" variant="secondary" loading={busy === "search"} icon={<Search className="size-4" />}>Search</Button>
        </form>

        {found && found.numbers.length > 0 && (
          <>
            <p className="font-mono text-xs text-muted">
              {found.price.tokens.toLocaleString()} tokens a month ({usd(found.price.tokens)}) · calls {tokensPerMinute} tokens a minute ({usd(tokensPerMinute)})
            </p>
            <ul className="grid max-h-64 gap-1.5 overflow-y-auto" role="radiogroup" aria-label="Numbers">
              {found.numbers.map((n) => (
                <li key={n.number}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={picked === n.number}
                    onClick={() => setPicked(n.number)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left ring-1 ring-inset transition-colors",
                      picked === n.number ? "bg-accent-soft ring-accent" : "bg-surface ring-line hover:bg-raised",
                    )}
                  >
                    <span className="font-mono text-sm text-ink">{n.friendly}</span>
                    {n.locality && <span className="text-xs text-muted">{n.locality}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {failure && <Alert>{failure}</Alert>}
        <p className="text-xs text-muted">The first month is charged now. If the tokens run out, the number is held for 7 days and then released.</p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button disabled={!picked} loading={busy === "buy"} onClick={() => void buy()}>
            {picked ? `Buy ${found?.numbers.find((n) => n.number === picked)?.friendly ?? picked}` : "Pick a number"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
