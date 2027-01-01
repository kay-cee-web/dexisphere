"use client";

import { useState } from "react";
import { AtSign, Hash } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import type { MetaComments, MetaPageInput } from "@/types/metaPages";

type Props = { pageId: string; comments: MetaComments; busy: boolean; onSave: (input: MetaPageInput) => void };

/** The public line (comment-to-DM) and the keywords: typed here, saved together with one button. */
export function CommentTextFields({ pageId, comments, busy, onSave }: Props) {
  const [line, setLine] = useState(comments.publicText);
  const [words, setWords] = useState(comments.keywords);
  const changed = line.trim() !== comments.publicText || words.trim() !== comments.keywords;
  const chips = words.split(",").map((w) => w.trim()).filter(Boolean);
  const preview = (line.trim() || comments.defaultText).replace("{first_name}", "Jenna");

  return (
    <div className="grid gap-4">
      {comments.mode === "dm" && (
        <Field
          id={`meta-line-${pageId}`}
          label="Line under the comment"
          hint={<>Shown publicly when the answer goes privately. <span className="font-mono">{"{first_name}"}</span> becomes their first name — e.g. “{preview}”</>}
        >
          <Input
            id={`meta-line-${pageId}`}
            value={line}
            maxLength={300}
            placeholder={comments.defaultText}
            leading={<AtSign />}
            onChange={(e) => setLine(e.target.value)}
          />
        </Field>
      )}
      <Field
        id={`meta-words-${pageId}`}
        label="Only answer comments with these words"
        hint={chips.length ? "Comments without any of them are left for you." : "Leave empty to answer every comment. Separate words with commas, e.g. price, info, book."}
      >
        <Input
          id={`meta-words-${pageId}`}
          value={words}
          maxLength={300}
          placeholder="price, info, book"
          leading={<Hash />}
          onChange={(e) => setWords(e.target.value)}
        />
      </Field>
      {chips.length > 0 && (
        <div className="-mt-2 flex flex-wrap gap-1.5">
          {chips.map((w) => (
            <span key={w} className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-xs text-accent">{w}</span>
          ))}
        </div>
      )}
      {changed && (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => { setLine(comments.publicText); setWords(comments.keywords); }}>Cancel</Button>
          <Button size="sm" loading={busy} onClick={() => onSave({ commentPublicText: line.trim(), commentKeywords: words.trim() })}>Save</Button>
        </div>
      )}
    </div>
  );
}
