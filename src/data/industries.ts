import {
  Briefcase, Car, Dumbbell, GraduationCap, Home, Scale, Scissors, ShoppingBag, Smile, Sparkles, Stethoscope, UtensilsCrossed, Wrench,
  type LucideIcon,
} from "lucide-react";
import type { SetupPart } from "@/types/industry";

/** Each business type's mark in the picker; the wording comes from the API. */
export const INDUSTRY_ICONS: Record<string, LucideIcon> = {
  salon_spa: Scissors,
  clinic: Stethoscope,
  dental: Smile,
  real_estate: Home,
  restaurant: UtensilsCrossed,
  fitness: Dumbbell,
  legal: Scale,
  home_services: Wrench,
  auto_repair: Car,
  agency: Briefcase,
  online_store: ShoppingBag,
  coaching: GraduationCap,
  other: Sparkles,
};

/** What one click sets up, in the order it happens. */
export const SETUP_PARTS: { id: SetupPart; label: string; detail: string }[] = [
  { id: "agent", label: "Agent brief", detail: "What it does for your business, how it talks, and what it never promises" },
  { id: "knowledge", label: "Knowledge", detail: "Your answers below, so it quotes your real prices and hours" },
  { id: "phone", label: "Phone", detail: "Call greeting and missed-call text in your business name" },
  { id: "chat", label: "Website chat", detail: "Title and greeting for the chat on your site" },
  { id: "inbox", label: "Inbox assistant", detail: "Business details for email replies (mailboxes with none yet)" },
];

export const ALL_PARTS: SetupPart[] = SETUP_PARTS.map((p) => p.id);

export const BUSINESS_HREF = "/settings?section=business";
