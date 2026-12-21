export const placeNavigation = [
  ['/home', 'Home', 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z'],
  ['/visualize', 'Visualize', 'm9 6 6 6-6 6M3 12h12m2-7h4v4m-4 6h4v4'],
  ['/logic-studio/', 'Studio', 'M4 5h16v14H4zM10 9l5 3-5 3Z'],
  ['/learn', 'Learn', 'M12 7v14m0-14c-3-3-7-3-10-2v14c3-1 7-1 10 2 3-3 7-3 10-2V5c-3-1-7-1-10 2Z'],
  ['/arena/solve', 'Practice', 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'],
];

export function renderGlowLinks(activeUrl) {
  return placeNavigation.map(([href, label, path]) => {
    const face = side => `<span class="glow-menu__face glow-menu__face--${side}"${side === 'back' ? ' aria-hidden="true"' : ''}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg><span>${label}</span></span>`;
    return `<a href="${href}"${activeUrl === href ? ' aria-current="page"' : ''}>${face('front')}${face('back')}${activeUrl === href ? '<span class="glow-menu__beam" aria-hidden="true"></span>' : ''}</a>`;
  }).join('');
}
