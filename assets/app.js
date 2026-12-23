import { attachMascot, renderMascot } from './mascot.js';
import { attachProfileMenu } from './profile-menu.js';
import { renderGlowLinks } from './glass-navigation.js';
import { renderPlacement } from './placement.js';
import * as themeController from './theme.js';
import { lessons, renderDsaNotes } from './dsa-notes.js';
import { openProfileSettings } from './profile-settings.js';
import {mountProfile,mountUniverse} from './universe-dashboard.js';
import { branches, starterListings, platforms } from './data.js';
import {studioConceptFor,classicURL,mountIntegratedStudio} from '/logic-studio/integration.js';

const icons = {
  spark:'M12 2v20M2 12h20M5 5l14 14M5 19 19 5',
  code:'m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18',
  layers:'m12 3 10 5-10 5L2 8l10-5Zm10 9-10 5-10-5m20 4-10 5-10-5',
  bag:'M3 7h18v13H3zM8 7V4h8v3M3 12l9 3 9-3',
  shop:'M3 10v11h18V10M2 10l2-6h16l2 6M2 10c0 4 5 4 5 0 0 4 5 4 5 0 0 4 5 4 5 0 0 4 5 4 5 0M10 21v-5h4v5',
  shield:'M12 22S4 18 4 11V5l8-3 8 3v6c0 7-8 11-8 11Zm-4-10 3 3 5-6',
  link:'M10 13a4 4 0 0 0 6 .5l4-4a4 4 0 0 0-6-6l-2 2m0 13-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 .5',
  chart:'M3 20h18M6 16v-4m6 4V8m6 8V4',
  up:'M6 18 18 6M7 6h11v11',
  check:'m5 12 4 4L19 6',
  card:'M3 5h18v14H3zM7 9h4v4H7zm7 0h4m-4 4h4',
};
const icon = (name, className = '') => `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const html = (value = '') => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const read = () => {
  try { return JSON.parse(localStorage.getItem('place-ai-vision-v1')) ?? {}; }
  catch { return {}; }
};
const state = {
  branch:'CSE', completed:{}, evidence:[], listings:[], savedListings:[], placement:{},
  profile:{ name:'', college:'', cgpa:'', role:'', availability:'', languages:'' },
  ...read(),
};
const save = () => {
  try {
    localStorage.setItem('place-ai-vision-v1', JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
};
const localStatus = (message, stored) => stored ? message : `${message} Browser storage is unavailable, so this change lasts for this session.`;
const main = document.querySelector('main');
const dialog = document.querySelector('#dialog');
const route = location.pathname.replace(/\/$/, '') || '/';
const brand = `<a class="brand" href="/landing" aria-label="Place AI landing page"><span class="node-brand-lockup" aria-hidden="true"><svg class="node-brand-mark" viewBox="0 0 40 28" fill="none" aria-hidden="true"><path d="M4 4l10 10L4 24" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 22.5h14" stroke="#FF6B7A" stroke-width="4.6" stroke-linecap="round"/></svg><span class="node-brand-name"><span class="node-brand-place">Place</span> AI</span></span></a>`;
const homeBrand = `<a class="brand" href="/home" aria-label="Place AI home"><span class="node-brand-lockup" aria-hidden="true"><svg class="node-brand-mark" viewBox="0 0 40 28" fill="none" aria-hidden="true"><path d="M4 4l10 10L4 24" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 22.5h14" stroke="#FF6B7A" stroke-width="4.6" stroke-linecap="round"/></svg><span class="node-brand-name"><span class="node-brand-place">Place</span> AI</span></span></a>`;
const headerBrand = `<div class="header-brand-group">${homeBrand}</div>`;
const activeNav = route.startsWith('/arena') ? '/arena/solve' : '/' + route.split('/')[1];
const nav = renderGlowLinks(activeNav);
const header = document.querySelector('#header');
header.classList.toggle('header--bare', ['/home', '/visualize', '/learn'].includes(route));
header.innerHTML = route === '/login'
  ? `<div class="wrap header-inner node-login-header-inner">${homeBrand}<div class="header-actions"><div data-sky-theme></div></div></div>`
  : `<div class="wrap header-inner">${headerBrand}<nav id="nav" class="glow-menu" aria-label="Main navigation">${nav}</nav>
  <div class="header-actions">
  <button id="menu" class="button small secondary" type="button" aria-expanded="false" aria-controls="nav"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M5 8h14M5 16h14"/></svg><span>Menu</span></button>
  <div data-sky-theme></div><div data-profile-menu></div></div></div>`;
