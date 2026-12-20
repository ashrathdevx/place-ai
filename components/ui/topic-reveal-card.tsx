/* From Uiverse.io by Smit-Prajapati - https://uiverse.io/Smit-Prajapati/spicy-rat-83
MIT License, Copyright (c) Smit-Prajapati (Smit Prajapati) */

import { useRef, useState } from 'react';

type Topic = { label: string; href: string; count: number; icon: number };

const marks = [
  <><path d="M23 28h29m-29 15h38m-38 15h29"/><path d="m64 26 8 8 10-17m-15 38 6 6 10-13"/></>,
  <><path d="m35 31-14 14 14 14m29-28 14 14-14 14m-7-35L43 67"/></>,
  <><rect x="18" y="35" width="64" height="24" rx="3"/><path d="M34 35v24m16-24v24m16-24v24m-28-37h24m-7-7 7 7-7 7"/></>,
  <><rect x="13" y="37" width="19" height="23" rx="3"/><rect x="41" y="37" width="19" height="23" rx="3"/><rect x="69" y="37" width="19" height="23" rx="3"/><path d="M32 48h9m19 0h9m-32-4 4 4-4 4m28-8 4 4-4 4"/></>,
  <><path d="M16 46h26v12H16zm0 15h26v12H16zm36-10h34v19H52zm11 0v19m11-19v19m-15-45v9m12-9v9"/></>,
  <><circle cx="50" cy="29" r="8"/><circle cx="26" cy="61" r="8"/><circle cx="74" cy="61" r="8"/><path d="m45 35-14 20m24-20 14 20"/></>,
];

export function TopicRevealCard({ topic }: { topic: Topic }) {
  const count = topic.count + (topic.count === 1 ? ' subtopic' : ' subtopics');
  const [tapRevealed, setTapRevealed] = useState(false);
  const [pointerRevealed, setPointerRevealed] = useState(false);
  const pointerType = useRef('');
  return (
    <a className="vw-reveal-card vw-topic-trigger" href={topic.href} data-topic-label={topic.label}
      data-tap-reveal={tapRevealed} data-pointer-reveal={pointerRevealed}
      aria-label={'Open subtopics for ' + topic.label + ' (' + count + ')'}
      onPointerMove={event => {
        if (event.pointerType === 'mouse' && !pointerRevealed) setPointerRevealed(true);
      }}
      onPointerLeave={() => { if (pointerRevealed) setPointerRevealed(false); }}
      onPointerDown={event => { pointerType.current = event.pointerType; }}
      onClick={event => {
        const touch = pointerType.current === 'touch' || pointerType.current === 'pen';
        pointerType.current = '';
        if (touch && !tapRevealed && event.detail !== 0 && !event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          setTapRevealed(true);
        }
      }}>
      <span className="vw-reveal-card__border" aria-hidden="true" />
      <span className="vw-reveal-card__brand" aria-hidden="true">
        <svg viewBox="0 0 40 28" fill="none">
          <path d="M4 4l10 10L4 24" stroke="currentColor" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M21 22.5h14" stroke="#FF6B7A" strokeWidth="4.6" strokeLinecap="round"/>
        </svg>
        <span>Place AI</span>
      </span>
      <div className="vw-reveal-card__details">
        <span className="vw-reveal-card__logo" aria-hidden="true">
          <svg className="vw-reveal-card__mark" viewBox="0 0 100 96" fill="none" stroke="currentColor"
            strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">{marks[topic.icon]}</svg>
          <span className="vw-reveal-card__wordmark">DSA WORKSPACE</span>
          <span className="vw-reveal-card__trail" />
        </span>
        <h2 className="vw-reveal-card__title">{topic.label}</h2>
        <span className="vw-reveal-card__count">{count}</span>
        <span className="vw-reveal-card__cta">Open subtopics <span aria-hidden="true">↗</span></span>
      </div>
    </a>
  );
}

