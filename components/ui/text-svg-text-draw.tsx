import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

// Stroke paths from the supplied SvgTextDraw, with capitals for the Practice title.
const letterPaths: Record<string, string> = {
    a: "M 10 30 Q 10 10, 25 10 Q 40 10, 40 25 Q 40 40, 25 40 Q 15 40, 10 35 M 40 10 L 40 40",
    b: "M 10 0 L 10 40 M 10 20 Q 10 10, 20 10 Q 30 10, 30 25 Q 30 40, 20 40 Q 10 40, 10 35",
    c: "M 35 15 Q 30 10, 20 10 Q 10 10, 10 25 Q 10 40, 20 40 Q 30 40, 35 35",
    d: "M 40 0 L 40 40 M 40 10 Q 40 10, 25 10 Q 10 10, 10 25 Q 10 40, 25 40 Q 40 40, 40 35",
    e: "M 35 25 L 10 25 Q 10 10, 25 10 Q 40 10, 40 25 Q 40 40, 25 40 Q 10 40, 10 35",
    f: "M 30 5 Q 25 0, 20 0 M 20 0 L 20 40 M 10 15 L 30 15",
    g: "M 40 10 Q 40 10, 25 10 Q 10 10, 10 25 Q 10 40, 25 40 Q 40 40, 40 30 L 40 45 Q 40 50, 25 50",
    h: "M 10 0 L 10 40 M 10 20 Q 10 10, 20 10 Q 30 10, 30 20 L 30 40",
    i: "M 20 5 L 20 8 M 20 15 L 20 40",
    j: "M 25 5 L 25 8 M 25 15 L 25 40 Q 25 50, 15 50",
    k: "M 10 0 L 10 40 M 30 15 L 10 25 L 30 40",
    l: "M 20 0 L 20 40",
    m: "M 10 40 L 10 10 Q 10 10, 17 10 Q 24 10, 24 17 L 24 40 M 24 10 Q 24 10, 31 10 Q 38 10, 38 17 L 38 40",
    n: "M 10 40 L 10 10 Q 10 10, 20 10 Q 30 10, 30 20 L 30 40",
    o: "M 25 10 Q 10 10, 10 25 Q 10 40, 25 40 Q 40 40, 40 25 Q 40 10, 25 10",
    p: "M 10 50 L 10 10 Q 10 10, 20 10 Q 30 10, 30 25 Q 30 40, 20 40 Q 10 40, 10 35",
    q: "M 40 10 Q 40 10, 25 10 Q 10 10, 10 25 Q 10 40, 25 40 Q 40 40, 40 35 L 40 50",
    r: "M 10 40 L 10 10 Q 10 10, 20 10 Q 30 10, 30 15",
    s: "M 35 15 Q 30 10, 20 10 Q 10 10, 10 17 Q 10 25, 30 25 Q 40 25, 40 33 Q 40 40, 20 40 Q 10 40, 10 35",
    t: "M 20 5 L 20 35 Q 20 40, 25 40 M 10 15 L 30 15",
    u: "M 10 10 L 10 30 Q 10 40, 20 40 Q 30 40, 30 30 L 30 10",
    v: "M 10 10 L 20 40 L 30 10",
    w: "M 10 10 L 15 40 L 25 10 L 30 40 L 35 10",
    x: "M 10 10 L 30 40 M 30 10 L 10 40",
    y: "M 10 10 L 20 30 L 30 10 M 20 30 L 20 45 Q 20 50, 10 50",
    z: "M 10 10 L 30 10 L 10 40 L 30 40",
    D: "M 10 40 L 10 0 L 21 0 Q 40 0 40 20 Q 40 40 21 40 Z",
    S: "M 38 6 Q 32 0 23 0 Q 11 0 11 10 Q 11 17 25 20 Q 40 23 40 31 Q 40 40 25 40 Q 15 40 9 34",
    A: "M 8 40 L 24 0 L 41 40 M 14 25 L 34 25",
    P: "M 10 40 L 10 0 L 26 0 Q 39 0 39 11 Q 39 22 26 22 L 10 22",
    " ": "",
};

export function SvgTextDraw({ children, ready }: { children: string; ready?: Promise<void> }) {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(!ready);
  useEffect(() => {
    let active = true;
    void Promise.resolve(ready).then(() => { if (active) setPlaying(true); });
    return () => { active = false; };
  }, [ready]);
  const chars = Array.from(children);
  const drawDuration = .5;
  const fadeDuration = .25;
  const duration = 6.6;
  const stagger = (duration - drawDuration - fadeDuration) / Math.max(1, chars.length - 1);
  const end = duration - fadeDuration;
  const finish = { delay: end, duration: fadeDuration };
  return (
    <span className="practice-title-draw">
      <motion.span className="practice-title-draw__label" initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: reduced || playing ? 1 : 0 }} transition={reduced || !playing ? { duration: 0 } : finish}>
        {children}
      </motion.span>
      {!reduced && <motion.svg className="practice-title-draw__strokes" aria-hidden="true" focusable="false"
        viewBox={`0 -3 ${chars.length * 50} 47`} preserveAspectRatio="none" fill="none" stroke="currentColor"
        strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ opacity: 1 }}
        animate={{ opacity: playing ? 0 : 1 }} transition={playing ? finish : { duration: 0 }}>
        {chars.map((char, index) => {
          const path = letterPaths[char] ?? letterPaths[char.toLowerCase()];
          if (!path) return null;
          return <motion.path key={index} d={path} transform={`translate(${index * 50}, 0)`}
            vectorEffect="non-scaling-stroke" initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: playing ? 1 : 0, opacity: playing ? 1 : 0 }}
            transition={{ pathLength: { duration: drawDuration, ease: "easeInOut", delay: index * stagger },
                          opacity: { duration: .3, delay: index * stagger } }} />;
        })}
      </motion.svg>}
    </span>
  );
}
