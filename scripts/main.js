import { profile } from '../data/profile.js';
import { $, $$ } from './shared.js';
import { action, copy, mountPanels, openPanel, toast } from './ui.js';
import { initTheme, setTheme, toggleMotion } from './theme.js';
import { initNavigation } from './navigation.js';
import { animations } from './animations.js';

import { initProjects, showProject } from './projects.js';
import { initExperience } from './experience.js';
import { initSkills, chooseSkill } from './skills.js';
import { initGitHub } from './github.js';
import { easterEggs, matrix } from './easter-eggs.js';

const apps = {
  assistant: () => import('./assistant.js').then(m => m.openAssistant()),
  terminal: () => import('./terminal.js').then(m => m.openTerminal()),
  palette: () => import('./command-palette.js').then(m => m.openPalette()),
};
const pending = new Set();
async function run(name, value) {
  if (name !== 'menu' && $('#menu').open) $('#menu').close();
  if (Object.hasOwn(apps,name)) {
    if (pending.has(name)) return;
    pending.add(name);
    try { await apps[name](); }
    catch { toast('This tool could not load. Please check your connection and reload.'); }
    finally { pending.delete(name); }
    return;
  }
  switch (name) {
    case 'theme': setTheme(value); break;
    case 'motion': toggleMotion(); break;
    case 'menu': openPanel($('#menu'),'button'); break;
    case 'email': copy(profile.email,'Email address copied'); break;
    case 'share': copy(location.href,'Link copied'); break;
    case 'print': window.print(); break;
    case 'matrix': matrix(); break;
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (button && button.dataset.action !== 'close') action(button.dataset.action);
});
document.addEventListener('sc:action', event => run(event.detail.name, event.detail.value));
document.addEventListener('keydown',event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (!event.repeat) action('palette');
  }
});
if (/Mac|iPhone|iPad/.test(navigator.platform)) {
  $$('[data-modifier]').forEach(k => k.textContent = '⌘');
}
mountPanels();
initTheme();
initProjects();
initSkills();
initExperience();
initNavigation({ showProject, chooseSkill });
animations();
let flight;
function loadFlight() {
  if (!document.documentElement.hasAttribute('data-recruiter')) {
    flight ??= import('./flight.js').then(module => module.scene());
  }
}
document.addEventListener('sc:mode',loadFlight);
loadFlight();
initGitHub();
easterEggs();
