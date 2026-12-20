import { useState, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';

export interface TopicGroup {
  name: string;
  order: number;
  links: { title: string; href: string }[];
}

const art = [
  'M29 18 16 31l13 13m38-26 13 13-13 13m-14-30-10 34',
  'M8 24h80v26H8zM28 24v26m20-26v26m20-26v26M38 12h20m-5-5 5 5-5 5',
  'M6 25h22v16H6zM37 25h22v16H37zM68 25h22v16H68zM28 33h9m22 0h9M33 29l4 4-4 4m31-8 4 4-4 4',
  'M14 26h27v9H14zM14 38h27v9H14zM14 50h27v9H14zM28 8v14m-5-5 5 5 5-5M52 35h36v18H52zm12 0v18m12-18v18',
  'M48 18v6m-3 2-17 13m23-13 17 13M25 48l-9 10m55-10 9 10M48 5a7 7 0 1 1 0 14 7 7 0 1 1 0-14ZM25 35a7 7 0 1 1 0 14 7 7 0 1 1 0-14Zm46 0a7 7 0 1 1 0 14 7 7 0 1 1 0-14Z',
];
const spring = { type: 'spring', bounce: .12, duration: .8 } as const;

export function CardCarousel({ groups }: { groups: TopicGroup[] }) {
  const [chosen, setChosen] = useState(2);
  const [hovered, setHovered] = useState(false);
  const reduce = useReducedMotion();
  const index = Math.max(0, groups.findIndex(group => group.order === chosen));
  const current = groups[index];
  const step = (next: number) => {
    const group = groups[Math.min(groups.length - 1, Math.max(0, next))];
    if (group) setChosen(group.order);
  };
  function keys(event: KeyboardEvent) {
    const offsets: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: groups.length - 1 };
    const next = offsets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    step(next);
  }

  if (!current) return <p role="status">No topics match your search.</p>;

  return <section className="learn-carousel" aria-label="DSA topic cards">
    <div className="learn-carousel__stage" onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={() => setHovered(false)} onKeyDown={keys}>
      <motion.div className="learn-carousel__track" initial={false}
        animate={{ x: `calc(var(--learn-step) * ${-index})` }} transition={reduce ? { duration: 0 } : spring}>
        {groups.map(({ name, order, links }, i) => {
          const diff = i - index;
          const active = diff === 0;
          return <motion.button type="button" key={order} className="learn-carousel__card"
            aria-pressed={active} aria-label={name} data-topic={order}
            initial={false}
            animate={{ rotate: reduce ? 0 : diff * (hovered ? 12 : 5), scale: active ? 1.05 : hovered ? .76 : .84, y: reduce ? 0 : Math.abs(diff) * (hovered ? 13 : 5) }}
            transition={reduce ? { duration: 0 } : spring} onClick={() => step(i)}
            onFocus={event => { if (event.currentTarget.matches(':focus-visible')) step(i); }}>
            <span className="learn-carousel__number">{String(order + 1).padStart(2, '0')}</span>
            <svg viewBox="0 0 96 64" fill="none" stroke="currentColor" strokeWidth="2.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={art[order]} /></svg>
            <span className="learn-carousel__title">{name}</span>
            <small>{links.length} {links.length === 1 ? 'lesson' : 'lessons'}</small>
          </motion.button>;
        })}
      </motion.div>
    </div>
    {groups.length > 1 && <div className="learn-carousel__controls" onKeyDown={keys}>
      <button type="button" aria-label="Previous topic" disabled={index === 0} onClick={() => step(index - 1)}><ChevronLeft aria-hidden="true" /></button>
      {groups.map((group, i) => <button type="button" key={group.order} className="learn-carousel__dot"
        aria-label={`Show ${group.name}`} aria-current={i === index ? 'true' : undefined} onClick={() => step(i)} />)}
      <button type="button" aria-label="Next topic" disabled={index === groups.length - 1} onClick={() => step(index + 1)}><ChevronRight aria-hidden="true" /></button>
    </div>}
    <section className="learn-carousel__lessons" aria-labelledby="learn-topic-title">
      <h2 id="learn-topic-title" aria-live="polite">{current.name}</h2>
      <ul>{current.links.map(({ title, href }) => <li key={href}><a href={href}>{title}<ArrowUpRight aria-hidden="true" /></a></li>)}</ul>
    </section>
  </section>;
}
