import type { Metadata } from "next";
import { ReviewsView } from "@/components/reviews/ReviewsView";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Reviews",
  description: "Review requests after visits and payments: who rated you, and who went on to leave a public review.",
  path: "/records/reviews",
});

export default function RecordReviewsPage() {
  return <ReviewsView />;
}
