import { ConnectorLogo } from "@/components/plugins/ConnectorLogo";
import { calendarConnector, calendarLabel } from "@/data/calendars";
import { TextCell } from "./cells";

/** The calendars an appointment is on now, as their logos (names for screen readers and on hover). */
export function CalendarsCell({ on }: { on: string[] }) {
  if (!on.length) return <TextCell value="" />;
  return (
    <span className="flex items-center gap-1.5">
      {on.map((key) => {
        const connector = calendarConnector(key);
        return (
          <span key={key} title={calendarLabel(key)} className="inline-flex">
            {connector ? <ConnectorLogo connector={connector} className="size-6 rounded-md" /> : null}
            <span className="sr-only">{calendarLabel(key)}</span>
          </span>
        );
      })}
    </span>
  );
}
