"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import portfolio from "@/data/portfolio.json";

const AccuracyChart = dynamic(() => import("./accuracy-chart"), { ssr: false });
const evaluation = portfolio.evaluation;

export function EvaluationSection() {
  const section = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!section.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "200px" });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} className="shell section-space evaluation-section" aria-labelledby="evaluation-heading" data-scroll-section>
      <div>
        <h2 id="evaluation-heading" data-scroll-heading>Model evaluation</h2>
        <p>Plant Disease Classifier top-1 accuracy on {evaluation.sampleSize} held-out PlantDoc field photos.</p>
        <dl className="evaluation-values">
          {evaluation.accuracy.map(({ label, score }) => <div key={label}><dt>{label}</dt><dd>{score}%</dd></div>)}
        </dl>
      </div>
      <div className="evaluation-chart" aria-hidden="true">
        {visible && <AccuracyChart values={evaluation.accuracy} />}
      </div>
    </section>
  );
}
