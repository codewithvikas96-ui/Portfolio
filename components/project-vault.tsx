"use client";

import { useEffect, useRef, useState } from "react";
import { MagicCard } from "@/components/ui/magic-card";
import type portfolio from "@/data/portfolio.json";

const filters = {
  all: "All",
  ml: "Machine learning",
  search: "Search",
  analytics: "Analytics",
};

type Filter = keyof typeof filters;
type Project = (typeof portfolio.projects)[number];

export function ProjectVault({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const filterGroup = useRef<HTMLDivElement>(null);
  const shown = projects.filter((project) => filter === "all" || project.category === filter);

  useEffect(() => {
    const group = filterGroup.current;
    if (!group) return;
    const selected = group.querySelector<HTMLInputElement>("input:checked");
    if (selected) setFilter(selected.value as Filter);

    function revealProject(id: string) {
      const target = projects.find((project) => project.id === id);
      const active = group?.querySelector<HTMLInputElement>("input:checked")?.value;
      if (!target || !active || active === "all" || target.category === active) return;
      const all = group?.querySelector<HTMLInputElement>('input[value="all"]');
      if (all) all.checked = true;
      setFilter("all");
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    }

    function followHash() {
      revealProject(window.location.hash.slice(1));
    }

    function followSameHash(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (link && link.origin === window.location.origin && link.pathname === window.location.pathname && link.hash === window.location.hash) {
        revealProject(link.hash.slice(1));
      }
    }

    window.addEventListener("hashchange", followHash);
    document.addEventListener("click", followSameHash);
    return () => {
      window.removeEventListener("hashchange", followHash);
      document.removeEventListener("click", followSameHash);
    };
  }, [projects]);

  return (
    <section className="shell work section-space" id="work" aria-labelledby="work-heading" data-scroll-section>
      <div className="section-heading">
        <h2 id="work-heading" data-scroll-heading>Project Vault</h2>
        <div className="filters" ref={filterGroup} role="group" aria-label="Filter projects">
          {Object.entries(filters).map(([key, label]) => (
            <label key={key}>
              <input
                className="sr-only"
                type="radio"
                name="project-category"
                value={key}
                defaultChecked={key === "all"}
                onChange={() => setFilter(key as Filter)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
        <p className="sr-only" role="status">{shown.length} {shown.length === 1 ? "project" : "projects"} shown.</p>
      </div>
      <div className="project-grid">
        {projects.map((project, index) => (
          <article
            className={"project" + (index < 2 ? " project-featured" : "")}
            id={project.id}
            key={project.id}
            data-category={project.category}
            hidden={filter !== "all" && project.category !== filter}
          >
            <MagicCard>
              <div className="project-body">
                <p className="project-category">{project.field}</p>
                <h3>{project.name}</h3>
                <p className="project-description"><strong>Problem</strong> {project.problem}</p>
                <p className="project-description"><strong>Solution</strong> {project.description}</p>
                <p className="project-result"><strong>{project.metric}</strong> {project.result}</p>
                <ul className="tags" aria-label="Technologies">{project.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
                <details><summary>Project details</summary><p>{project.details}</p></details>
                <div className="project-links">
                  {project.links.map((link) => <a className="text-link" href={link.url} key={link.url} aria-label={link.ariaLabel}>{link.label}</a>)}
                </div>
              </div>
            </MagicCard>
          </article>
        ))}
      </div>
    </section>
  );
}
