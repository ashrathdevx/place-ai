// MistCard from movin.design, a motion toolkit for interface builders.
// More like this: https://movin.design/components/cards/mist/?utm_source=21st&utm_medium=referral&utm_campaign=components
import { useRef, type CSSProperties, type PointerEvent } from 'react';

const css = `
  @property --card-mist-a { syntax: '<color>'; inherits: true; initial-value: #1f5a4c; }
  @property --card-mist-b { syntax: '<color>'; inherits: true; initial-value: #33806c; }
  @property --card-mist-c { syntax: '<color>'; inherits: true; initial-value: #a5d6c5; }
  @property --card-mist-g { syntax: '<color>'; inherits: true; initial-value: #aae4ce; }
  .card-mist { --card-mist-mx: 62%; --card-mist-my: 30%; position: relative; box-sizing: border-box; flex: none; width: 300px; height: 176px; padding: 20px 22px; border-radius: 30px; overflow: hidden; isolation: isolate; user-select: none; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; color: #fbfffd;
    background: linear-gradient(100deg, var(--card-mist-a) 0%, var(--card-mist-b) 56%, var(--card-mist-c) 100%);
    box-shadow: 0 0 0 1px light-dark(rgba(20, 40, 36, 0.14), rgba(0, 0, 0, 0.6)), 0 1px 2px light-dark(rgba(20, 40, 36, 0.12), rgba(0, 0, 0, 0.5)), 0 14px 28px -12px light-dark(color-mix(in oklab, var(--card-mist-a) 55%, transparent), rgba(0, 0, 0, 0.8)), 0 0 44px -8px light-dark(transparent, color-mix(in oklab, var(--card-mist-b) 55%, transparent));
    transition: --card-mist-a 0.9s ease, --card-mist-b 0.9s ease, --card-mist-c 0.9s ease, --card-mist-g 0.9s ease; }
  /* Two soft fields of light drifting inside the glass. */
  .card-mist__field { position: absolute; z-index: 0; border-radius: 50%; filter: blur(26px); pointer-events: none; }
  .card-mist__field--one { left: 34%; top: -46%; width: 62%; height: 110%; background: color-mix(in oklab, var(--card-mist-c) 70%, #ffffff); opacity: 0.5; animation: card-mist-drift-one 16s ease-in-out infinite alternate; }
  .card-mist__field--two { left: -18%; top: 52%; width: 58%; height: 90%; background: color-mix(in oklab, var(--card-mist-b) 80%, #ffffff); opacity: 0.32; animation: card-mist-drift-two 21s ease-in-out infinite alternate; }
  @keyframes card-mist-drift-one { from { translate: -12% 4%; } to { translate: 14% 16%; } }
  @keyframes card-mist-drift-two { from { translate: 0 0; } to { translate: 26% -18%; } }
  /* The frost: fine grain that thins round the pointer, under a highlight that follows it. */
  .card-mist__frost { position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0.5; mix-blend-mode: soft-light; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E") 0 0 / 160px 160px;
    -webkit-mask: radial-gradient(90px circle at var(--card-mist-mx) var(--card-mist-my), rgba(0, 0, 0, var(--card-mist-clear, 1)), #000 100%); mask: radial-gradient(90px circle at var(--card-mist-mx) var(--card-mist-my), rgba(0, 0, 0, var(--card-mist-clear, 1)), #000 100%); }
  .card-mist__light { position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0; transition: opacity 0.5s ease; background: radial-gradient(120px circle at var(--card-mist-mx) var(--card-mist-my), rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.08) 45%, transparent 72%); }
  .card-mist:hover { --card-mist-clear: 0.35; }
  .card-mist:hover .card-mist__light { opacity: 1; }
  /* The rim: a luminous hairline, a brighter top lip and a milky inner edge. */
  .card-mist::after { content: ''; position: absolute; inset: 0; z-index: 4; border-radius: inherit; pointer-events: none; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.42), inset 0 1.5px 0 rgba(255, 255, 255, 0.7), inset 0 0 22px rgba(255, 255, 255, 0.2), inset 0 -10px 24px -14px rgba(255, 255, 255, 0.28); }
  .card-mist__copy { position: relative; z-index: 2; height: 100%; width: 150px; display: flex; flex-direction: column; justify-content: space-between; }
  .card-mist__name { margin: 0; font-size: 23px; font-weight: 400; line-height: 28px; letter-spacing: -0.01em; text-shadow: 0 1px 10px color-mix(in oklab, var(--card-mist-a) 70%, transparent); }
  .card-mist__line { display: block; height: 28px; overflow: hidden; }
  .card-mist__line > span { display: block; transition: translate 0.24s cubic-bezier(0.5, 0, 0.8, 0.4), opacity 0.24s ease; transition-delay: calc(var(--i) * 50ms); }
  .card-mist__figure { margin: 0; display: flex; align-items: flex-start; gap: 5px; height: 40px; overflow: hidden; font-variant-numeric: tabular-nums; text-shadow: 0 1px 10px color-mix(in oklab, var(--card-mist-a) 70%, transparent); }
  .card-mist__num { display: block; font-size: 40px; font-weight: 300; line-height: 40px; letter-spacing: -0.03em; transition: translate 0.24s cubic-bezier(0.5, 0, 0.8, 0.4), opacity 0.24s ease; transition-delay: 100ms; }
  .card-mist__unit { margin-top: 5px; font-size: 14px; font-weight: 500; line-height: 16px; letter-spacing: 0.01em; color: rgba(251, 255, 253, 0.86); }
  .card-mist[data-changing] .card-mist__line > span, .card-mist[data-changing] .card-mist__num { translate: 0 -105%; opacity: 0; }
  .card-mist[data-in] .card-mist__line > span, .card-mist[data-in] .card-mist__num { animation: card-mist-in 0.55s cubic-bezier(0.2, 0.9, 0.3, 1) both; animation-delay: calc(var(--i, 2) * 60ms); }
  @keyframes card-mist-in { from { translate: 0 105%; opacity: 0; } to { translate: 0 0; opacity: 1; } }
  /* The portrait: a tall oval window. A halo of the picture's own ground bleeds into the glass, and an inner veil of the glass colour feathers its edge. */
  .card-mist__oval { position: absolute; z-index: 3; right: 22px; top: 22px; width: 96px; height: 132px; padding: 0; border: 0; border-radius: 48px; overflow: hidden; cursor: pointer; background: var(--card-mist-g); -webkit-tap-highlight-color: transparent; outline: 0;
    box-shadow: 0 0 34px 4px color-mix(in oklab, var(--card-mist-g) 60%, transparent), 0 10px 22px -10px color-mix(in oklab, var(--card-mist-a) 80%, transparent); transition: translate 0.4s cubic-bezier(0.3, 1.3, 0.4, 1), box-shadow 0.4s ease; }
  .card-mist__oval:hover { translate: 0 -2px; box-shadow: 0 0 40px 8px color-mix(in oklab, var(--card-mist-g) 70%, transparent), 0 14px 24px -10px color-mix(in oklab, var(--card-mist-a) 85%, transparent); }
  .card-mist__oval:active { translate: 0 0; }
  .card-mist__oval:focus-visible { box-shadow: 0 0 0 2px var(--card-mist-a), 0 0 0 4px #ffffff, 0 0 34px 4px color-mix(in oklab, var(--card-mist-g) 60%, transparent); }
  .card-mist__face { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; transition: filter 0.26s ease, opacity 0.26s ease, scale 0.5s ease; }
  .card-mist[data-changing] .card-mist__face { filter: blur(12px); opacity: 0; scale: 1.08; }
  .card-mist__oval::after { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; box-shadow: inset 0 0 14px 5px color-mix(in oklab, var(--card-mist-c) 78%, #ffffff), inset 0 0 0 1px rgba(255, 255, 255, 0.5), inset 0 2px 1px rgba(255, 255, 255, 0.55); }
  .card-mist__note { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  @media (prefers-reduced-motion: reduce) {
    .card-mist, .card-mist__oval, .card-mist__face, .card-mist__light, .card-mist__line > span, .card-mist__num { transition: none; }
    .card-mist__field, .card-mist[data-in] .card-mist__line > span, .card-mist[data-in] .card-mist__num { animation: none; }
  }
`;
type Topic = { label: string; href: string; count: number; icon: number; palette: [string,string,string,string] };

