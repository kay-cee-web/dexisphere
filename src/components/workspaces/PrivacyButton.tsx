"use client";

import { useState } from "react";
import { Globe2, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import type { Privacy, PrivateItemType } from "@/types/workspace";
import { PrivacyDialog } from "./PrivacyDialog";

type Props = {
  type: PrivateItemType;
  id: string;
  noun: string;
  isPrivate?: boolean;
  onSaved?: (privacy: Privacy) => void;
  /** An icon button, for cards with little room. */
  compact?: boolean;
  className?: string;
};

/** "Who can see this" for any item with a Private switch: opens the privacy dialog. */
export function PrivacyButton({ type, id, noun, isPrivate, onSaved, compact, className }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {compact ? (
        <IconButton label={`Who can see this ${noun}`} size="sm" className={className} onClick={() => setOpen(true)}>
          {isPrivate ? <Lock /> : <Globe2 />}
        </IconButton>
      ) : (
      <Button
        variant="secondary"
        size="sm"
        className={className}
        iconRight={isPrivate ? <Lock className="size-3.5" /> : <Globe2 className="size-3.5" />}
        onClick={() => setOpen(true)}
      >
        {isPrivate ? "Private" : "Who can see this"}
      </Button>
      )}
      <PrivacyDialog open={open} onClose={() => setOpen(false)} type={type} id={id} noun={noun} onSaved={onSaved} />
    </>
  );
}
