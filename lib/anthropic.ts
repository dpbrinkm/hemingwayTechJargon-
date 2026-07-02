import Anthropic from "@anthropic-ai/sdk";

// Sonnet is the sweet spot here: smart enough to judge conceptual jargon, fast
// and cheap enough to call on every score. Override with ANTHROPIC_MODEL if needed.
export const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";

let client: Anthropic | null = null;

/** Returns the shared Anthropic client, or null if no API key is configured. */
export function getAnthropic(): Anthropic | null {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  if (!client) client = new Anthropic({ apiKey });
  return client;
}

export const NO_KEY_MESSAGE =
  "ANTHROPIC_API_KEY is not set. Add it to .env.local and restart the dev server.";
