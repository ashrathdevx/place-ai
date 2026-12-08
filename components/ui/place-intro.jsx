import { createRoot } from 'react-dom/client';
import { LiquidGlassLogoReveal, GLASS_REVEAL_MS } from './liquid-glass-logo-reveal.tsx';
import './logo-intro.css';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
export function playHomeIntro(onFinish) {
  if (location.pathname !== '/' || location.hash || reduceMotion.matches ||
      document.visibilityState !== 'visible' ||
      document.querySelector('#place-intro')) return false;

  const look = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  const overlay = document.createElement('div');
  overlay.id = 'place-intro';
  overlay.dataset.look = look;
  document.body.append(overlay);
  const root = createRoot(overlay);
  const page = document.documentElement;
  page.classList.add('place-intro-running');
  let ended = false;
  let timer;
  function finish({ instant = false, focus = false } = {}) {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    reduceMotion.removeEventListener('change', onMotionChange);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('focusin', onFocus);
    document.removeEventListener('pointerdown', onPointer, true);
    page.classList.remove('place-intro-running');
    const moveFocus = focus || overlay.contains(document.activeElement);
    onFinish({ focus: moveFocus });
    overlay.classList.add('is-leaving');
    const remove = () => { root.unmount(); overlay.remove(); };
    if (instant) remove();
    else setTimeout(remove, 420);
  }
  const onKey = event => { if (event.key === 'Escape') finish({ instant: true }); };
  const onFocus = event => { if (!overlay.contains(event.target)) finish({ instant: true }); };
  const onPointer = event => { if (!overlay.contains(event.target)) finish({ instant: true }); };
  const onMotionChange = event => { if (event.matches) finish({ instant: true }); };
  reduceMotion.addEventListener('change', onMotionChange);
  document.addEventListener('keydown', onKey);
  document.addEventListener('focusin', onFocus);
  document.addEventListener('pointerdown', onPointer, true);
  root.render(<>
    <div className="place-intro-brand">
      <LiquidGlassLogoReveal look={look} />
      <p aria-hidden="true">Place AI</p>
    </div>
    <button type="button" className="place-intro-skip" onClick={() => finish({ instant: true, focus: true })}>Skip intro</button>
  </>);
  timer = setTimeout(finish, GLASS_REVEAL_MS);
  return true;
}
