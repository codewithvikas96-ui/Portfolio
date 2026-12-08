"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const bootKey = "vikas-portfolio-boot-seen";
const bootDuration = 1550;

export function BootSequence() {
  const dialog = useRef<HTMLDialogElement>(null);
  const shouldBoot = useRef<boolean | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const screen = dialog.current;
    if (reduceMotion || !screen || typeof screen.showModal !== "function") return;

    if (shouldBoot.current === null) {
      try {
        shouldBoot.current = sessionStorage.getItem(bootKey) === null;
        if (shouldBoot.current) sessionStorage.setItem(bootKey, "1");
      } catch {
        shouldBoot.current ??= true;
      }
    }
    if (!shouldBoot.current) return;

    screen.showModal();
    const timer = window.setTimeout(() => screen.close(), bootDuration);
    return () => {
      window.clearTimeout(timer);
      if (screen.open) screen.close();
    };
  }, [reduceMotion]);

  return (
    <dialog
      ref={dialog}
      className="boot-screen"
      aria-labelledby="boot-heading"
      onClose={(event) => {
        if (!event.currentTarget.open) shouldBoot.current = false;
      }}
    >
      <div className="boot-panel">
        <div className="boot-top">
          <code>~/ initialize</code>
          <form method="dialog"><button className="motion-toggle" type="submit">Skip intro</button></form>
        </div>
        <h2 id="boot-heading">Portfolio startup</h2>
        <div className="boot-status" aria-hidden="true">
          <span>Loading profile</span>
          <span>Opening Project Vault</span>
        </div>
        <div className="boot-progress" aria-hidden="true"><span /></div>
      </div>
    </dialog>
  );
}
