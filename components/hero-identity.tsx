"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function HeroIdentity({ profile }: { profile: { role: string; intro: string } }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="hero-copy"
      initial={false}
      animate={reduceMotion === false ? { opacity: [0.72, 1], y: [6, 0] } : undefined}
      transition={{ duration: 0.48 }}
    >
      <h1 id="hero-heading">Machines learn<br /> from data.</h1>
      <p className="hero-claim">I build the intelligence that makes it possible.</p>
      <p className="role">{profile.role}</p>
      <p className="hero-intro">{profile.intro}</p>
      <div className="hero-actions">
        <a className="button button-primary" href="#work">Explore projects</a>
        <a className="button button-outline" href="/Vikas_Resume.pdf">View résumé <span className="file-label" aria-hidden="true">PDF</span></a>
      </div>
      <a className="hero-scroll" href="#work"><span aria-hidden="true">↓</span> Scroll to explore</a>
    </motion.div>
  );
}
