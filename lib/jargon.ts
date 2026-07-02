// The jargon dictionary is for HIGHLIGHTING ONLY. It never computes the score —
// Claude does that (see /api/score), because the hardest jargon is conceptual,
// not lexical. This just paints the surface buzzwords so the page feels alive
// before Claude answers.

export type Severity = "mild" | "medium" | "spicy" | "nuclear";

export const SEVERITY_COLORS: Record<Severity, { bg: string; label: string }> = {
  mild: { bg: "rgba(102, 168, 15, 0.22)", label: "Mild — leaked into normal speech" },
  medium: { bg: "rgba(240, 140, 0, 0.24)", label: "Medium — office / startup-speak" },
  spicy: { bg: "rgba(232, 89, 12, 0.26)", label: "Spicy — founder-on-Twitter" },
  nuclear: { bg: "rgba(112, 72, 232, 0.28)", label: "Nuclear — pure VC / deck-speak" },
};

// Each term is matched case-insensitively as a whole word/phrase.
const DICTIONARY: Record<Severity, string[]> = {
  mild: [
    "platform", "scale", "scalable", "onboard", "onboarding", "bandwidth",
    "ecosystem", "stack", "deploy", "ship", "iterate", "workflow", "cloud",
    "API", "SaaS", "dashboard", "integration", "seamless", "robust",
    "chatbot", "chat box", "AI", "agent", "LLM", "automation",
  ],
  medium: [
    "leverage", "synergy", "north star", "low-hanging fruit", "circle back",
    "double-click", "deep dive", "boil the ocean", "move the needle",
    "touch base", "take it offline", "actionable", "holistic", "streamline",
    "best-in-class", "value-add", "cross-functional", "alignment", "ideate",
    "operationalize", "bleeding edge", "mission-critical", "frictionless",
  ],
  spicy: [
    "moat", "product-led growth", "PLG", "10x", "zero to one", "default alive",
    "vibes", "first principles", "flywheel", "network effects",
    "product-market fit", "PMF", "growth hacking", "unfair advantage",
    "disrupt", "disruptive", "unicorn", "hockey stick", "land and expand",
    "dogfooding", "second brain", "building in public", "ship fast",
  ],
  nuclear: [
    "TAM", "SAM", "SOM", "power law", "asymmetric upside", "thesis-driven",
    "picks and shovels", "pre-revenue", "p99", "blitzscale", "term sheet",
    "cap table", "ARR", "MRR", "burn rate", "runway", "down round",
    "liquidity event", "secondaries", "SDLC", "tokenomics", "pro rata",
    "SAFE note", "409A", "carry", "software factory", "per-token",
  ],
};

export type Hit = { start: number; end: number; term: string; severity: Severity };

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Longest-first so multi-word phrases win over their component words, and so a
// more-severe long phrase isn't clobbered by a short mild hit inside it.
type Entry = { term: string; severity: Severity; re: RegExp };
const ENTRIES: Entry[] = (Object.entries(DICTIONARY) as [Severity, string[]][])
  .flatMap(([severity, terms]) => terms.map((term) => ({ term, severity })))
  .sort((a, b) => b.term.length - a.term.length)
  .map((e) => ({
    ...e,
    re: new RegExp(`(?<![\\w-])${escapeRegExp(e.term)}(?![\\w-])`, "gi"),
  }));

/** Find every buzzword hit, resolving overlaps in favor of the earlier/longer match. */
export function findHits(text: string): Hit[] {
  const taken: boolean[] = new Array(text.length).fill(false);
  const hits: Hit[] = [];

  for (const entry of ENTRIES) {
    entry.re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = entry.re.exec(text)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      let overlaps = false;
      for (let i = start; i < end; i++) {
        if (taken[i]) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;
      for (let i = start; i < end; i++) taken[i] = true;
      hits.push({ start, end, term: m[0], severity: entry.severity });
    }
  }

  return hits.sort((a, b) => a.start - b.start);
}
