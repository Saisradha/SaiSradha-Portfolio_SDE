import { sections } from '../data/profile.js';
import { projectById } from '../data/projects.js';
import { $, $$ } from './shared.js';
import { announce, closePanels, reduced, recruiterMode } from './ui.js';
import { scrollArt } from './animations.js';

const hashId = () => location.hash.slice(1);
const isCase = () => hashId().startsWith('project/');
const exitURL = () => location.pathname + '#home';
let restoreScroll, returnFocus, caseVisible = false, currentId;
let presentProject, selectSkill, renderedURL;

function showSection(id, instant = false, focus = true) {
  let target = document.getElementById(id);
  if (target?.matches('details')) target.open = true;
  if (!target || !$('#portfolio').contains(target)) target = $('#home');
  if (focus) {
    const focusTarget = target.matches('details') ? $('summary', target) : target;
    if (!focusTarget.matches('summary')) focusTarget.tabIndex = -1;
    focusTarget.focus({ preventScroll: true });
  }
  const behavior = reduced() || instant ? 'instant' : 'smooth';
  if (target.id === 'home') window.scrollTo({ top: 0, behavior });
  else target.scrollIntoView({ behavior, block: 'start' });
}

export function navigate(to, { replace = false } = {}) {
  const url = new URL(to, location.href);
  if (url.origin !== location.origin) return;
  const project = url.hash.startsWith('#project/');
  // Projects also open from the recruiter summary. Section links leave that mode.
  if (!project && url.hash) url.searchParams.delete('mode');
  if (project && !isCase()) {
    restoreScroll = window.scrollY;
    returnFocus = document.activeElement;
  }
  const state = project ? { caseEntry: isCase() ? !!history.state?.caseEntry : true } : {};
  const reuse = replace || (project && isCase()) || url.href === location.href;
  history[reuse ? 'replaceState' : 'pushState'](state, '', url);
  route(false);
}

function route(initial) {
  renderedURL = location.href;
  const mode = new URLSearchParams(location.search).get('mode') === 'recruiter';
  const modeChanged = recruiterMode() !== mode;
  document.documentElement.toggleAttribute('data-recruiter', mode);
  if (modeChanged || initial) announce('mode', mode);
  const [type, id, tab] = hashId().split('/');
  const project = type === 'project' && projectById(id);
  const dialog = $('#case-study');
  if (project) {
    closePanels(dialog);
    caseVisible = true;
    presentProject(project, tab === 'demo');
    return;
  }
  closePanels();
  if (caseVisible) {
    caseVisible = false;
    if (restoreScroll != null && !modeChanged && initial) {
      // A history traversal may still focus the previous fragment after popstate.
      const top = restoreScroll, opener = returnFocus, url = renderedURL;
      restoreScroll = returnFocus = null;
      requestAnimationFrame(() => {
        if (location.href !== url || caseVisible) return;
        window.scrollTo({ top, behavior: 'instant' });
        if (opener?.isConnected && !opener.closest('dialog:not([open])')) opener.focus({ preventScroll: true });
      });
      return;
    }
    restoreScroll = returnFocus = null;
  }
  if (mode) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (modeChanged) $('#overview').focus({ preventScroll: true });
  } else if (type || modeChanged || !initial) {
    showSection(type === 'project' ? 'projects' : type, initial || modeChanged, !initial);
  }
}

function dock() {
  const nav = $('#dock'), items = $$('.dock-item',nav), bar = $('#masthead');
  const anchors = sections.map(({ id }) => document.getElementById(id));
  let previous = scrollY, queued = false, direction = 0, track = 0;
  const transform = x => {
    items.forEach(item => {
      const rect = item.getBoundingClientRect();
      const d = Math.abs(x - (rect.x + rect.width / 2));
      const near = !reduced() && d < 107 ? (1 + Math.cos(Math.PI * d / 107)) / 2 : 0;
      item.style.setProperty('--magnify', 1 + near * .25);
      item.style.setProperty('--lift', (-5 * near) + 'px');
    });
  };
  nav.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && e.clientX && innerWidth > 740) transform(e.clientX);
  });
  nav.addEventListener('pointerleave', () => transform(-1e3));
  nav.addEventListener('keydown', e => {
    const available = items.filter(t => t.offsetWidth);
    const idx = available.indexOf(e.target);
    if (idx < 0) return;
    const dest = { ArrowRight: idx + 1, ArrowLeft: idx - 1, Home: 0, End: available.length - 1 }[e.key];
    if (dest == null) return;
    e.preventDefault();
    e.stopPropagation();
    available[(dest + available.length) % available.length].focus({ preventScroll: true });
  });
  const reveal = () => {
    nav.classList.remove('away');
    document.body.classList.remove('scroll-down');
  };
  nav.addEventListener('focusin', reveal);
  document.addEventListener('keydown', e => { if (e.key === 'Tab') reveal(); });
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && innerHeight - e.clientY < 28) reveal();
  }, { passive: true });

  function update() {
    queued = false;
    if (recruiterMode()) return;
    const y = Math.max(0, scrollY);
    const delta = y - previous;
    const end = y + innerHeight >= document.documentElement.scrollHeight - 5;
    if (Math.sign(delta) !== direction) track = 0;
    direction = Math.sign(delta);
    track += Math.abs(delta);
    if (end || y < 72 || delta < 0 && track >= 6) reveal();
    else if (delta > 0 && track > 42 && !nav.matches(':focus-within')) {
      nav.classList.add('away');
      document.body.classList.add('scroll-down');
    }
    bar.classList.toggle('scrolled', y > 26);
    document.body.classList.toggle('past-hero', y > innerHeight * .42);
    previous = y;
    const section = end ? 'contact' : anchors.filter(s => s.getBoundingClientRect().top < innerHeight * .41).at(-1)?.id || 'home';
    const active = ({ certifications: 'education', github: 'projects' })[section] || section;
    if (currentId !== active) {
      currentId = active;
      $('a[aria-current]', nav)?.removeAttribute('aria-current');
      $('a[href="#' + active + '"]', nav)?.setAttribute('aria-current','location');
    }
    scrollArt();
  }
  function refresh() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', refresh, { passive: true });
  window.addEventListener('resize', refresh);
  document.addEventListener('sc:mode', refresh);
  document.addEventListener('sc:motion', () => { transform(-1e3); refresh(); });
  update();
}

export function initNavigation({ showProject, chooseSkill }) {
  presentProject = showProject;
  selectSkill = chooseSkill;
  dock();
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = a.getAttribute('href');
    if (!(href.startsWith('#') || href === '?mode=recruiter')) return;
    e.preventDefault();
    if (a.dataset.skillLink) selectSkill(a.dataset.skillLink);
    navigate(a.hasAttribute('data-exit') ? exitURL() : href);
  });
  $('#case-study').addEventListener('close', () => {
    if (!isCase() || $('#case-study').open) return;
    if (history.state?.caseEntry) history.back();
    else navigate(recruiterMode() ? '?mode=recruiter' : '#projects', { replace: true });
  });
  function restore() {
    // Chrome dispatches both events during a single history traversal.
    if (location.href !== renderedURL) route(true);
  }
  window.addEventListener('popstate', restore);
  window.addEventListener('hashchange', restore);
  route(true);
}
