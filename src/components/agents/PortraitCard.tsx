import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export type PortraitBadge = { label: string; tone: "good" | "warn" | "neutral"; title?: string };

type PortraitCardProps = {
  /** The character, from `data/characters`. */
  portrait: string;
  badge: PortraitBadge;
  /** Small label over the portrait's top right (the category, or "Role"). */
  eyebrow: string;
  /** The title as the card's stretched button (`after:absolute after:inset-0`). */
  title: ReactNode;
  about: string;
  outcomes: readonly string[];
  /** Left of the footer: connector logos, a schedule line. */
  meta?: ReactNode;
  /** Right of the footer: the button. Sits above the stretched title. */
  action: ReactNode;
  disabled?: boolean;
};

const DOT = { good: "bg-good", warn: "bg-warn", neutral: "bg-faint" } as const;

/**
 * A Workbench card in the monday style: the agent's portrait on its own colour
 * tile with a status badge, then its name, what it does, three ✓ outcomes and
 * a footer with what it needs and the button. Role and workflow cards share it,
 * so the grid reads as one team of agents.
 */
export function PortraitCard({ portrait, badge, eyebrow, title, about, outcomes, meta, action, disabled }: PortraitCardProps) {
  return (
    <article
      data-disabled={disabled || undefined}
      className={cn(
        "group relative flex h-full flex-col rounded-3xl border border-line bg-surface p-2.5 transition-[transform,box-shadow,opacity] duration-300",
        "hover:-translate-y-1 hover:shadow-float has-[button:focus-visible]:shadow-float data-disabled:opacity-60",
      )}
    >
      <div className="relative aspect-5/4 overflow-hidden rounded-2xl bg-raised">
        {/* eslint-disable-next-line @next/next/no-img-element -- small static art, already sized */}
        <img
          src={portrait}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover object-[50%_20%] transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span
            title={badge.title}
            className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-medium text-ink shadow-lift backdrop-blur"
          >
            <span aria-hidden className={cn("size-2 shrink-0 rounded-full", DOT[badge.tone])} />
            <span className="truncate">{badge.label}</span>
          </span>
          <span className="max-w-[62%] truncate rounded-full bg-night/55 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-night-ink backdrop-blur">
            {eyebrow}
          </span>
        </div>
      </div>

      <div className="grid flex-1 content-start gap-2 px-2 pb-3 pt-4">
        <h3 className="min-w-0 font-display text-lg font-semibold leading-snug tracking-tight text-ink group-hover:text-accent">{title}</h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted">{about}</p>
        <ul className="mt-1 grid gap-1.5">
          {outcomes.map((outcome) => (
            <li key={outcome} className="flex min-w-0 items-center gap-2 text-sm text-ink">
              <span aria-hidden className="grid size-4.5 shrink-0 place-items-center rounded-full bg-good-soft text-good">
                <Check className="size-3" strokeWidth={3} />
              </span>
              <span className="truncate">{outcome}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex min-h-12 items-center gap-3 border-t border-line px-2 pt-2.5">
        <div className="relative z-10 min-w-0 flex-1">{meta}</div>
        <div className="relative z-10 shrink-0">{action}</div>
      </div>
    </article>
  );
}
