/** Industry setups (`GET /industries`, `POST /industries/apply`). */
export type IndustryQuestion = { key: string; label: string; placeholder: string; long: boolean };

/** A WhatsApp template written for the industry, ready to send for approval. */
export type TemplateSuggestion = { name: string; category: "utility" | "marketing"; body: string; samples: Record<string, string> };

export type Industry = {
  key: string;
  label: string;
  blurb: string;
  /** Who the agent talks to there: "clients", "patients", "guests"… */
  customers: string;
  questions: IndustryQuestion[];
  /** Tasks worth handing off in this kind of business (Home's chips). */
  suggestions: string[];
  templates: TemplateSuggestion[];
};

export type SetupPart = "agent" | "knowledge" | "phone" | "chat" | "inbox";

/** What the workspace told us about itself the last time it was set up. */
export type BusinessProfile = { industry: string; name: string; answers: Record<string, string>; agentId: string; appliedAt: string };

export type IndustryState = { industries: Industry[]; current: BusinessProfile | null };

export type SetupStep = { part: string; label: string; detail: string };

export type SetupResult = { message: string; agentId: string; agentName: string; done: SetupStep[]; skipped: SetupStep[]; state: IndustryState };

export type SetupInput = { industry: string; businessName: string; answers: Record<string, string>; agentId: string; parts: SetupPart[] };
