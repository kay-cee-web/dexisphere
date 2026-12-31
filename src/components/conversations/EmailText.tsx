import { textParts, tidyText } from "@/lib/conversations/emailText";

/** A plain-text email: kept as written, links clickable and long tracking links shortened to their site. */
export function EmailText({ text }: { text: string }) {
  return (
    <p className="whitespace-pre-line break-words text-sm leading-relaxed text-ink">
      {textParts(tidyText(text)).map((part, i) =>
        "url" in part ? (
          <a key={i} href={part.url} target="_blank" rel="noopener noreferrer" title={part.url} className="text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent">
            {part.label}
          </a>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </p>
  );
}
