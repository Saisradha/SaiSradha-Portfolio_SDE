import { profile, links, resumeLabel } from '../data/profile.js';

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = value => String(value).replace(/[&<>"']/g, match => entities[match]);
export const icon = (name, size = 20) =>
  `<svg aria-hidden="true" focusable="false" class="icon" width="${size}" height="${size}" viewBox="0 0 24 24"><use href="assets/icons/ui.svg#${escape(name)}"></use></svg>`;
export const tags = items => `<div class="tags">${items.map(t => `<span>${escape(t)}</span>`).join('')}</div>`;
export const external = 'target="_blank" rel="noopener noreferrer"';
export const resumeLink = (style = 'button outline') =>
  `<a class="${style}" href="${escape(links.resume)}" ${profile.resume ? external : ''}>${icon('fileText', 18)}${resumeLabel}</a>`;
export const projectLink = (item, label = item.name, style = 'text-link') =>
  `<a class="${style}" href="#project/${item.id}">${escape(label)} ${icon('arrowUpRight', 16)}</a>`;

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const $$ = (query, scope = document) => [...scope.querySelectorAll(query)];
export const $ = (query, scope = document) => scope.querySelector(query);
