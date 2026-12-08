const smileOutline = 'M15.7 2.8Q18 .9 20.3 2.8L32.4 11.1Q34.7 12.8 34.2 16L32.1 29.3Q31.3 35.5 25.8 35.5H10.2Q4.7 35.5 3.9 29.3L1.8 16Q1.3 12.8 3.6 11.1Z';
const smileShape = (className, face = false) => `<svg class="${className}" viewBox="0 0 36 38" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="${smileOutline}"/>${face ? '<path d="M12.8 27.4Q18 31 23.2 27.4"/>' : ''}</svg>`;
const smileMark = `<span class="brand-smile" aria-hidden="true"><span class="brand-smile-solid">${[1,2,3,4].map(layer => smileShape('brand-smile-depth depth-' + layer)).join('')}${smileShape('brand-smile-face', true)}</span></span>`;
// Glassy UI Glass Button material, adapted for a native Home link.
const glassHome = `<a class="header-home-glass" href="/home" aria-label="Home" title="Home">
  <span class="header-home-glass__material" aria-hidden="true"><span class="header-home-glass__bloom"></span></span>
  ${smileMark}
</a>`;

if (!customElements.get('place-glass-home')) {
  customElements.define('place-glass-home', class extends HTMLElement {
    connectedCallback() {
      if (this.firstElementChild) return;
      this.innerHTML = glassHome;
      const homeLink = this.querySelector('.header-home-glass');
      const bloom = homeLink.querySelector('.header-home-glass__bloom');
      const press = (x, y) => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        bloom.style.setProperty('--home-bloom-x', `${x}px`);
        bloom.style.setProperty('--home-bloom-y', `${y}px`);
        bloom.getAnimations().forEach(animation => animation.cancel());
        bloom.animate([{opacity: 0}, {opacity: 1, offset: .2}, {opacity: 0}],
          {duration: 600, easing: 'cubic-bezier(.22,.8,.3,1)'});
      };
      homeLink.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        const bounds = homeLink.getBoundingClientRect();
        press(event.clientX - bounds.left, event.clientY - bounds.top);
      });
      homeLink.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.repeat) press(homeLink.offsetWidth / 2, homeLink.offsetHeight / 2);
      });
    }
  });
}
