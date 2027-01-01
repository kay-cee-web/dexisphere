import type { Idea } from "@/types/idea";

/**
 * Money through the inbox and the user's own payment accounts (Stripe, PayPal,
 * Paystack…), read-only. The agent can see what was paid, but nothing stores
 * invoices, so chasing one only gets halfway, and no bank is connected.
 */
export const MONEY: Idea[] = [
  {
    title: "New payment alert",
    outcomes: ["Payments over $1,000", "Who paid and what for", "Checked every hour"],
    ready: true,
    platforms: ["payments"],
    description: "Every hour, check my payment accounts and tell me about any payment over $1,000: who paid and what for.",
  },
  {
    title: "Revenue this month",
    outcomes: ["Income totalled per currency", "Net of fees", "Where the month lands"],
    ready: true,
    platforms: ["payments"],
    description: "Every Monday, total what came in this month in each currency, after fees, and say where the month lands at this pace.",
  },
  {
    title: "Did they pay?",
    outcomes: ["Payment status on request", "When it was paid", "No dashboard digging"],
    ready: true,
    platforms: ["payments"],
    description: "When I name a client or an amount, check my payment accounts and tell me whether and when it was paid.",
  },
  {
    title: "Refunds and disputes",
    outcomes: ["Last week's refunds listed", "Disputes and their cost", "Who each was for"],
    ready: true,
    platforms: ["payments"],
    description: "Every Monday, list last week's refunds and disputes, what each one cost and who they were for.",
  },
  {
    title: "Weekly expense report",
    outcomes: ["Receipts pulled from your inbox", "Totalled every Friday", "Summary sent to finance"],
    platforms: ["inbox", "email"],
    description: "Every Friday, pull the receipts out of my inbox, total them and email the summary to finance.",
  },
  {
    title: "Subscription watch",
    outcomes: ["Recurring charges found", "Unused ones flagged", "Money back each month"],
    platforms: ["inbox"],
    description: "Every month, scan my inbox for recurring charges and flag the subscriptions I'm not using.",
  },
  {
    title: "Budget check",
    outcomes: ["Spend against budget", "Where it stands", "Emailed every Friday"],
    platforms: ["email"],
    description: "Every Friday, compare this week's spending to the monthly budget and email me where it stands.",
  },
  {
    title: "Low balance warning",
    outcomes: ["Balance floor watched", "Warned the same day", "No surprise shortfalls"],
    blocked: "a bank connection",
    platforms: [],
    description: "When a tracked account drops below the floor I set, warn me the same day.",
  },
  {
    title: "Payment link when won",
    outcomes: ["Amount from what was agreed", "Link sent to the customer", "Paid status tracked"],
    ready: true,
    platforms: ["payments"],
    description: "When a deal is won, create the payment link for what we agreed, send it to the customer and tell me when it's paid.",
  },
  {
    title: "Chase the late payers",
    outcomes: ["Unpaid links listed", "Checked against payments", "Friendly reminder sent"],
    ready: true,
    platforms: ["payments"],
    description: "Every Friday, list the payment links that still haven't been paid, check my payment accounts to be sure, and send each customer a friendly reminder with the link.",
  },
  {
    title: "Tax return prep",
    outcomes: ["Income and expenses pulled", "Deductions gathered", "Gaps flagged before filing"],
    platforms: ["email"],
    description: "Pull the income, expenses and deductions out of my documents into one report, and tell me what's missing before I file.",
  },
];
