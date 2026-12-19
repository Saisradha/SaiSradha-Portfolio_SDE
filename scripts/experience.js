import { credentials } from '../data/experience.js';
import { $, $$, icon, escape as e, tags } from './shared.js';
import { openPanel } from './ui.js';

export function initExperience() {
  const dialog = $('#credential');
  $$('[data-credential]').forEach(button => button.addEventListener('click', () => {
    const item = credentials[Number(button.dataset.credential)];
    dialog.innerHTML = `<div class="panel-header">
      <span class="mini-label">${item.asset ? 'Certificate preview' : item.kind + ' record'}</span>
      <button data-action="close" class="icon-button" aria-label="Close credential">${icon('x')}</button>
    </div>
    <div class="credential-body">
      <span class="credential-mark">${icon(item.icon,30)}</span>
      <h2 id="credential-title">${e(item.title)}</h2>
      <p>${e(item.issuer)}</p>
      ${tags(item.tags)}
      ${item.asset ? `<img loading="lazy" src="${e(item.asset)}" alt="${e(item.title)} certificate">` :
        '<p class="note">This is a summary. A certificate file is unavailable.</p>'}
    </div>`;
    openPanel(dialog, '[data-action="close"]');
  }));
  $$('.year-jump a').forEach(link => link.addEventListener('click', () => {
    $$('a',link.parentElement).forEach(a=>a.removeAttribute('aria-current'));
    link.setAttribute('aria-current','date');
  }));
}
