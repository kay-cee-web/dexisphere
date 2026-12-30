import type { Metadata } from "next";
import { Suspense } from "react";
import { CallsView } from "@/components/records/CallsView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Calls",
  description: "Phone calls your agents answered and made, with transcripts.",
  path: "/records/calls",
});

export default function RecordCallsPage() {
  return (
    <Suspense>
      <CallsView />
    </Suspense>
  );
}
