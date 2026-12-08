export const placeNavigation = [['/visualize','Visualize'],['/learn','Learn'],['/arena/solve','Practice'],['/arena/problems/array-sum?view=laptop','Compiler']];

export function attachGlassNavigation(nav) {
  const indicator = document.createElement('span');
  indicator.className = 'glass-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  nav.prepend(indicator);

  let hovered;
  const update = () => {
    const link = hovered ?? nav.querySelector('a:focus-visible') ?? nav.querySelector('[aria-current="page"]');
    indicator.style.opacity = link ? '1' : '0';
    if (!link) return;
    indicator.style.width = `${link.offsetWidth}px`;
    indicator.style.height = `${link.offsetHeight}px`;
    indicator.style.transform = `translate(${link.offsetLeft}px, ${link.offsetTop}px)`;
  };
  const hover = event => {
    if (event.pointerType === 'touch') return;
    hovered = event.target.closest('a');
    update();
  };
  const leave = () => {
    hovered = null;
    update();
  };
  const afterFocus = () => queueMicrotask(update);
  const observer = new ResizeObserver(update);
  observer.observe(nav);
  nav.addEventListener('pointerover', hover);
  nav.addEventListener('pointerleave', leave);
  nav.addEventListener('focusin', update);
  nav.addEventListener('focusout', afterFocus);
  update();
  return () => {
    observer.disconnect();
    nav.removeEventListener('pointerover', hover);
    nav.removeEventListener('pointerleave', leave);
    nav.removeEventListener('focusin', update);
    nav.removeEventListener('focusout', afterFocus);
    indicator.remove();
  };
}
