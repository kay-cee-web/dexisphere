import type { Metadata } from "next";
import { InboxReportView } from "@/components/inboxReports/InboxReportView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Inbox reports",
  description: "How your agents and your team answer customers: volume, resolution, response times and busy hours.",
  path: "/records/inbox/reports",
});

export default function InboxReportsPage() {
  return <InboxReportView />;
}
