"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { ALL_PARTS } from "@/data/industries";
import { useIndustries } from "@/hooks/useIndustries";
import { loadAgents } from "@/lib/agents/store";
import { extractApiError } from "@/lib/api/errors";
import { industryStore } from "@/lib/industries/store";
import { applyIndustry } from "@/services/industries";
import type { SetupResult } from "@/types/industry";
import { BusinessDetailsForm, type DetailsDraft } from "./BusinessDetailsForm";
import { IndustryPicker } from "./IndustryPicker";
import { SetupResultView } from "./SetupResultView";

type Step = "pick" | "details" | "done";

/**
 * Set up for your business, in three steps: pick the kind of business,
 * answer a few questions about it (and pick the agent), then see what one
 * click set up. Opened again, it starts on what was saved.
 */
export function BusinessSetupModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { state, error, current } = useIndustries();
  const [step, setStep] = useState<Step>(current ? "details" : "pick");
  const [key, setKey] = useState(current?.industry ?? "");
  const [draft, setDraft] = useState<DetailsDraft>({
    businessName: current?.name ?? "", answers: current?.answers ?? {}, agentId: current?.agentId ?? "", parts: ALL_PARTS,
  });
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState("");
  const [result, setResult] = useState<SetupResult | null>(null);
  const industry = state?.industries.find((i) => i.key === key) ?? null;

  const submit = async () => {
    if (!industry) return;
    setSaving(true);
    setFailure("");
    try {
      const r = await applyIndustry({ industry: industry.key, ...draft, businessName: draft.businessName.trim() });
      industryStore.set(r.state);
      void loadAgents({ force: true });
      setResult(r);
      setStep("done");
      toast.success(r.message);
    } catch (err) {
      const text = extractApiError(err, "Could not set up your business");
      setFailure(text);
      toast.error(text);
    } finally {
      setSaving(false);
    }
  };

  const title = step === "pick" ? "What kind of business is it?" : step === "details" ? `Set up ${industry?.label.toLowerCase() ?? "your business"}` : "You're set up";
  const description = step === "pick"
    ? "Your agent learns how a business like yours works: what customers ask, what to book, what never to promise."
    : step === "details" ? "Your answers become what your agent knows. It never makes up prices, hours or policies." : undefined;

  const footer = step === "pick" ? (
    <Button iconRight={<ArrowRight className="size-4" />} disabled={!industry} onClick={() => setStep("details")}>Continue</Button>
  ) : step === "details" ? (
    <>
      <Button variant="ghost" icon={<ArrowLeft className="size-4" />} onClick={() => setStep("pick")} className="mr-auto">Business type</Button>
      <Button iconRight={<Sparkles className="size-4" />} loading={saving} disabled={!draft.businessName.trim()} onClick={() => void submit()}>
        Set it all up
      </Button>
    </>
  ) : (
    <>
      <Button variant="ghost" onClick={onClose} className="mr-auto">Done</Button>
      {result?.agentId && (
        <Button iconRight={<ArrowRight className="size-4" />} onClick={() => { onClose(); router.push(`/agents/${result.agentId}`); }}>
          Open {result.agentName}
        </Button>
      )}
    </>
  );

  return (
    <Modal open onClose={onClose} size="lg" title={title} description={description} footer={footer}>
      {!state ? (
        error ? <Alert>{error}</Alert> : <div className="grid gap-2.5 sm:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : step === "pick" ? (
        <IndustryPicker industries={state.industries} value={key} onPick={setKey} />
      ) : step === "details" && industry ? (
        <div className="grid gap-4">
          {failure && <Alert>{failure}</Alert>}
          <BusinessDetailsForm industry={industry} draft={draft} onChange={setDraft} />
        </div>
      ) : result ? (
        <SetupResultView result={result} />
      ) : null}
    </Modal>
  );
}
