import type { Metadata } from "next";
import { Suspense } from "react";
import { InboxView } from "@/components/conversations/InboxView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Inbox",
  description: "Website chats, texts, WhatsApp and calls your agents handle, in one place.",
  path: "/records/inbox",
});

export default function RecordInboxPage() {
  return (
    <Suspense>
      <InboxView />
    </Suspense>
  );
}
