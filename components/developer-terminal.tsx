"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";

type Props = {
  profile: { name: string; degree: string; school: string; tools: string[]; email: string };
  projectNames: string[];
};

type Entry = { command: string | null; response: string };

export function DeveloperTerminal({ profile, projectNames }: Props) {
  const [command, setCommand] = useState("");
  const [entries, setEntries] = useState<Entry[]>([
    { command: null, response: "Type help to list available commands." },
  ]);
  const output = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [entries]);

  function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const key = command.trim().toLowerCase();
    setCommand("");
    input.current?.focus();
    if (!key) return;
    if (key === "clear") {
      setEntries([]);
      return;
    }

    const commands = new Map([
      ["help", "Commands: help, about, projects, skills, contact, clear"],
      ["about", `${profile.name} is pursuing a ${profile.degree} at ${profile.school}.`],
      ["projects", projectNames.join(", ") + "."],
      ["skills", profile.tools.join(", ") + ", and semantic search."],
      ["contact", "Email: " + profile.email],
    ]);

    setEntries((history) => [...history.slice(-47), {
      command: key,
      response: commands.get(key) ?? "Unknown command. Type help to list available commands.",
    }]);
  }

  return (
    <section className="shell section-space terminal-section" id="terminal" aria-labelledby="terminal-heading" data-scroll-section>
      <div>
        <h2 id="terminal-heading" data-scroll-heading>Developer terminal</h2>
        <p>Explore the portfolio with a few commands.</p>
      </div>
      <div className="terminal">
        <div className="terminal-top"><span className="terminal-lights" aria-hidden="true" />neural-root / terminal</div>
        <div className="terminal-output" ref={output} id="terminal-output" role="log" aria-label="Terminal output" tabIndex={0}>
          {entries.map(({ command, response }, index) => (
            <div key={index} className="mt-2 first:mt-0">
              {command && <p><code>~/ &gt; {command}</code></p>}
              <p>{response}</p>
            </div>
          ))}
        </div>
        <form className="terminal-form" onSubmit={run}>
          <label htmlFor="terminal-command"><span aria-hidden="true">~/ &gt;</span><span className="sr-only">Portfolio command</span></label>
          <input ref={input} id="terminal-command" value={command} onChange={(event) => setCommand(event.target.value)} maxLength={32} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="help" aria-controls="terminal-output" />
          <button type="submit">Run</button>
        </form>
      </div>
    </section>
  );
}
