import type { UsageLimit } from "@/types/workspace";

const number = new Intl.NumberFormat("en-US");

/** "1,204 / 3,000", "Unlimited", or the main workspace's token balance as "96,321 left". */
export function usageLine(limit: UsageLimit | undefined): string {
  if (!limit) return "–";
  if (limit.unlimited) return `${number.format(limit.used ?? 0)} / Unlimited`;
  if (limit.balance && limit.limit === null) return `${number.format(limit.unused ?? 0)} left`;
  return `${number.format(limit.used ?? 0)} / ${number.format(limit.limit ?? 0)}`;
}

/** How full it is, 0 to 1; 0 when there's no fixed limit to measure against. */
export function usageRatio(limit: UsageLimit | undefined): number {
  if (!limit || limit.unlimited || !limit.limit || limit.used === null) return 0;
  return Math.min(1, limit.used / limit.limit);
}

export const formatCount = (value: number) => number.format(value);

/** Whole numbers only, leading zeros dropped. */
export const sanitizeAmount = (raw: string) => raw.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 9);
