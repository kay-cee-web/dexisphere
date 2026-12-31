"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, MessageSquareText, SendHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { inboxChatHref } from "@/data/conversations";
import { extractApiError } from "@/lib/api/errors";
import { messageCustomer } from "@/services/conversations";
import type { SendLine } from "@/types/conversations";

type Props = { leadId: string; name: string; phone: string; lines: SendLine[]; onSent: () => void };

/**
 * Text or WhatsApp a customer from one of the agents' numbers. It goes into
 * their thread in the inbox, where their reply lands; the agent stays quiet
 * in it until handed back.
 */
export function MessageCustomer({ leadId, name, phone, lines, onSent }: Props) {
  const router = useRouter();
  const [channel, setChannel] = useState<"sms" | "whatsapp">("sms");
  const usable = lines.filter((l) => (channel === "sms" ? l.sms : l.whatsapp));
  const [lineId, setLineId] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const line = usable.find((l) => l.id === lineId) ?? usable[0];

  const send = async () => {
    setSending(true);
    setError("");
    try {
      const out = await messageCustomer(leadId, { text: text.trim(), channel, lineId: line?.id });
      toast.success(out.message, { action: { label: "Open", onClick: () => router.push(inboxChatHref(out.chat.id)) } });
      setText("");
      onSent();
    } catch (err) {
      const message = extractApiError(err, "Could not send it");
      setError(message);
      toast.error(message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="grid gap-3 rounded-[14px] border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">Message {name.split(" ")[0] || "them"}</h2>
        <SegmentedControl<"sms" | "whatsapp">
          label="Send as"
          value={channel}
          onChange={setChannel}
          options={[
            { value: "sms", label: "Text", icon: <MessageSquareText className="size-3.5" /> },
            { value: "whatsapp", label: "WhatsApp", icon: <MessageCircle className="size-3.5" /> },
          ]}
        />
      </div>
      {!phone ? (
        <p className="text-sm text-muted">Add their number to message them.</p>
      ) : !usable.length ? (
        <p className="text-sm text-muted">
          {channel === "sms" ? "None of your agents has a phone number switched on yet. Set one up in an agent's Settings › Phone." : "None of your agents answers WhatsApp yet. Switch it on in an agent's Settings › Phone."}
        </p>
      ) : (
        <>
          {usable.length > 1 && (
            <Select aria-label="Send from" value={line?.id ?? ""} onChange={(e) => setLineId(e.target.value)}>
              {usable.map((l) => <option key={l.id} value={l.id}>From {l.number}</option>)}
            </Select>
          )}
          <Textarea rows={3} maxLength={2000} placeholder={`To ${phone}${usable.length === 1 ? `, from ${line?.number}` : ""}`} value={text} onChange={(e) => { setText(e.target.value); setError(""); }} aria-label="Message" />
          {error && <Alert>{error}</Alert>}
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] text-muted">Their reply comes to the inbox.</p>
            <Button size="sm" loading={sending} disabled={!text.trim()} iconRight={<SendHorizontal className="size-3.5" />} onClick={() => void send()}>Send</Button>
          </div>
        </>
      )}
    </section>
  );
}
