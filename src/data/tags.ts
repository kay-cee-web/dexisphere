import type { TagColor } from "@/types/tags";

export const TAG_COLORS: TagColor[] = ["slate", "blue", "green", "amber", "red", "violet", "pink", "teal"];

/** Each colour as token classes: a soft fill and its ink, the same in both themes' sense. */
export const TAG_LOOK: Record<TagColor, { pill: string; dot: string }> = {
  slate: { pill: "bg-raised text-muted ring-line", dot: "bg-muted" },
  blue: { pill: "bg-accent-soft text-accent ring-accent/20", dot: "bg-accent" },
  green: { pill: "bg-good-soft text-good ring-good/20", dot: "bg-good" },
  amber: { pill: "bg-warn-soft text-warn ring-warn/20", dot: "bg-warn" },
  red: { pill: "bg-bad-soft text-bad ring-bad/20", dot: "bg-bad" },
  violet: { pill: "bg-violet/12 text-violet ring-violet/20", dot: "bg-violet" },
  pink: { pill: "bg-pink/12 text-pink ring-pink/20", dot: "bg-pink" },
  teal: { pill: "bg-teal-soft text-teal ring-teal/20", dot: "bg-teal" },
};
