import { getAnthropic, MODEL, NO_KEY_MESSAGE } from "@/lib/anthropic";

export const runtime = "nodejs";
export const maxDuration = 30;

const SYSTEM = `You are the scoring engine for a parody of the Hemingway readability app. Instead of reading grade level, you rate TECH JARGON — specifically the "comprehension gap": how much insider tech context a reader needs to understand what a piece of text is actually saying and why it matters.

Crucial: score the CONCEPTS, not just the vocabulary. Text can use plain everyday words yet still require deep insider knowledge (e.g. "a teammate with its own computer" is plain English but assumes you know what an autonomous AI agent is). That should still score high. Conversely, text that explains an advanced idea in terms a newcomer could follow should score low.

Map the text to a 0-100 score and one of these six persona tiers (the tier is whoever could comfortably understand it):
- 0-15  Blue-collar / plain English
- 16-35 Normal internet
- 36-55 Startup employee
- 56-72 Founder on Twitter
- 73-88 Seed-stage VC
- 89-100 Sand Hill Road partner

Also identify a "flavor" of the jargon (e.g. "plain", "engineer", "VC", "enterprise", "crypto", "marketing") — the dialect it's written in.

Keep the verdict short and dry-witted, never mean. worstOffenders should be the specific phrases or ideas that most require insider context, each with a one-line plain-English gloss of what it actually means. Return 0 offenders for genuinely plain text.`;

const TOOL = {
  name: "report_jargon",
  description: "Report the tech-jargon comprehension score for the text.",
  input_schema: {
    type: "object" as const,
    properties: {
      score: { type: "number", description: "0-100 comprehension-gap score" },
      tier: { type: "string", description: "One of the six persona tier names" },
      flavor: {
        type: "string",
        description: "The dialect of the jargon, e.g. plain / engineer / VC / enterprise / crypto / marketing",
      },
      verdict: { type: "string", description: "One short, dry-witted sentence" },
      rationale: {
        type: "string",
        description: "1-2 sentences explaining the score",
      },
      worstOffenders: {
        type: "array",
        items: {
          type: "object",
          properties: {
            phrase: { type: "string" },
            gloss: { type: "string", description: "Plain-English meaning" },
          },
          required: ["phrase", "gloss"],
        },
      },
    },
    required: ["score", "tier", "flavor", "verdict", "rationale", "worstOffenders"],
  },
};

export async function POST(req: Request) {
  const anthropic = getAnthropic();
  if (!anthropic) {
    return Response.json({ error: NO_KEY_MESSAGE }, { status: 503 });
  }

  let text = "";
  try {
    ({ text } = await req.json());
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!text || typeof text !== "string" || text.trim().length < 3) {
    return Response.json({ error: "Give me some text to score." }, { status: 400 });
  }

  const clipped = text.slice(0, 12000);

  try {
    const msg = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: SYSTEM,
      tools: [TOOL],
      tool_choice: { type: "tool", name: "report_jargon" },
      messages: [{ role: "user", content: `Score this text:\n\n"""\n${clipped}\n"""` }],
    });

    const block = msg.content.find((b) => b.type === "tool_use");
    if (!block || block.type !== "tool_use") {
      return Response.json({ error: "Model did not return a score." }, { status: 502 });
    }

    return Response.json(block.input);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Scoring failed.";
    return Response.json({ error: message }, { status: 502 });
  }
}
