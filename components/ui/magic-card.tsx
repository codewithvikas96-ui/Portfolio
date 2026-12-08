"use client";

// Adapted from Magic UI's Magic Card. See MAGIC-UI-LICENSE.txt.
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function MagicCard({ children, className }: { children: ReactNode; className?: string }) {
  const x = useMotionValue(-250);
  const y = useMotionValue(-250);
  const tiltX = useSpring(0, { stiffness: 260, damping: 25 });
  const tiltY = useSpring(0, { stiffness: 260, damping: 25 });
  const reduceMotion = useReducedMotion();
  const [touchActive, setTouchActive] = useState(false);
  const releaseTimer = useRef<number | undefined>(undefined);
  const background = useMotionTemplate`radial-gradient(260px circle at ${x}px ${y}px, #a1ff632e, #7ce9e00d 54%, transparent 100%)`;

  useEffect(() => {
    return () => window.clearTimeout(releaseTimer.current);
  }, []);

  function reset() {
    tiltX.set(0);
    tiltY.set(0);
  }

  function updatePosition(event: PointerEvent<HTMLDivElement>) {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const localX = Math.max(0, Math.min(width, event.clientX - left));
    const localY = Math.max(0, Math.min(height, event.clientY - top));
    x.set(localX);
    y.set(localY);
    tiltX.set((0.5 - localY / height) * 9);
    tiltY.set((localX / width - 0.5) * 9);
  }

  function endTouch() {
    window.clearTimeout(releaseTimer.current);
    setTouchActive(false);
    reset();
  }

  return (
    <div
      className={cn("magic-card-hit", className)}
      data-touch-active={touchActive || undefined}
      onPointerDown={(event) => {
        if (reduceMotion || event.pointerType === "mouse" || !event.isPrimary) return;
        window.clearTimeout(releaseTimer.current);
        setTouchActive(true);
        updatePosition(event);
      }}
      onPointerMove={(event) => {
        if (reduceMotion || (event.pointerType !== "mouse" && (!touchActive || !event.isPrimary))) return;
        updatePosition(event);
      }}
      onPointerUp={(event) => {
        if (reduceMotion || event.pointerType === "mouse" || !event.isPrimary) return;
        window.clearTimeout(releaseTimer.current);
        releaseTimer.current = window.setTimeout(endTouch, 230);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") reset();
      }}
      onPointerCancel={endTouch}
    >
      <motion.div
        className="magic-card"
        style={{ rotateX: reduceMotion ? 0 : tiltX, rotateY: reduceMotion ? 0 : tiltY }}
      >
        <motion.div className="magic-card-spotlight" aria-hidden="true" style={{ background }} />
        <div className="magic-card-edge" aria-hidden="true" />
        {children}
      </motion.div>
    </div>
  );
}
