/**
 * WhatsApp on an agent's number (backend 2026-12-31). A number bought in
 * Dexisphere goes on WhatsApp through Meta's Embedded Signup (Facebook
 * window); the user's own Twilio numbers do it in Twilio. Templates are
 * Meta-approved messages that start a conversation after the 24-hour window.
 */
export type WhatsappStatus = "none" | "signing_up" | "creating" | "online" | "offline";

export type WhatsappState = {
  bought: boolean;
  /** The server has the Meta app keys; without them the Facebook window can't open. */
  ready: boolean;
  appId: string;
  configId: string;
  solutionId: string;
  graphVersion: string;
  status: WhatsappStatus;
  /** The business name customers see on WhatsApp. */
  name: string;
  wabaId: string;
  /** The code Meta texted the number while signing up (10 minutes). */
  code: string;
  codeAt: string;
  error: string;
  answering: boolean;
};

export type TemplateStatus = "pending" | "approved" | "rejected" | "paused" | "disabled";
export type TemplateCategory = "utility" | "marketing";

export type WhatsappTemplate = {
  id: string;
  name: string;
  category: TemplateCategory;
  language: string;
  body: string;
  samples: Record<string, string>;
  /** Variable keys in order of first use ("1", "2"). */
  variables: string[];
  status: TemplateStatus;
  rejectionReason: string;
  createdAt: string;
};

export type TemplateInput = { name: string; category: TemplateCategory; language: string; body: string; samples: Record<string, string> };
