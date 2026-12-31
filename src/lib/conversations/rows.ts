import { toUtcIso } from "@/lib/api/pick";

/** Loose readers for the conversations payloads. */
export type Row = Record<string, unknown>;
export const rowOf = (v: unknown): Row => (v && typeof v === "object" ? (v as Row) : {});
export const listOf = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
export const iso = (v: unknown) => (v ? toUtcIso(v) : "");