const profileMenu = header.querySelector('[data-profile-menu]');
if (profileMenu) attachProfileMenu(profileMenu);
void import('/vendor/sky-toggle.js')
  .then(({ mountSkyToggle }) => mountSkyToggle(header.querySelector('[data-sky-theme]'), themeController))
  .catch(error => console.error('Could not load the theme switch', error));
const menuButton = header.querySelector('#menu');
const setMenuOpen = open => {
  menuButton.setAttribute('aria-expanded',String(open));
  header.querySelector('#nav').classList.toggle('open',open);
};
if (menuButton) menuButton.onclick = () => setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
header.addEventListener('keydown',event => {
  if (!menuButton || event.key !== 'Escape' || menuButton.getAttribute('aria-expanded') !== 'true') return;
  setMenuOpen(false);
  menuButton.focus();
});
document.querySelector('#footer').innerHTML = `<div class="wrap footer-inner">${brand}<p>Visualize algorithms. Practise solving problems.</p></div>`;

const action = (link, label, style = '') => `<a class="button ${style}" href="${link}">${label}</a>`;
const sectionIntro = (label, title, text) => `<div class="page-intro"><p class="eyebrow">${label}</p><h1>${title}</h1><p class="lede">${text}</p></div>`;
const avatar = (name) => `<span class="avatar" aria-hidden="true">${html(name.trim().split(/\s+/).slice(0,2).map(part => part[0]).join('').toUpperCase() || 'PA')}</span>`;
const stat = (value, label) => `<div><strong>${value}</strong><span>${label}</span></div>`;
function landing() {
  main.innerHTML = '<div class="landing"><section class="landing-hero landing-dsa"><div class="wrap landing-hero-layout"><div class="landing-intro">'+
    '<h1>See how algorithms work.</h1><p class="lede">Step through a visual example, read the theory, then try a DSA problem.</p><div class="actions">'+
    action('/visualize','Open Visualizer')+action('/learn','Read DSA notes','secondary')+action('/arena/solve','Practice DSA','secondary')+
    '</div></div>'+renderMascot()+'</div></section></div>';
  attachMascot(main);
}



function login() {
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/assets/node-login.css';
  document.head.append(style);
  main.innerHTML = '<section class="node-login" aria-labelledby="node-login-title">'+
    '<svg class="node-login-filter" width="0" height="0" aria-hidden="true" focusable="false"><defs><filter id="node-login-goo" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur in="SourceGraphic" stdDeviation="12" result="blur"/><feColorMatrix in="blur" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 19 -8"/><feComposite in="SourceGraphic" operator="atop"/></filter></defs></svg>'+
    '<div class="node-login-motion" aria-hidden="true"><div class="node-login-liquid"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>'+
    '<div class="node-login-auth-host"><p role="status">Loading sign-in preview…</p></div></section>';
  const host = main.querySelector('.node-login-auth-host');
  void import('/vendor/auth-switch.js').then(({mountAuthSwitch})=>mountAuthSwitch(host)).catch(error=>{
    console.error(error);
    host.innerHTML = '<div class="node-login-inner"><h1 id="node-login-title">Sign in</h1><p>Account sign-in is unavailable.</p><a class="button" href="/home">Continue as guest</a></div>';
  });
  const section = main.querySelector('.node-login');
  const pointer = matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)');
  section.addEventListener('pointermove', event => {
    if (!pointer.matches) return;
    const box = section.getBoundingClientRect();
    section.style.setProperty('--login-x',((event.clientX-box.left)/box.width-.5)*34+'px');
    section.style.setProperty('--login-y',((event.clientY-box.top)/box.height-.5)*34+'px');
  }, {passive:true});
  section.addEventListener('pointerleave', () => {
    section.style.removeProperty('--login-x'); section.style.removeProperty('--login-y');
  });
}

