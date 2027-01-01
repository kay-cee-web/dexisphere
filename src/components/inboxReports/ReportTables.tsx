import Image from "next/image";
import { PersonAvatar } from "@/components/team/PersonAvatar";
import { CHANNEL_LOOK } from "@/data/conversations";
import { duration } from "@/lib/team/normalize";
import type { InboxChannel } from "@/types/conversations";
import type { InboxReport } from "@/types/team";

const th = "whitespace-nowrap px-4 py-2.5 text-right text-xs font-medium text-muted first:text-left";
const td = "px-4 py-3 text-right font-mono text-sm text-ink first:text-left first:font-sans";

function Empty({ text }: { text: string }) {
  return <p className="px-4 py-8 text-center text-sm text-muted">{text}</p>;
}

/** Each channel: how many, who resolved them, how many went to a person, how fast the first answer came. */
export function ChannelTable({ channels }: { channels: InboxReport["channels"] }) {
  if (!channels.length) return <Empty text="No conversations in this period." />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px]">
        <thead className="border-b border-line"><tr><th className={th}>Channel</th><th className={th}>Conversations</th><th className={th}>Agent</th><th className={th}>Person</th><th className={th}>Handed over</th><th className={th}>First answer</th></tr></thead>
        <tbody className="divide-y divide-line">
          {channels.map((c) => {
            const look = CHANNEL_LOOK[c.channel as InboxChannel] ?? CHANNEL_LOOK.web;
            return (
              <tr key={c.channel}>
                <td className={td}>
                  <span className="inline-flex items-center gap-2 whitespace-nowrap">
                    {look.logo ? <Image src={`/logos/${look.logo}.svg`} alt="" width={16} height={16} /> : <look.icon className="size-4 text-muted" aria-hidden />}
                    {look.label}
                  </span>
                </td>
                <td className={td}>{c.conversations}</td>
                <td className={td}>{c.aiResolved}</td>
                <td className={td}>{c.personResolved}</td>
                <td className={td}>{c.handedOver}</td>
                <td className={td}>{duration(c.firstResponse)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Each teammate: conversations given to them, replies they wrote, ones they resolved, how fast they answered once given one. */
export function PeopleTable({ people }: { people: InboxReport["people"] }) {
  if (!people.length) return <Empty text="Invite your team in Settings › Members to share the inbox." />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px]">
        <thead className="border-b border-line"><tr><th className={th}>Teammate</th><th className={th}>Assigned</th><th className={th}>Replies</th><th className={th}>Resolved</th><th className={th}>Answered in</th></tr></thead>
        <tbody className="divide-y divide-line">
          {people.map((p) => (
            <tr key={p.id}>
              <td className={td}><span className="inline-flex items-center gap-2.5"><PersonAvatar name={p.name} picture={p.picture} size="md" />{p.name}</span></td>
              <td className={td}>{p.assigned}</td>
              <td className={td}>{p.replies}</td>
              <td className={td}>{p.resolved}</td>
              <td className={td}>{duration(p.firstReply)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
