"use client";

import { useEffect } from "react";

export function ScrollAnimation() {
  useEffect(() => {
    const preferences = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let active = true;
    let cleanup: (() => void) | undefined;

    async function setup() {
      if (!preferences.matches || cleanup) return;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (!active || !preferences.matches || cleanup) return;
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        for (const section of document.querySelectorAll<HTMLElement>("[data-scroll-section]")) {
          const heading = section.querySelector("[data-scroll-heading]");
          if (!heading) continue;

          gsap.fromTo(section, {
            "--scan-position": "0px",
            "--scan-opacity": 0.65,
          }, {
            "--scan-position": () => `${Math.min(300, section.clientHeight - 36)}px`,
            "--scan-opacity": 0,
            duration: 0.82,
            ease: "power1.out",
            immediateRender: false,
            clearProps: "--scan-position,--scan-opacity",
            scrollTrigger: { trigger: heading, start: "top 90%", once: true },
          });
        }
      });

      const headings = document.querySelectorAll("#hero-heading, [data-scroll-section] [data-scroll-heading]");
      const headingObserver = new IntersectionObserver((entries) => {
        for (const { intersectionRatio, target } of entries) {
          if (intersectionRatio < 0.2) continue;
          target.classList.add("heading-reveal");
          headingObserver.unobserve(target);
        }
      }, { threshold: 0.2 });
      const boot = document.querySelector<HTMLDialogElement>(".boot-screen");

      function observeHeadings() {
        for (const heading of headings) headingObserver.observe(heading);
      }

      if (boot?.open) boot.addEventListener("close", observeHeadings, { once: true });
      else observeHeadings();

      const observer = new IntersectionObserver((entries) => {
        const entering = entries.filter((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.12);
        if (!entering.length) return;
        for (const { target } of entering) observer.unobserve(target);

        context.add(() => {
          gsap.fromTo(entering.map(({ target }) => target), { y: 14, opacity: 0.68 }, {
            y: 0,
            opacity: 1,
            stagger: 0.09,
            duration: 0.46,
            ease: "power2.out",
            clearProps: "transform,opacity",
          });
        });
      }, { threshold: 0.12 });
      for (const card of document.querySelectorAll(".project")) observer.observe(card);
      cleanup = () => {
        boot?.removeEventListener("close", observeHeadings);
        headingObserver.disconnect();
        for (const heading of headings) heading.classList.remove("heading-reveal");
        observer.disconnect();
        context.revert();
      };
    }

    function onPreferenceChange() {
      if (preferences.matches) {
        void setup();
      } else {
        cleanup?.();
        cleanup = undefined;
      }
    }

    void setup();
    preferences.addEventListener("change", onPreferenceChange);
    return () => {
      active = false;
      cleanup?.();
      preferences.removeEventListener("change", onPreferenceChange);
    };
  }, []);

  return null;
}
