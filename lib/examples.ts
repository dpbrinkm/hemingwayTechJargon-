// Bundled low/high demo pair. rundemon sells AI to tradespeople in plain words
// (~14); humanlayer sells AI to engineers who already speak the dialect (~84).

export type Example = { key: string; label: string; source: string; text: string };

export const EXAMPLES: Example[] = [
  {
    key: "plain",
    label: "Try a plain one",
    source: "rundemon.ai",
    text: `The back office you can't afford to hire — for HVAC, Plumbing, Electrical, Automotive, Construction, Pest Control, Roofing, Landscaping, Painting, Handyman, and Flooring businesses.

Give it a job. Not a chatbot. A teammate with its own computer. It's all one teammate — not six subscriptions. Built for people who'd rather be doing their actual job.

Most "AI" is a chat box that forgets you and can't touch the real world. Demon AI gets its own machine — so it can actually run things, not just talk about them.

Free to try. No card. Live in 2 minutes.`,
  },
  {
    key: "spicy",
    label: "Try a spicy one",
    source: "humanlayer.dev",
    text: `Token Smarter, not Harder. HumanLayer is an AI IDE, collaboration platform, and building blocks for your software factory.

HumanLayer enables engineers solving hard problems in complex codebases to ship 2-3x faster across the entire SDLC, while still maintaining rigorous standards for code quality and architecture.

Bring your own subscription — plug in your Claude, Codex, and other AI subscriptions or API keys. No separate per-token bill to reason about.

Do not outsource the thinking. Structured six-phase workflows turn fuzzy intent into shipped code, with checkpoints your team can verify. Comment-Driven Design Reviews let teams catch issues before they become 2,000 lines of code, through real-time human-agent collaboration on artifacts.

Everyone from YC startups to the Fortune 500 uses HumanLayer to ship faster without sacrificing code quality.`,
  },
];
