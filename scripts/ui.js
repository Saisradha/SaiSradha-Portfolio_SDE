import { $, $$ } from './shared.js';

export const settings = {
  get(key) {
    try { return localStorage.getItem('sc:' + key); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem('sc:' + key, value); } catch { /* Preferences are optional. */ }
  },
};

export const reduced = () => document.documentElement.dataset.motion === 'reduced' || recruiterMode();
export const recruiterMode = () => document.documentElement.hasAttribute('data-recruiter');
export const announce = (name, detail) => document.dispatchEvent(new CustomEvent('sc:' + name, { detail }));
export const action = (name, value) => announce('action', { name, value });

export function openPanel(dialog, focus) {
  if (!dialog.open) dialog.showModal();
  if (focus) $(focus, dialog)?.focus({ preventScroll: true });
}
export function closePanels(except = null) {
  for (const panel of $$('dialog[open]').reverse()) if (panel !== except) panel.close();
}
// Keep a reference even if the previous dialog is redrawn during a notification.
let toastNode;
export function mountPanels() {
  toastNode = $('#toast');
  for (const dialog of $$('dialog')) {
    let beganOutside = false;
    const outside = event => {
      const r = dialog.getBoundingClientRect();
      return event.target === dialog && (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom);
    };
    dialog.addEventListener('pointerdown', e => { beganOutside = outside(e); });
    dialog.addEventListener('click', e => {
      if ((beganOutside && outside(e)) || e.target.closest('[data-action="close"]')) dialog.close();
      beganOutside = false;
    });
    dialog.addEventListener('close', () => {
      if (dialog.contains(toastNode)) document.body.append(toastNode);
    });
  }
}

let toastTimer;
export function toast(message) {
  const panel = $$('dialog[open]').at(-1);
  const el = toastNode;
  (panel || document.body).append(el);
  clearTimeout(toastTimer);
  el.textContent = message;
  el.classList.add('visible');
  toastTimer = setTimeout(() => el.classList.remove('visible'), 2500);
}

// The fallback exposes the exact text if the browser blocks clipboard access.
export async function copy(value, confirmation = 'Copied') {
  try {
    await navigator.clipboard.writeText(value);
    toast(confirmation);
    return true;
  } catch {
    const input = document.createElement('textarea');
    input.value = value;
    input.className = 'sr-only';
    input.setAttribute('aria-label','Text to copy');
    const previous = document.activeElement;
    ($$('dialog[open]').at(-1) || document.body).append(input);
    input.select();
    let success = false;
    try { success = document.execCommand('copy'); } catch { /* manual fallback below */ }
    input.remove();
    previous?.focus({ preventScroll: true });
    if (success) toast(confirmation);
    else window.prompt('Select and copy this text', value);
    return success;
  }
}

export function animate(element, frames, duration = 240, options = {}) {
  if (!element || !element.animate || reduced() || document.hidden) return null;
  return element.animate(frames, { duration, easing: 'cubic-bezier(.2,.74,.25,1)', ...options });
}
