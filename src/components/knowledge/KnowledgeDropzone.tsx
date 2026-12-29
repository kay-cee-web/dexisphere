"use client";

import { useRef, useState, type DragEvent } from "react";
import { FileUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/cn";

type Props = { fileTypes: string[]; maxFileMb: number; uploading: string[]; disabled?: boolean; onFiles: (files: File[]) => void };

/** Drop files here, or browse. Too-large files are refused here, before any upload. */
export function KnowledgeDropzone({ fileTypes, maxFileMb, uploading, disabled, onFiles }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [refused, setRefused] = useState("");
  const accept = fileTypes.map((t) => `.${t}`).join(",");

  function take(list: FileList | null) {
    const files = Array.from(list ?? []);
    const tooBig = files.filter((f) => f.size > maxFileMb * 1048576);
    const wrong = files.filter((f) => !fileTypes.includes(f.name.split(".").pop()?.toLowerCase() ?? ""));
    setRefused(
      [
        tooBig.length ? `${tooBig.map((f) => f.name).join(", ")} ${tooBig.length === 1 ? "is" : "are"} over ${maxFileMb} MB.` : "",
        wrong.length ? `${wrong.map((f) => f.name).join(", ")} can't be read — use ${fileTypes.slice(0, 5).join(", ").toUpperCase()}…` : "",
      ].filter(Boolean).join(" "),
    );
    const ok = files.filter((f) => !tooBig.includes(f) && !wrong.includes(f));
    if (ok.length) onFiles(ok);
  }

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    if (!disabled) take(event.dataTransfer.files);
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
      className={cn(
        "grid min-h-44 place-items-center gap-3 rounded-2xl border-2 border-dashed p-6 text-center transition-colors",
        over ? "border-accent bg-accent-soft" : "border-line bg-surface",
      )}
    >
      <input ref={input} type="file" multiple accept={accept} hidden onChange={(e) => (take(e.target.files), (e.target.value = ""))} />
      <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent">
        {uploading.length ? <Spinner /> : <FileUp className="size-5" aria-hidden />}
      </span>
      <div className="grid gap-1">
        <p className="font-medium text-ink">
          {uploading.length ? `Uploading ${uploading[0]}${uploading.length > 1 ? ` and ${uploading.length - 1} more` : ""}…` : "Drop files here"}
        </p>
        <p className="text-sm text-muted">
          PDF, Word, text, Markdown, CSV, HTML or JSON · up to {maxFileMb} MB each
        </p>
      </div>
      <Button variant="secondary" size="sm" disabled={disabled || uploading.length > 0} onClick={() => input.current?.click()}>
        Browse files
      </Button>
      {refused && <p className="text-xs text-bad" role="alert">{refused}</p>}
    </div>
  );
}
