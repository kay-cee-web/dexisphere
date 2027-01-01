import Image from "next/image";
import { ExternalLink } from "lucide-react";
import type { VisitorChat } from "@/types/websiteChat";

/** The post a comment is on: its opening words and a link to see it on Facebook or Instagram. */
export function CommentPost({ chat }: { chat: VisitorChat }) {
  const insta = chat.channel === "instagram_comment";
  const who = insta ? (chat.page?.instagram ? `@${chat.page.instagram}` : "Your Instagram") : chat.page?.name || "Your Page";

  return (
    <div className="mx-5 mt-4 flex items-start gap-3 rounded-xl border border-line bg-raised/40 px-3.5 py-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-paper ring-1 ring-inset ring-line" aria-hidden>
        <Image src={`/logos/${insta ? "instagram_dm" : "facebook"}.svg`} alt="" width={16} height={16} />
      </span>
      <div className="grid min-w-0 flex-1 gap-0.5">
        <p className="text-xs font-medium text-muted">Commented on {who}&apos;s post</p>
        <p className="line-clamp-2 text-sm text-ink">{chat.post?.text || "A post with no caption"}</p>
      </div>
      {chat.post?.url && (
        <a
          href={chat.post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs text-ink hover:border-faint"
        >
          View post
          <ExternalLink className="size-3.5" aria-hidden />
        </a>
      )}
    </div>
  );
}
