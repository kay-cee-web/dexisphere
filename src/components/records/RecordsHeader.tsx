import { RouteTabs, type RouteTab } from "@/components/ui/RouteTabs";

const TABS: RouteTab[] = [
  { href: "/records/lists", label: "Lists", matchPrefix: true },
  { href: "/records/customers", label: "Customers", matchPrefix: true },
  { href: "/records/inbox", label: "Inbox", matchPrefix: true },
  { href: "/records/calls", label: "Calls" },
  { href: "/records/tasks", label: "Tasks" },
  { href: "/records/appointments", label: "Appointments" },
  { href: "/records/campaigns", label: "Campaigns", matchPrefix: true },
  { href: "/records/schedules", label: "Schedules" },
  { href: "/records/payments", label: "Payments" },
  { href: "/records/reviews", label: "Reviews" },
  { href: "/records/media", label: "Media studio" },
];

/** The Workbench's header shape: the title, then a segmented switcher, on the page itself. */
export function RecordsHeader() {
  return (
    <header className="grid gap-8">
      <div className="grid gap-2">
        <h1 className="font-sans text-2xl font-normal tracking-normal text-ink">Records</h1>
        <p className="max-w-[62ch] text-sm text-muted">What your agents have built and run.</p>
      </div>
      <RouteTabs label="Record types" variant="segmented" tabs={TABS} className="scrollbar-none max-w-full overflow-x-auto" />
    </header>
  );
}
