import { api } from "@/lib/api/client";
import { assertEnvelope } from "@/lib/api/errors";
import { toIndustryState, toSetupResult } from "@/lib/industries/normalize";
import type { IndustryState, SetupInput, SetupResult } from "@/types/industry";

/**
 * Industry setups: the catalog with where this workspace stands, and the one
 * call that sets the workspace up for its kind of business — the agent's
 * brief, its Knowledge, the phone and website chat wording and the inbox
 * assistant's business details. Only what the owner typed is written as fact.
 */
export async function fetchIndustries(): Promise<IndustryState> {
  const { data } = await api.get("/industries");
  assertEnvelope(data, "Could not load the business types");
  return toIndustryState(data);
}

export async function applyIndustry(input: SetupInput): Promise<SetupResult> {
  const { data } = await api.post("/industries/apply", {
    industry: input.industry,
    business_name: input.businessName,
    answers: input.answers,
    agent_id: input.agentId ? Number(input.agentId) : null,
    parts: input.parts,
  });
  assertEnvelope(data, "Could not set up your business");
  return toSetupResult(data);
}
