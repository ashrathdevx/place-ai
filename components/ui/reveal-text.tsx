import { Fragment, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface RevealTextProps {
  children: string;
  ready?: Promise<void>;
  revealDuration?: number;
  sweepDuration?: number;
}

export function RevealText({ children, ready, revealDuration = 6.6, sweepDuration = 6.6 }: RevealTextProps) {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(!ready);
  useEffect(() => {
    let active = true;
    void Promise.resolve(ready).then(() => { if (active) setPlaying(true); });
    return () => { active = false; };
  }, [ready]);

  if (reduced) return <>{children}</>;
  const last = Math.max(1, Array.from(children.replace(/ /g, "")).length - 1);
  const letterDelay = (revealDuration - .6) / last;
  const glowDuration = .85;
  const repeatDelay = sweepDuration - glowDuration;
  const overlayDelay = repeatDelay / last;
  let index = 0;
  return (
    <span className="practice-reveal">
      <span className="practice-reveal__accessible">{children}</span>
      <span className="practice-reveal__visual" aria-hidden="true">
        {children.split(" ").map((word, wordIndex) => (
          <Fragment key={wordIndex}>
            {wordIndex ? " " : null}
            <span className="practice-reveal__word">
              {Array.from(word, (letter, letterIndex) => {
                const order = index++;
                return (
                  <motion.span key={letterIndex} className="practice-reveal__letter"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={playing ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                    transition={{ delay: order * letterDelay, type: "spring", damping: 8, stiffness: 200, mass: .8 }}>
                    <span className="practice-reveal__base">{letter}</span>
                    <span className="practice-reveal__texture">{letter}</span>
                    <motion.span className="practice-reveal__sweep" initial={{ opacity: 0 }}
                      animate={{ opacity: playing ? [0, 1, 1, 0] : 0 }}
                      transition={{ delay: revealDuration + order * overlayDelay, duration: glowDuration, times: [0, .1, .7, 1], ease: "easeInOut", repeat: Infinity, repeatDelay }}>
                      {letter}
                    </motion.span>
                  </motion.span>
                );
              })}
            </span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}
