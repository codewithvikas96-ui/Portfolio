"use client";

import { type FormEvent, useRef, useState } from "react";
import type { PortfolioAnswer } from "@/lib/assistant";

const suggestions = ["How accurate was Digit Lab?", "How does ECHO search documents?"];

export function Assistant() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<PortfolioAnswer | null>(null);
  const [asked, setAsked] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);

  async function ask(value: string) {
    const prompt = value.trim();
    if (!prompt || inFlight.current) return;
    inFlight.current = true;
    setQuestion(prompt);
    setAsked(prompt);
    setAnswer(null);
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: prompt }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "The portfolio assistant is unavailable. Try again shortly.");
        return;
      }
      setAnswer(result as PortfolioAnswer);
    } catch {
      setError("The portfolio assistant is unavailable. Try again shortly.");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(question);
  }

  return (
    <section className="shell section-space assistant-section" id="assistant" aria-labelledby="assistant-heading" data-scroll-section>
      <div>
        <h2 id="assistant-heading" data-scroll-heading>Portfolio assistant</h2>
        <p>Ask about a project, a result, or the tools Vikas used.</p>
      </div>
      <div className="assistant-panel grid min-w-0 gap-4">
        <form className="grid gap-2" onSubmit={submit}>
          <label htmlFor="portfolio-question" className="text-sm font-semibold">Your question</label>
          <div className="assistant-form">
            <input id="portfolio-question" value={question} maxLength={400} onChange={(event) => setQuestion(event.target.value)} placeholder="What did Vikas build with PyTorch?" required />
            <button className="button button-primary" disabled={pending || !question.trim()} type="submit">Ask</button>
          </div>
        </form>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <button type="button" className="assistant-suggestion" key={suggestion} disabled={pending} onClick={() => void ask(suggestion)}>{suggestion}</button>
          ))}
        </div>
        <div className="assistant-response" aria-live="polite" aria-busy={pending}>
          {pending && <p>Looking up portfolio sources…</p>}
          {error && <p>{error}</p>}
          {answer && (
            <>
              <p className="mb-2 text-sm text-cyan">{asked}</p>
              <p>{answer.text}</p>
              {answer.sources.length > 0 && (
                <ul className="mt-3 grid gap-3" aria-label="Portfolio sources">
                  {answer.sources.map((source) => <li key={source.id}>
                    <a className="text-link" href={source.href}>{source.title}</a>
                    {answer.mode === "retrieved" && <p>{source.excerpt}</p>}
                  </li>)}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
