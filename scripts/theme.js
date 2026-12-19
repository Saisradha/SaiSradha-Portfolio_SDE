import { $, $$, icon } from './shared.js';
import { settings, announce, toast } from './ui.js';

const root = document.documentElement;
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
let userMotion = settings.get('motion');
let shift;

export function setTheme(theme, save = true) {
  const light = theme ? theme === 'light' : root.dataset.theme !== 'light';
  if (save) {
    root.classList.add('theme-shift');
    clearTimeout(shift);
    shift = setTimeout(() => root.classList.remove('theme-shift'), 290);
  }
  root.dataset.theme = light ? 'light' : 'dark';
  $('meta[name="theme-color"]').content = light ? '#f7f7f8' : '#08090b';
  const button = $('.dock-theme');
  button.dataset.tip = light ? 'Dark theme' : 'Light theme';
  button.setAttribute('aria-label', button.dataset.tip);
  $('span', button).innerHTML = icon(light ? 'moon' : 'sun', 22);
  if (save) settings.set('theme', root.dataset.theme);
  announce('theme', root.dataset.theme);
}

function applyMotion() {
  const reduce = systemMotion.matches || userMotion === 'reduced';
  root.dataset.motion = reduce ? 'reduced' : 'full';
  if (reduce) {
    root.classList.remove('opening');
    document.getAnimations?.().forEach(anim => {
      if (anim instanceof Animation && !('animationName' in anim)) anim.cancel();
    });
  }
  $$('[data-action="motion"] span').forEach(el => {
    el.textContent = systemMotion.matches ? 'Motion reduced by system' : reduce ? 'Enable motion' : 'Reduce motion';
  });
  announce('motion', reduce);
}

export function toggleMotion() {
  if (systemMotion.matches) {
    toast('Reduced motion is enabled in your system settings.');
    return;
  }
  userMotion = userMotion === 'reduced' ? 'full' : 'reduced';
  settings.set('motion', userMotion);
  applyMotion();
  toast(userMotion === 'reduced' ? 'Motion reduced' : 'Motion enabled');
}

export function initTheme() {
  setTheme(root.dataset.theme, false);
  applyMotion();
  systemMotion.addEventListener('change', applyMotion);
  window.addEventListener('storage', event => {
    if (event.key === 'sc:theme') setTheme(event.newValue || 'dark', false);
    if (event.key === 'sc:motion') {
      userMotion = event.newValue;
      applyMotion();
    }
  });
}
