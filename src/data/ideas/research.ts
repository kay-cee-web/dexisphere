import type { Idea } from "@/types/idea";

/**
 * Finding things out. Most of this needs more of the open web than the agent's
 * tools reach today, so little of it is marked ready.
 */
export const RESEARCH: Idea[] = [
  {
    title: "ICP from my own customers",
    outcomes: ["Built from closed deals", "Size, industry and place", "What set them off"],
    ready: true,
    platforms: [],
    description: "Read my closed deals and describe the customer worth chasing: size, industry, place and what set them off.",
  },
  {
    title: "Product research",
    outcomes: ["Options compared", "Features, price and reviews", "One clear pick"],
    platforms: [],
    description: "When I share a use case, budget and must-haves, compare the options on features, pricing and reviews and recommend one.",
  },
  {
    title: "Competitor comparison",
    outcomes: ["Pricing and features compared", "Changes caught weekly", "Where you win and lose"],
    platforms: [],
    description: "Every week, check my competitors' sites and tell me when they change pricing or ship something; once a month, send the full comparison of where I win and lose.",
  },
  {
    title: "Market snapshot",
    outcomes: ["Businesses counted", "What they charge and who leads", "Worth the run or not"],
    platforms: ["google_maps"],
    description: "When I name a niche and a place, count the businesses in it, tell me what they charge and who leads, and say whether it's worth selling there.",
  },
  {
    title: "Answer from my own documents",
    outcomes: ["Answers from your files and site", "Source named every time", "Gaps flagged"],
    ready: true,
    platforms: [],
    description: "When I or a teammate ask how we do something, answer from the files and pages in the agent's Knowledge and say which one it came from.",
  },
  {
    title: "Question, answered with sources",
    outcomes: ["Answered in plain words", "Every claim sourced", "Disagreements shown"],
    platforms: [],
    description: "When I ask something I'd otherwise search for, answer it from credible sources, cite every claim and say where they disagree.",
  },
  {
    title: "Pricing sense check",
    outcomes: ["Comparable prices found", "Where yours sits", "Price with confidence"],
    platforms: [],
    description: "When I'm setting a price, tell me what comparable businesses charge and where mine sits.",
  },
  {
    title: "Objection library",
    outcomes: ["Recurring objections listed", "Answers that worked", "Built from real replies"],
    ready: true,
    platforms: [],
    description: "Read my replies and write down the objections that keep coming back, with the answer that worked.",
  },
  {
    title: "User research themes",
    outcomes: ["Themes ranked by frequency", "The best quote for each", "From interviews and reviews"],
    ready: true,
    platforms: [],
    description: "Turn interviews, replies and reviews into themes ranked by how often they came up, with the quote that says each one best.",
  },
];
