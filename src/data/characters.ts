import type { IdeaCategory } from "@/types/idea";

/**
 * The agent characters drawn on Workbench cards (monday-style portraits, our
 * own art in `public/agents`). A role has its own face; a workflow takes one
 * from its category's pool — the category's own character first, then the
 * roles that do that kind of work — picked by its title, so the same card
 * always shows the same person and a filtered grid doesn't repeat one face.
 */
const src = (file: string) => `/agents/${file}.webp`;

export const ROLE_CHARACTERS: Record<string, string> = {
  executive_assistant: src("executive_assistant"),
  sales_rep: src("sales_rep"),
  account_manager: src("account_manager"),
  customer_service: src("customer_service"),
  receptionist: src("receptionist"),
  finance_clerk: src("finance_clerk"),
  marketing_strategist: src("marketing_strategist"),
  data_analyst: src("data_analyst"),
  project_manager: src("project_manager"),
  recruiter: src("recruiter"),
  operations_manager: src("operations_manager"),
  social_media_manager: src("social_media_manager"),
  media_buyer: src("media_buyer"),
  web_builder: src("web_builder"),
  custom: src("custom"),
};

const POOLS: Record<IdeaCategory, string[]> = {
  "Customer sourcing": ["cat-prospecting", "sales_rep", "data_analyst", "account_manager"],
  "Page building": ["cat-funnels", "web_builder", "marketing_strategist"],
  "Message sending": ["cat-outreach", "customer_service", "sales_rep", "receptionist"],
  Creative: ["cat-creative", "marketing_strategist", "media_buyer", "cat-social"],
  "Social media": ["cat-social", "social_media_manager", "marketing_strategist"],
  Media: ["cat-media", "cat-social", "cat-creative"],
  Research: ["cat-research", "data_analyst", "cat-prospecting"],
  "Work productivity": ["cat-work", "executive_assistant", "project_manager", "operations_manager", "receptionist", "recruiter"],
  "Business growth": ["cat-growth", "account_manager", "marketing_strategist", "data_analyst"],
  "Money handling": ["cat-money", "finance_clerk", "cat-corporate"],
  Corporate: ["cat-corporate", "operations_manager", "project_manager", "executive_assistant"],
  Education: ["cat-education", "cat-research", "recruiter"],
  Reminders: ["cat-reminders", "cat-work", "executive_assistant"],
};

/** A small stable hash, so the pick never changes between server and client. */
function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export const roleCharacter = (role: string) => ROLE_CHARACTERS[role] ?? ROLE_CHARACTERS.custom;

export function ideaCharacter(category: IdeaCategory, title: string) {
  const pool = POOLS[category] ?? ["custom"];
  return src(pool[hash(title) % pool.length]);
}
