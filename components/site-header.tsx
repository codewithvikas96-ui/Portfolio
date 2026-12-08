"use client";

import { useEffect, useRef } from "react";

export function SiteHeader({ name }: { name: string }) {
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const root = document.documentElement;
    const updateHeaderHeight = () => {
      root.style.setProperty("--header-height", `${header.getBoundingClientRect().height}px`);
    };

    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(header, { box: "border-box" });

    return () => {
      observer.disconnect();
      root.style.removeProperty("--header-height");
    };
  }, []);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="shell header-inner">
        <a className="wordmark" href="#top" aria-label={`${name}, home`}>
          <span className="monogram" aria-hidden="true">&gt;_</span>
          <span>{name}</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#work">Projects</a>
          <a href="#about">About</a>
          <a href="#assistant">Assistant</a>
          <a className="nav-contact" href="#contact">Contact</a>
        </nav>
      </div>
    </header>
  );
}
