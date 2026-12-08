"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { NeuralBackdrop } from "./neural-backdrop";

const NeuralScene = dynamic(() => import("./neural-scene"), {
  ssr: false,
  loading: () => <div className="scene-placeholder" aria-hidden="true" />,
});

export function NetworkPanel() {
  const panel = useRef<HTMLElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const reduceMotion = useReducedMotion();
  const playing = !paused && !reduceMotion;

  useEffect(() => {
    if (!panel.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setLoaded(true);
    });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <NeuralBackdrop playing={playing} />
      <figure className="hero-figure" ref={panel}>
        <div className="figure-top">
          <span><span className="signal" aria-hidden="true" />Neural network</span>
          {!reduceMotion && (
            <button className="motion-toggle" type="button" onClick={() => setPaused((value) => !value)}>
              {paused ? "Play motion" : "Pause motion"}
            </button>
          )}
        </div>
        <div className="figure-body">
          {!loaded && <div className="scene-placeholder" aria-hidden="true" />}
          {loaded && (unavailable
            ? <NeuralBackdrop playing={visible && playing} inPanel />
            : <NeuralScene playing={visible && playing} onUnavailable={setUnavailable} />)}
          <div className="figure-labels" aria-hidden="true"><span>Input</span><span>Hidden layers</span><span>Output</span></div>
        </div>
        <figcaption>
          <div className="figure-stat"><strong>97.78%</strong><span>Digit Lab accuracy on 270 held-out images</span></div>
          <a href="#digit-lab">View Digit Lab</a>
        </figcaption>
      </figure>
    </>
  );
}
