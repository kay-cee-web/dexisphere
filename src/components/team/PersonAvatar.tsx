import { initialsOf } from "@/lib/format";
import { cn } from "@/lib/cn";

type Props = { name: string; picture?: string; size?: "xs" | "sm" | "md"; className?: string };

const SIZES = { xs: "size-5 text-[9px]", sm: "size-6 text-[10px]", md: "size-8 text-xs" };

/** A teammate's photo, or their initials on the accent. */
export function PersonAvatar({ name, picture, size = "sm", className }: Props) {
  const box = cn("shrink-0 rounded-full", SIZES[size], className);
  return picture ? (
    // eslint-disable-next-line @next/next/no-img-element -- a hosted avatar of any size
    <img src={picture} alt="" className={cn(box, "object-cover")} />
  ) : (
    <span aria-hidden className={cn(box, "grid place-items-center bg-accent font-semibold text-accent-ink")}>{initialsOf(name).slice(0, 2)}</span>
  );
}
