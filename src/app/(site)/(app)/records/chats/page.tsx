import { redirect } from "next/navigation";

/** Records › Chats became Records › Inbox (2026-12-31); old links keep their `?chat=`. */
export default async function RecordChatsPage({ searchParams }: PageProps<"/records/chats">) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") query.set(key, value);
  }
  redirect(`/records/inbox${query.size ? `?${query}` : ""}`);
}
