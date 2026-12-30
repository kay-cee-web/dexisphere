import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatsView } from "@/components/records/ChatsView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Chats",
  description: "Conversations visitors had with your agents on your website.",
  path: "/records/chats",
});

export default function RecordChatsPage() {
  return (
    <Suspense>
      <ChatsView />
    </Suspense>
  );
}
