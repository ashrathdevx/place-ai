(() => {
  const path = location.pathname.replace(/\/$/, '') || '/';
  const params = new URLSearchParams(location.search);
  // The Visualizer owns its separate liquid transition into topic wheels.
  if (path === '/' || path === '/home' || (path === '/visualize' && params.get('group'))) return;

  const MINIMUM = 2300;
  let overlay;
  let unmount;
  let stopTimer;
  let mounted = false;
  let elapsed = false;
  let holds = 0;
  let finished = false;
  let loaded = document.readyState === 'complete';
  let releaseReady;
  window.placePageLoaderReady = new Promise(resolve => { releaseReady = resolve; });

  function done() {
    if (finished) return;
    finished = true;
    clearTimeout(stopTimer);
    if (overlay?.open) overlay.close();
    unmount?.();
    overlay?.remove();
    releaseReady();
  }

  function maybeDone() {
    if (mounted && elapsed && loaded && holds === 0) done();
  }

  // Opt-in for first-render data only. Background polling must not delay a page.
  window.placePageLoaderHold = () => {
    if (finished) return () => {};
    holds += 1;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      holds -= 1;
      maybeDone();
    };
  };
  window.addEventListener('load', () => { loaded = true; maybeDone(); }, {once: true});
  window.addEventListener('pagehide', done, {once: true});
  stopTimer = setTimeout(done, 30000);

  function mount({mountPageLoader}) {
    if (finished) return;
    overlay = document.createElement('dialog');
    overlay.id = 'place-page-loader';
    overlay.setAttribute('aria-label','Loading page');
    let theme;
    try { theme = localStorage.getItem('place-ai:theme'); } catch {}
    if (!document.documentElement.dataset.theme &&
        (theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches))) {
      overlay.setAttribute('data-initial-dark', '');
    }
    overlay.addEventListener('cancel', event => event.preventDefault());
    document.body.append(overlay);
    unmount = mountPageLoader(overlay);
    overlay.showModal();
    mounted = true;
    // Start the minimum once the rendered animation has had a frame to paint.
    requestAnimationFrame(() => setTimeout(() => { elapsed = true; maybeDone(); }, MINIMUM));
  }
  void Promise.all([
    import('/vendor/page-loader.js'),
    document.readyState === 'loading'
      ? new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, {once:true}))
      : Promise.resolve(),
  ]).then(([module]) => mount(module)).catch(done);
})();