const illustrations = [
  <><path d="M23 28h29m-29 15h38m-38 15h29"/><path d="m64 26 8 8 10-17m-15 38 6 6 10-13"/></>,
  <><path d="m35 31-14 14 14 14m29-28 14 14-14 14m-7-35L43 67"/></>,
  <><rect x="18" y="35" width="64" height="24" rx="3"/><path d="M34 35v24m16-24v24m16-24v24m-28-37h24m-7-7 7 7-7 7"/></>,
  <><rect x="13" y="37" width="19" height="23" rx="3"/><rect x="41" y="37" width="19" height="23" rx="3"/><rect x="69" y="37" width="19" height="23" rx="3"/><path d="M32 48h9m19 0h9m-32-4 4 4-4 4m28-8 4 4-4 4"/></>,
  <><path d="M16 46h26v12H16zm0 15h26v12H16zm36-10h34v19H52zm11 0v19m11-19v19m-45-19V25m-6 11 6 6 6-6"/></>,
  <><circle cx="50" cy="29" r="8"/><circle cx="26" cy="61" r="8"/><circle cx="74" cy="61" r="8"/><path d="m45 35-14 20m24-20 14 20"/></>,
];

export function MistCard({ topic }: { topic: Topic }) {
  const root = useRef<HTMLAnchorElement>(null);
  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    const el = root.current;
    if (!el || e.pointerType === 'touch') return;
    const b = el.getBoundingClientRect();
    el.style.setProperty('--card-mist-mx', (((e.clientX-b.left)/b.width)*100).toFixed(1)+'%');
    el.style.setProperty('--card-mist-my', (((e.clientY-b.top)/b.height)*100).toFixed(1)+'%');
  };
  const [a,b,c,g] = topic.palette;
  return <>
    <style href="place-topic-mist" precedence="kit">{css}</style>
    <a ref={root} href={topic.href} className="card-mist vw-mist-preview vw-topic-trigger"
      data-topic-label={topic.label} aria-label={'Open subtopics for '+topic.label}
      onPointerMove={onMove}
      style={{'--card-mist-a':a,'--card-mist-b':b,'--card-mist-c':c,'--card-mist-g':g} as CSSProperties}>
      <i className="card-mist__field card-mist__field--one" aria-hidden="true"/>
      <i className="card-mist__field card-mist__field--two" aria-hidden="true"/>
      <i className="card-mist__frost" aria-hidden="true"/>
      <i className="card-mist__light" aria-hidden="true"/>
      <div className="card-mist__copy">
        <div><span className="vw-mist-kicker">DSA WORKSPACE</span>
        <h2 className="card-mist__name">{topic.label}</h2></div>
        <div className="vw-mist-footer">
          <p className="card-mist__figure"><span className="card-mist__num">{topic.count}</span>
            <span className="card-mist__unit">subtopics</span></p>
          <span className="vw-mist-cta">Open subtopics <span aria-hidden="true">↗</span></span>
        </div>
      </div>
      <div className="card-mist__oval" aria-hidden="true">
        <svg viewBox="0 0 100 96" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">{illustrations[topic.icon]}</svg>
      </div>
    </a>
  </>;
}
