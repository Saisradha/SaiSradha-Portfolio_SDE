import { profile } from '../data/profile.js';
import { $, $$, clamp } from './shared.js';
import { animate, reduced, recruiterMode } from './ui.js';

const fine = matchMedia('(hover: hover) and (pointer: fine)');
function clock() {
  const format = seconds => new Intl.DateTimeFormat('en-US', {
    timeZone: profile.timeZone, hour: '2-digit', minute: '2-digit',
    ...(seconds ? { second: '2-digit' } : {}), hour12: true,
  });
  const formats = [format(false), format(true)];
  const clocks = $$('[data-clock]');
  let timer;
  function tick() {
    clearTimeout(timer);
    if (document.hidden || recruiterMode()) return;
    const now = new Date();
    clocks.forEach(node => {
      const seconds = node.dataset.clock === 'seconds';
      const next = formats[Number(seconds)].format(now) + ' IST';
      if (node.textContent !== next) {
        node.dateTime = now.toISOString();
        node.textContent = next;
      }
    });
    timer = setTimeout(tick, 1010 - now.getMilliseconds());
  }
  tick();
  ['visibilitychange','sc:mode'].forEach(event => document.addEventListener(event, tick));
}

function roles() {
  const text = $('#role-text');
  let index = 0, active = true, timer;
  function schedule() {
    clearTimeout(timer);
    if (document.hidden || reduced() || !active) {
      if (reduced()) { index = 0; text.textContent = profile.roles[0]; }
      return;
    }
    timer = setTimeout(async () => {
      if ($('dialog[open]')) return schedule();
      const out = animate(text, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-7px)', opacity: 0 }], 185);
      await out?.finished.catch(() => {});
      if (!active || reduced() || document.hidden) return schedule();
      index = (index + 1) % profile.roles.length;
      text.textContent = profile.roles[index];
      animate(text, [{ transform: 'translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 320);
      schedule();
    }, 4200);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { active = entry.isIntersecting; schedule(); }).observe(text.parentElement);
  }
  ['visibilitychange','sc:motion','sc:mode'].forEach(event => document.addEventListener(event, schedule));
  schedule();
}

function interactions() {
  for (const el of $$('[data-tilt], .magnetic')) {
    const reset = () => {
      el.style.removeProperty('--mag-x');
      el.style.removeProperty('--mag-y');
      el.style.removeProperty('transform');
    };
    el.addEventListener('pointermove', e => {
      if (!fine.matches || reduced() || e.pointerType !== 'mouse') return;
      const box = el.getBoundingClientRect();
      const x = (e.clientX - box.x) / box.width - .5, y = (e.clientY - box.y) / box.height - .5;
      if (el.classList.contains('magnetic')) {
        el.style.setProperty('--mag-x', x * 8 + 'px');
        el.style.setProperty('--mag-y', y * 7 + 'px');
      } else el.style.transform = `perspective(950px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
    });
    el.addEventListener('pointerleave', reset);
    document.addEventListener('sc:motion', reset);
  }
  const light = $('.hero-light');
  let pending = 0;
  $('#home').addEventListener('pointermove', e => {
    if (pending || reduced() || !fine.matches) return;
    pending = requestAnimationFrame(() => {
      light.style.setProperty('--mx', e.clientX + 'px');
      light.style.setProperty('--my', e.clientY + scrollY + 'px');
      pending = 0;
    });
  });
}

export function scrollArt() {
  const h = window.innerHeight;
  const still = reduced();
  for (const line of $$('.timeline')) {
    const rect = line.getBoundingClientRect();
    if (rect.top > h || rect.bottom < 0) continue;
    const progress = still ? 1 : clamp((h * .59 - rect.top) / rect.height, 0, 1);
    line.style.setProperty('--progress', progress);
  }
  const art = $('.orbit-lines');
  if (art && scrollY <= h) art.style.transform = still ? '' : `translateY(${scrollY * .062}px) rotate(${scrollY * .013}deg)`;
}

export function animations() {
  clock();
  roles();
  interactions();
  const onVisibility = () => document.documentElement.classList.toggle('paused', document.hidden);
  document.addEventListener('visibilitychange', onVisibility);
  onVisibility();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        animate(entry.target, [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], 610);
      }
    }, { rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal]').forEach(el => observer.observe(el));
  }
  document.addEventListener('sc:motion', scrollArt);
  $$('details').forEach(el => el.addEventListener('toggle', () => {
    if (el.open) animate($('summary + *', el), [{ opacity: 0, transform: 'translateY(-5px)' }, { opacity: 1, transform: 'none' }], 230);
    scrollArt();
  }));
}
