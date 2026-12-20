import { Fragment, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { motion, useReducedMotion } from "framer-motion";
import type { Variants } from "framer-motion";

interface AnimatedTextProps { text: string; ready?: Promise<void>; }
const totalDuration = 5;
const letterStart = .1;
const letterSpread = 3.05;
const underlineStart = 3.8;
const letter: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", damping: 12, stiffness: 200 } },
};

export function AnimatedText({ text, ready }: AnimatedTextProps) {
  const reduceMotion = useReducedMotion();
  const [playing, setPlaying] = useState(!ready);
  useEffect(() => {
    let active = true;
    void Promise.resolve(ready).then(() => { if (active) setPlaying(true); });
    return () => { active = false; };
  }, [ready]);
  const letterCount = text.replace(/\s/g, "").length;
  const container: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: letterSpread / Math.max(1, letterCount - 1), delayChildren: letterStart } },
  };
  const line: Variants = {
    hidden: { width: "0%", left: "50%" },
    visible: { width: "100%", left: "0%", transition: { delay: underlineStart, duration: totalDuration - underlineStart, ease: "easeOut" } },
  };
  return (
    <span className="vw-heading-motion" aria-hidden="true">
      <motion.span variants={container} initial={reduceMotion ? false : "hidden"} animate={playing || reduceMotion ? "visible" : "hidden"}>
        {text.split(" ").map((word, i) => (
          <Fragment key={i}>
            {i > 0 ? " " : null}
            <span className="vw-heading-motion__word">
              {Array.from(word, (char, j) => <motion.span key={j} className="vw-heading-motion__letter" variants={letter}>{char}</motion.span>)}
            </span>
          </Fragment>
        ))}
      </motion.span>
      <motion.span className="vw-heading-motion__line" variants={line} initial={reduceMotion ? false : "hidden"} animate={playing || reduceMotion ? "visible" : "hidden"} />
    </span>
  );
}

export function mountAnimatedText(heading: HTMLElement | null, ready?: Promise<void>) {
  if (!heading?.isConnected) return;
  const text = heading.textContent?.trim();
  if (!text) return;
  const root = createRoot(heading);
  heading.setAttribute("aria-label", text);
  flushSync(() => root.render(<AnimatedText text={text} ready={ready} />));
}
