import * as cheerio from "cheerio";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  let url = "";
  try {
    ({ url } = await req.json());
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!url || typeof url !== "string") {
    return Response.json({ error: "No URL provided." }, { status: 400 });
  }

  // Normalize + validate to http(s) only.
  let parsed: URL;
  try {
    parsed = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
    if (!/^https?:$/.test(parsed.protocol)) throw new Error("bad protocol");
  } catch {
    return Response.json({ error: "That doesn't look like a valid URL." }, { status: 400 });
  }

  let html = "";
  try {
    const res = await fetch(parsed.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; JargonwayBot/1.0; +https://jargonway.app)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      return Response.json(
        { error: `Couldn't fetch the page (HTTP ${res.status}).` },
        { status: 502 },
      );
    }
    html = await res.text();
  } catch {
    return Response.json(
      { error: "Couldn't reach that page. Try pasting the text instead." },
      { status: 502 },
    );
  }

  const $ = cheerio.load(html);
  const title = $("title").first().text().trim() || parsed.hostname;

  // Strip the non-content chrome, then pull readable text.
  $("script, style, noscript, svg, nav, footer, header, form, iframe").remove();
  const root = $("main").length ? $("main") : $("body");
  const text = root
    .text()
    .replace(/[ \t\r\f]+/g, " ")
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, 12000);

  if (text.length < 20) {
    return Response.json(
      { error: "Couldn't extract readable text (the page may be JavaScript-rendered)." },
      { status: 422 },
    );
  }

  return Response.json({ text, title });
}