function home() {
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/assets/node-home.css';
  document.head.append(style);
  main.innerHTML = '<section class="wrap page node-home" aria-labelledby="node-home-title">' +
    '<div class="node-home-daily"><h1 id="node-home-title">Today in Place AI</h1></div>' +
    '<div class="node-home-streak"><p role="status">Loading your practice streak.</p></div>' +
    '<div class="node-home-links"><a href="/profile">My learning profile</a><a href="/profile?tab=saved">Saved examples</a><a href="/login">Sign in</a><a href="/landing">Back to landing page '+icon('up')+'</a></div></section>';
  const daily = main.querySelector('.node-home-daily');
  void import('/assets/home-daily.js').then(({mountDailyWorkspace}) => {
    if (daily.isConnected) mountDailyWorkspace(daily);
  }).catch(() => {});
  const host = main.querySelector('.node-home-streak');
  void import('/vendor/home-streak.js').then(({mountHomeStreak}) => {
    if (host.isConnected) mountHomeStreak(host);
  }).catch(() => {
    const status = host.querySelector('[role="status"]');
    if (status) status.textContent = 'Practice streak is unavailable right now.';
  });
}

function visualize() {
  const query = new URLSearchParams(location.search);
  if(query.get('view')==='universe'&&!query.has('topic')&&!query.has('concept')&&!query.has('group')&&!query.has('mode')&&!query.has('input')){mountUniverse(main);return;}
  const cinematic = studioConceptFor(query);
  if(cinematic){
    main.innerHTML='<p class="wrap page" role="status">Loading visualization…</p>';
    const release=window.placePageLoaderHold?.();
    void mountIntegratedStudio(main,cinematic).catch(error=>{
      console.error(error);
      main.replaceChildren();
      const status=document.createElement('p');status.className='wrap page';status.setAttribute('role','status');status.textContent='The visualizer could not load. ';
      const link=document.createElement('a');link.href=classicURL(cinematic)||'/visualize';link.textContent=classicURL(cinematic)?'Open classic lesson':'Return to DSA topics';
      status.append(link);main.append(status);
    }).finally(()=>release?.());
    return;
  }
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/assets/visual-workspace.css';
  document.head.append(style);
  main.innerHTML = '<p class="wrap page" role="status">Loading the visualization workspace…</p>';
  const focusedBfs = query.get('topic') === 'bfs' && !['lab','input','mode','saved','resume','replay','view'].some(key => query.has(key));
  const workspace = focusedBfs
    ? import('./visual-bfs.js').then(({mountBfs}) => mountBfs(main))
    : import('./visual-workspace.js').then(({mountVisualWorkspace}) => mountVisualWorkspace(main));
  void workspace.catch(error => {
    console.error(error);
    main.innerHTML = '<p class="wrap page" role="status">The visualization workspace could not load. Refresh to try again.</p>';
  });
}

const branchOptions = (current, extra = []) => [...extra, ...Object.keys(branches)].map(branch => `<option ${branch === current ? 'selected' : ''}>${branch}</option>`).join('');
const field = (label, name, value = '', attributes = '') => `<label>${label}<input name="${name}" value="${html(value)}" ${attributes}></label>`;
const closeButton = '<button class="close" type="button" aria-label="Close dialog">×</button>';
function showDialog(title, content) {
  dialog.innerHTML = `${closeButton}<h2 id="dialog-title">${html(title)}</h2>${content}`;
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.showModal();
}
const flash = (message) => { document.querySelector('#status').textContent = message; };

