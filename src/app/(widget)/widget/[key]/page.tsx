import { WidgetApp } from "@/components/widget/WidgetApp";

/** /widget/{key}?page=<the owner's page>&preview=1 — loaded by /widget.js in an iframe. */
export default async function WidgetPage({ params, searchParams }: PageProps<"/widget/[key]">) {
  const { key } = await params;
  const query = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

  return <WidgetApp widgetKey={key} pageUrl={one(query.page)} preview={one(query.preview) === "1"} />;
}
