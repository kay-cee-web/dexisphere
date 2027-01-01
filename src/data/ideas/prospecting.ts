import type { Idea } from "@/types/idea";

export const PROSPECTING: Idea[] = [
  {
    title: "Weekly prospect run",
    outcomes: ["A fresh tag every Monday", "Businesses scored for fit", "Best matches filed first"],
    platforms: ["google_maps"],
    description: "Every Monday, search my niche and area, score the businesses I could sell to, and file the best of them under a fresh tag.",
  },
  {
    title: "Contactable prospects only",
    outcomes: ["No dead-end businesses", "Every row reachable", "Cleaner tags after each search"],
    platforms: ["google_maps"],
    description: "When a search finishes, drop the businesses with no phone, no email and no website so my tagged customers are only people I can actually contact.",
  },
  {
    title: "Decision-maker lookup",
    outcomes: ["Owner or lead found", "Profile on every record", "Pitch the right person"],
    platforms: ["google_maps"],
    description: "For every company I capture, find the owner or marketing lead on its website and listings and add their name and role to the customer record.",
  },
  {
    title: "Customer detail enrichment",
    outcomes: ["Missing emails filled in", "Phones and sites added", "Records complete on arrival"],
    platforms: ["google_maps"],
    description: "When a customer lands without an email, phone or website, fill the gaps from its own site and public listings.",
  },
  {
    title: "Company background check",
    outcomes: ["Size and industry at a glance", "Revenue band reported", "Everyone on file listed"],
    ready: true,
    platforms: [],
    description: "When I open a company, report its size, industry, revenue band and everyone else already on file there.",
  },
  {
    title: "Duplicate merge on import",
    outcomes: ["No duplicate records", "Imports merged cleanly", "One record per customer"],
    platforms: [],
    description: "Before anything is imported, check it against my existing customers and merge it into the record I already have.",
  },
  {
    title: "Stale tag refresh",
    outcomes: ["Closed businesses dropped", "Changed details updated", "Old tags usable again"],
    platforms: ["google_maps", "google_business"],
    description: "Every quarter, re-check an old tag, drop the businesses that closed, and update the ones whose details changed.",
  },
  {
    title: "Tag a segment",
    outcomes: ["Tag built from a description", "Pulled from your records", "Headcount reported back"],
    ready: true,
    platforms: [],
    description: "When I describe the people I want, tag them from my records and tell me how many made it in.",
  },
  {
    title: "Customer scoring by intent",
    outcomes: ["Every customer scored", "Hottest customers under one tag", "Follow-up where it counts"],
    platforms: [],
    description: "Score every customer on what they've opened and clicked, and move the hottest ones under their own tag.",
  },
  {
    title: "Monthly contact cleanup",
    outcomes: ["Duplicates merged", "Broken records fixed", "Six-month silent retired"],
    platforms: ["email"],
    description: "Every month, merge duplicate contacts, fix broken records, and retire the ones who haven't opened anything in six months so my sending reputation holds.",
  },
  // List health and what each list is worth.
  {
    title: "Monthly tag health report",
    outcomes: ["Every tag verified", "Valid, risky and dead shown", "Worst tag flagged first"],
    ready: true,
    platforms: ["email"],
    description: "Every month, verify each tag and tell me what share is valid, risky or dead, worst tag first.",
  },
  {
    title: "Tag quality scoreboard",
    outcomes: ["Tags ranked by results", "Opens, replies and deals", "Size stops fooling you"],
    ready: true,
    platforms: [],
    description: "Rank my tags by how they actually perform — opens, replies and deals — not by how big they are.",
  },
  {
    title: "Cost per customer tracking",
    outcomes: ["Cost per customer by tag", "Cost per closed deal", "Tags ranked weekly"],
    platforms: [],
    description: "Every week, work out what each tag cost me per customer and per closed deal, and rank them.",
  },
  {
    title: "Customers into Airtable",
    outcomes: ["Every new customer copied", "Source and status filled in", "One table you already use"],
    ready: true,
    platforms: ["airtable"],
    description: "Copy every new customer into my Airtable table with their source, status and contact details.",
  },
];
