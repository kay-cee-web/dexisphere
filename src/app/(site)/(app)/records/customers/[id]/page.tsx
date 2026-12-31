import type { Metadata } from "next";
import { CustomerHistoryView } from "@/components/conversations/CustomerHistoryView";

export const metadata: Metadata = { title: "Customer" };

/** One customer and everything that happened with them. */
export default async function CustomerPage({ params }: PageProps<"/records/customers/[id]">) {
  const { id } = await params;
  return <CustomerHistoryView leadId={id} />;
}
