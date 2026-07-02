// The persona ladder: a single axis from plain English to pure VC deck-speak.
// The score (0-100) measures the "comprehension gap" — how much insider tech
// context a reader needs to understand what a piece of text is actually saying.

export type Tier = {
  min: number;
  max: number;
  name: string;
  blurb: string;
  color: string; // used for the gauge + tier label
};

export const TIERS: Tier[] = [
  {
    min: 0,
    max: 15,
    name: "Blue-collar / plain English",
    blurb: "A plumber could read this on a job site and know exactly what you mean.",
    color: "#2f9e44",
  },
  {
    min: 16,
    max: 35,
    name: "Normal internet",
    blurb: "Anyone who's used a phone gets it. No decoder ring required.",
    color: "#66a80f",
  },
  {
    min: 36,
    max: 55,
    name: "Startup employee",
    blurb: "Fluent in office-speak. You've sat through the all-hands.",
    color: "#f08c00",
  },
  {
    min: 56,
    max: 72,
    name: "Founder on Twitter",
    blurb: "Every sentence is a subtweet about grit. Building in public.",
    color: "#e8590c",
  },
  {
    min: 73,
    max: 88,
    name: "Seed-stage VC",
    blurb: "You can hear the pitch deck. Understanding requires a subscription to the discourse.",
    color: "#d6336c",
  },
  {
    min: 89,
    max: 100,
    name: "Sand Hill Road partner",
    blurb: "This is not English. This is a term sheet that learned to speak.",
    color: "#7048e8",
  },
];

export function tierForScore(score: number): Tier {
  const s = Math.max(0, Math.min(100, Math.round(score)));
  return TIERS.find((t) => s >= t.min && s <= t.max) ?? TIERS[TIERS.length - 1];
}
