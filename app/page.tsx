"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { findHits, SEVERITY_COLORS, type Severity } from "@/lib/jargon";
import { tierForScore } from "@/lib/tiers";
import { EXAMPLES } from "@/lib/examples";

type ScoreResult = {
  score: number;
  tier: string;
  flavor: string;
  verdict: string;
  rationale: string;
  worstOffenders: { phrase: string; gloss: string }[];
};

const SEVERITIES: Severity[] = ["mild", "medium", "spicy", "nuclear"];

export default function Home() {
  const [mode, setMode] = useState<"paste" | "url">("paste");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");

  const [result, setResult] = useState<ScoreResult | null>(null);
  const [translation, setTranslation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [loadingScore, setLoadingScore] = useState(false);
  const [loadingUrl, setLoadingUrl] = useState(false);
  const [loadingTranslate, setLoadingTranslate] = useState(false);

  const lastScored = useRef<string>("");
  const backdropRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  const hits = useMemo(() => findHits(text), [text]);

  async function score(t: string) {
    const trimmed = t.trim();
    if (trimmed.length < 3 || trimmed === lastScored.current) return;
    lastScored.current = trimmed;
    setLoadingScore(true);
    setError(null);
    setTranslation(null);
    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scoring failed.");
      setResult(data as ScoreResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scoring failed.");
    } finally {
      setLoadingScore(false);
    }
  }

  // Debounced auto-score after typing stops.
  useEffect(() => {
    const trimmed = text.trim();
    if (trimmed.length < 20 || trimmed === lastScored.current) return;
    const id = setTimeout(() => score(text), 1200);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  async function fetchUrl() {
    if (!url.trim()) return;
    setLoadingUrl(true);
    setError(null);
    try {
      const res = await fetch("/api/fetch-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Fetch failed.");
      setMode("paste");
      setText(data.text);
      lastScored.current = "";
    } catch (e) {
      setError(e instanceof Error ? e.message : "Fetch failed.");
    } finally {
      setLoadingUrl(false);
    }
  }

  async function translate() {
    if (text.trim().length < 3) return;
    setLoadingTranslate(true);
    setError(null);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Translation failed.");
      setTranslation(data.plain);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Translation failed.");
    } finally {
      setLoadingTranslate(false);
    }
  }

  function loadExample(key: string) {
    const ex = EXAMPLES.find((e) => e.key === key);
    if (!ex) return;
    setMode("paste");
    setText(ex.text);
    setResult(null);
    setTranslation(null);
    lastScored.current = "";
  }

  function syncScroll() {
    if (backdropRef.current && taRef.current) {
      backdropRef.current.scrollTop = taRef.current.scrollTop;
      backdropRef.current.scrollLeft = taRef.current.scrollLeft;
    }
  }

  const tier = result ? tierForScore(result.score) : null;
  const counts = SEVERITIES.map(
    (s) => hits.filter((h) => h.severity === s).length,
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
          The Jargonway App
        </h1>
        <p className="mt-1 text-neutral-500">
          Paste a tweet or a website. Find out who could actually understand it,
          from a plumber to a Sand Hill Road partner.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.key}
              onClick={() => loadExample(ex.key)}
              className="rounded-full border border-neutral-300 bg-white px-3 py-1 text-sm font-medium text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-50"
            >
              {ex.label} <span className="text-neutral-400">· {ex.source}</span>
            </button>
          ))}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* INPUT PANEL */}
        <section>
          <div className="mb-2 flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-neutral-300 p-0.5">
              {(["paste", "url"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`rounded-md px-3 py-1 text-sm font-medium transition ${
                    mode === m
                      ? "bg-neutral-900 text-white"
                      : "text-neutral-600 hover:text-neutral-900"
                  }`}
                >
                  {m === "paste" ? "Paste text" : "Fetch URL"}
                </button>
              ))}
            </div>
            {text && (
              <button
                onClick={() => {
                  setText("");
                  setResult(null);
                  setTranslation(null);
                }}
                className="ml-auto text-sm text-neutral-400 hover:text-neutral-700"
              >
                Clear
              </button>
            )}
          </div>

          {mode === "url" ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchUrl()}
                placeholder="paste a link, e.g. humanlayer.dev"
                className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 outline-none focus:border-neutral-500"
              />
              <button
                onClick={fetchUrl}
                disabled={loadingUrl}
                className="rounded-lg bg-neutral-900 px-4 py-2 font-medium text-white disabled:opacity-50"
              >
                {loadingUrl ? "Fetching…" : "Fetch"}
              </button>
            </div>
          ) : (
            <div className="highlight-wrap">
              <div ref={backdropRef} className="highlight-backdrop" aria-hidden>
                {renderBackdrop(text, hits)}
              </div>
              <textarea
                ref={taRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onScroll={syncScroll}
                spellCheck={false}
                placeholder="Paste a tweet, a landing page, a cold email…"
                className="highlight-input"
              />
            </div>
          )}

          {/* Legend */}
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
            {SEVERITIES.map((s, i) => (
              <span key={s} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-3 w-3 rounded-sm"
                  style={{ background: SEVERITY_COLORS[s].bg }}
                />
                {SEVERITY_COLORS[s].label} ({counts[i]})
              </span>
            ))}
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={() => score(text)}
              disabled={loadingScore || text.trim().length < 3}
              className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {loadingScore ? "Scoring…" : "Score it"}
            </button>
            <button
              onClick={translate}
              disabled={loadingTranslate || text.trim().length < 3}
              className="rounded-lg border border-neutral-300 px-4 py-2 font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
            >
              {loadingTranslate ? "Translating…" : "Translate to human"}
            </button>
          </div>

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {translation && (
            <div className="mt-4 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
              <h3 className="mb-1 text-sm font-semibold text-neutral-500">
                In plain human
              </h3>
              <p className="whitespace-pre-wrap text-neutral-800">{translation}</p>
            </div>
          )}
        </section>

        {/* RESULTS PANEL */}
        <section>
          {result && tier ? (
            <div className="rounded-2xl border border-neutral-200 p-5">
              <Gauge score={result.score} color={tier.color} loading={loadingScore} />
              <div className="mt-4">
                <div
                  className="text-2xl font-black leading-tight"
                  style={{ color: tier.color }}
                >
                  {tier.name}
                </div>
                <div className="mt-0.5 text-sm text-neutral-500">
                  {result.flavor} dialect · {tier.blurb}
                </div>
              </div>
              <p className="mt-3 border-l-2 border-neutral-300 pl-3 italic text-neutral-700">
                “{result.verdict}”
              </p>
              <p className="mt-3 text-sm text-neutral-600">{result.rationale}</p>

              {result.worstOffenders.length > 0 && (
                <div className="mt-4">
                  <h3 className="mb-2 text-sm font-semibold text-neutral-500">
                    Worst offenders
                  </h3>
                  <ul className="space-y-2">
                    {result.worstOffenders.map((o, i) => (
                      <li key={i} className="text-sm">
                        <span className="font-semibold text-neutral-900">
                          {o.phrase}
                        </span>
                        <span className="text-neutral-500"> — {o.gloss}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="flex h-full min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 p-6 text-center text-neutral-400">
              {loadingScore ? (
                <p>Reading the room…</p>
              ) : (
                <p>
                  Your jargon score shows up here. Paste something or try an
                  example above.
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function Gauge({
  score,
  color,
  loading,
}: {
  score: number;
  color: string;
  loading: boolean;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(score)));
  return (
    <div>
      <div className="flex items-end justify-between">
        <span className="text-sm font-medium text-neutral-500">Jargon Score</span>
        <span
          className="text-4xl font-black tabular-nums"
          style={{ color, opacity: loading ? 0.4 : 1 }}
        >
          {pct}
          <span className="text-lg text-neutral-400">/100</span>
        </span>
      </div>
      <div className="relative mt-2 h-3 w-full overflow-hidden rounded-full bg-gradient-to-r from-green-400 via-amber-400 to-purple-600">
        <div
          className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white shadow"
          style={{ left: `${pct}%`, background: color, transition: "left 0.4s ease" }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-neutral-400">
        <span>plumber</span>
        <span>VC</span>
      </div>
    </div>
  );
}

function renderBackdrop(
  text: string,
  hits: { start: number; end: number; severity: Severity }[],
) {
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  hits.forEach((h, i) => {
    if (h.start > cursor) nodes.push(text.slice(cursor, h.start));
    nodes.push(
      <mark
        key={i}
        style={{ background: SEVERITY_COLORS[h.severity].bg, color: "inherit" }}
      >
        {text.slice(h.start, h.end)}
      </mark>,
    );
    cursor = h.end;
  });
  // Trailing space keeps the backdrop height in sync when text ends on a newline.
  nodes.push(text.slice(cursor) + " ");
  return nodes;
}
