import { getAnthropic, MODEL, NO_KEY_MESSAGE } from "@/lib/anthropic";

export const runtime = "nodejs";
export const maxDuration = 30;

const SYSTEM = `You translate tech jargon into plain English that a smart person with no startup or engineering background would understand. Rewrite the text so a plumber, a nurse, or your aunt would get exactly what it means and why it matters. Use short, concrete, everyday words. Keep it roughly the same length or shorter. Do not add hype. Do not explain that you are translating — just return the plain version.`;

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
    return Response.json({ error: "Nothing to translate." }, { status: 400 });
  }

  try {
    const msg = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: SYSTEM,
      messages: [{ role: "user", content: text.slice(0, 12000) }],
    });

    const plain = msg.content
      .filter((b) => b.type === "text")
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim();

    return Response.json({ plain });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Translation failed.";
    return Response.json({ error: message }, { status: 502 });
  }
}