function marketplace() {
  const categories = ['All categories','Notes','Projects','Templates','Resources','Services'];
  const categoryOptions = (choices) => choices.map(category => `<option>${category}</option>`).join('');
  main.innerHTML = `<div class="wrap page">${sectionIntro('Student resources','Marketplace','Browse sample listings and save your own draft in this browser.')}
    <div class="toolbar"><label>Category<select id="category">${categoryOptions(categories)}</select></label><label>Engineering branch<select id="market-branch">${branchOptions('All branches',['All branches'])}</select></label>
    <label class="toggle"><input type="checkbox" id="saved-only"> Saved only</label><button class="button" id="new-listing">Draft a listing</button></div><p id="status" class="green" role="status"></p><div id="listings" class="cards"></div></div>`;
  const category = main.querySelector('#category');
  const branch = main.querySelector('#market-branch');
  const savedOnly = main.querySelector('#saved-only');
  const list = main.querySelector('#listings');
  const render = () => {
    const items = [...state.listings, ...starterListings].filter(item =>
      (category.value === 'All categories' || item.category === category.value)
      && (branch.value === 'All branches' || !branch.value || item.branch === branch.value || item.branch === 'All branches')
      && (!savedOnly.checked || state.savedListings.includes(item.id)));
    list.innerHTML = items.map(item => `<article class="panel padded">
      <div class="row"><span class="tag">${html(item.category)} · ${html(item.branch)}</span><span class="muted">${item.draft ? 'Your draft' : 'Sample'}</span></div>
      <h2>${html(item.title)}</h2><p class="muted">${html(item.description)}</p>
      <div class="row"><strong class="green">₹${Number(item.price).toLocaleString('en-IN')}</strong><button class="button small secondary" aria-pressed="${state.savedListings.includes(item.id)}" data-save="${html(item.id)}">${state.savedListings.includes(item.id) ? 'Unsave' : 'Save'}</button></div>
      </article>`).join('') || '<p class="muted">No items match these filters.</p>';
  };
  [category, branch, savedOnly].forEach(control => control.onchange = render);
  list.onclick = event => {
    const button = event.target.closest('[data-save]');
    if (!button) return;
    const id = button.dataset.save;
    const bookmarked = state.savedListings.includes(id);
    state.savedListings = bookmarked ? state.savedListings.filter(item => item !== id) : [...state.savedListings, id];
    flash(localStatus(bookmarked ? 'Item removed from saved listings.' : 'Item saved.', save()));
    render();
    (list.querySelector(`[data-save="${id}"]`) ?? savedOnly).focus();
  };
  main.querySelector('#new-listing').onclick = () => {
    showDialog('Draft a listing', `<p class="muted">Drafts are stored in this browser. Checkout and payouts are planned.</p>
      <form class="form">${field('Title','title','','required maxlength="70"')}
      <label>Category<select name="category">${categoryOptions(categories.slice(1))}</select></label>
      <label>Branch<select name="branch">${branchOptions('All branches',['All branches'])}</select></label>
      <label>Description<textarea name="description" maxlength="400" required></textarea></label>
      ${field('Price in ₹','price','','type="number" min="0" max="100000" step="1" required')}
      <button class="button">Save draft</button><p class="muted" role="status"></p></form>`);
    dialog.querySelector('form').onsubmit = event => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = Object.fromEntries(new FormData(form));
      if (!data.title.trim() || !data.description.trim()) {
        form.querySelector('[role="status"]').textContent = 'Enter a title and description.';
        return;
      }
      state.listings.unshift({ ...data, title:data.title.trim(), description:data.description.trim(), id:crypto.randomUUID(), draft:true });
      flash(localStatus('Listing draft saved.', save()));
      category.value = 'All categories';
      branch.value = 'All branches';
      savedOnly.checked = false;
      dialog.close();
      render();
    };
  };
  render();
}

function validatedUrl(value, platform) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    if (platform && (!platforms[platform]?.includes(url.hostname) || url.pathname === '/')) return null;
    return url.href;
  } catch {
    return null;
  }
}
const profileUI = { action, avatar, dialog, html, showDialog, stat, validatedUrl };

const pages = {
  '/home': ['Home', home],
  '/login': ['Sign in', login],
  '/landing': ['Learn, Visualize & Practise', landing],
  '/visualize': ['Algorithm Visualizer', visualize],
  '/learn': ['Data Structures and Algorithms', () => renderDsaNotes(main,html)],
  '/placements': ['Placement', () => renderPlacement(main,dialog,{html,icon})],
  '/marketplace': ['Student Marketplace', marketplace],
  '/profile': ['My profile', () => mountProfile(main,state.profile,profileUI)],
  '/profile/edit': ['Profile settings', () => openProfileSettings(main,state,profileUI,save)],
};
const [title, render] = pages[route] ?? pages['/landing'];
document.title = `Place AI — ${title}`;
render();
