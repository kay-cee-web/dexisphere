import type { Idea } from "@/types/idea";

export const OUTREACH: Idea[] = [
  {
    title: "Case-study follow-up",
    outcomes: ["Silence followed up in 48h", "Closest case study attached", "Proof instead of a nudge"],
    platforms: ["email"],
    description: "Forty-eight hours after a customer doesn't reply, follow up with the case study closest to their business.",
  },
  {
    title: "Cold email drafting",
    outcomes: ["Subject lines written", "Bodies in your voice", "A real reason to reply"],
    ready: true,
    platforms: ["email"],
    description: "Before a campaign goes out, write the subject lines and bodies for that segment in my voice, each with a real reason to reply.",
  },
  {
    title: "Campaign launch",
    outcomes: ["Campaign built from a tag", "Queued through your mailbox", "Tracking switched on"],
    ready: true,
    platforms: ["email"],
    description: "When I pick a tag, build the campaign from it and queue it through my connected mailbox with tracking on.",
  },
  {
    title: "WhatsApp window outreach",
    outcomes: ["Open conversations answered", "Template for everyone else", "Nobody blocked by the 24h rule"],
    ready: true,
    platforms: ["whatsapp"],
    description: "Message the contacts who wrote in the last 24 hours, and start everyone else on an approved WhatsApp template.",
  },
  {
    title: "Non-reply chase",
    outcomes: ["Follow-up after three days", "Best channel per person", "Fewer replies missed"],
    ready: true,
    platforms: ["email", "whatsapp"],
    description: "Three days after a campaign, follow up with everyone who didn't answer, on the channel they're most likely to read.",
  },
  {
    title: "Cold tag warm-up",
    outcomes: ["Intro sequence first", "Non-openers held back", "Offers reach warm inboxes"],
    ready: true,
    platforms: ["email"],
    description: "Before a new tag gets an offer, send a short intro sequence and hold back anyone who never opens it.",
  },
  {
    title: "Same-day first contact",
    outcomes: ["First message the same day", "No waiting for a campaign", "Prospects reached while fresh"],
    platforms: ["whatsapp", "sms"],
    description: "When a prospect gets a tag, send the first message that same day instead of waiting for the next campaign.",
  },
  {
    title: "Channel per prospect",
    outcomes: ["Email, WhatsApp or SMS", "The channel each record has", "No blind blasts"],
    platforms: ["email", "sms", "whatsapp"],
    description: "For each prospect, send on the channel their record actually has (email, WhatsApp or SMS) rather than one blast to everyone.",
  },
  {
    title: "Auto-stop on reply",
    outcomes: ["Sequences stop on a reply", "No awkward double sends", "Conversation handed to you"],
    ready: true,
    platforms: ["inbox"],
    description: "The moment someone answers, pull them out of every running sequence and hand the conversation to me.",
  },
  {
    title: "Warm reply to deal",
    outcomes: ["Deal created on interest", "Stage set", "Follow-up on your calendar"],
    platforms: ["inbox"],
    description: "When a prospect replies with interest, create the deal, set its stage, and put the follow-up task on my calendar.",
  },
  {
    title: "No-show follow-up",
    outcomes: ["No-show marked", "New time offered", "Reminder set"],
    platforms: ["email"],
    description: "When someone misses a booked call, mark it, draft the note offering a new time, and set the reminder.",
  },
  // Keeping sends out of spam: the checks that used to be Deliverability.
  {
    title: "Pre-flight check",
    outcomes: ["Invalid addresses held back", "Domain records checked", "Copy checked for spam words"],
    ready: true,
    platforms: ["email"],
    description: "Before anything goes out, verify the tag and hold back invalid, risky and catch-all addresses, check the domain records and the copy, and stop the send if any of them fails.",
  },
  {
    title: "Bounce clean-up",
    outcomes: ["Bounces removed after each send", "A cleaner next campaign", "Reputation protected"],
    ready: true,
    platforms: ["email"],
    description: "After every campaign, pull the addresses that bounced out of the tag so the next send isn't dragged down.",
  },
  {
    title: "Sending domain watch",
    outcomes: ["SPF, DKIM and DMARC checked", "Re-checked every week", "Told the moment one breaks"],
    platforms: ["email"],
    description: "Every week, re-check SPF, DKIM and DMARC on my sending domains and tell me the moment one breaks.",
  },
  {
    title: "New sender warm-up",
    outcomes: ["Volume ramped gradually", "No day-one spikes", "New senders stay trusted"],
    platforms: ["email"],
    description: "When I add a sender, ramp its volume gradually over its first weeks instead of sending everything at once.",
  },
  // Reading how sends did, to plan the next one.
  {
    title: "Channel comparison",
    outcomes: ["Replies per channel", "Deals per channel", "Where to send next"],
    ready: true,
    platforms: ["email", "whatsapp", "sms"],
    description: "Each month, compare replies and closed deals per channel and tell me where to put the next campaign.",
  },
  {
    title: "Best send times",
    outcomes: ["Best day and hour per tag", "Per time zone", "Used for the next send"],
    ready: true,
    platforms: ["email", "sms"],
    description: "Tell me which day and hour each tag opens most, per time zone, and schedule the next send for it.",
  },
];
