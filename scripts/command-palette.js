import { links, resumeLabel, sections } from '../data/profile.js';
import { projects } from '../data/projects.js';
import { skills } from '../data/skills.js';
import { $, $$, icon, escape as e, external } from './shared.js';
import { settings, action, openPanel } from './ui.js';
import { rank } from './fuzzy.js';

const dialog = $('#palette');
const items = [
  ...sections.map(s=>({ id:s.id, label:s.label, icon:s.icon, group:'Section', href:'#'+s.id })),
  { id:'recruiter', label:'Recruiter Mode', alias:'hiring print summary', icon:'userRoundSearch', href:'?mode=recruiter' },
  { id:'resume', label:resumeLabel, alias:'resume cv', icon:'fileText', href:links.resume, outside:true },
  { id:'terminal', label:'Open Terminal', alias:'console developer',icon:'squareTerminal' },
  { id:'assistant', label:'Ask JARVIS', alias:'assistant chat',icon:'sparkles' },
  { id:'email', label:'Copy email address', alias:'contact clipboard',icon:'copy' },
  { id:'theme', label:'Toggle theme', alias:'light dark mode',icon:'sun' },
  { id:'motion', label:'Toggle reduced motion', alias:'animations accessibility',icon:'activity' },
  { id:'social-github', label:'Open GitHub', alias:'social profile',icon:'github', href:links.github, outside:true },
  { id:'social-linkedin', label:'Open LinkedIn', alias:'social profile',icon:'linkedin', href:links.linkedin, outside:true },
  ...projects.map(p=>({ id:'project-'+p.id,label:p.name,alias:p.title,icon:p.icon,group:'Project',href:'#project/'+p.id })),
  ...skills.map(s=>({id:'tech-'+s.id,label:s.name,alias:s.group,icon:s.icon,group:'Technology',href:'#skills',skill:s.id})),
];

function recent() {
  try {
    const ids = JSON.parse(settings.get('recent') || '[]');
    return Array.isArray(ids) ? ids.filter(id=>items.some(i=>i.id===id)).slice(0,4) : [];
  } catch { return []; }
}

function init() {
  dialog.innerHTML = `<div class="palette-search">${icon('search',21)}
    <input id="palette-query" role="combobox" aria-label="Search portfolio" aria-autocomplete="list" aria-haspopup="listbox"
      aria-controls="palette-results" aria-expanded="true" placeholder="Search projects, skills, commands…" autocomplete="off" spellcheck="false" maxlength="120">
    <button data-action="close">Esc<span class="sr-only"> Close search</span></button></div>
    <div id="palette-results" role="listbox" aria-label="Commands"></div>
    <div class="palette-footer"><span>↑ ↓ &nbsp;Navigate</span><span>↵ &nbsp;Open</span><span id="result-count" role="status"></span></div>`;
  const field = $('input',dialog), results = $('#palette-results');
  let index = 0, rows = [], visible = [];
  function select(i, scroll = true) {
    if (!rows.length) { field.removeAttribute('aria-activedescendant'); return; }
    rows[index]?.setAttribute('aria-selected','false');
    index = (i + rows.length) % rows.length;
    rows[index].setAttribute('aria-selected','true');
    field.setAttribute('aria-activedescendant',rows[index].id);
    if (scroll) rows[index].scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function render() {
    const query = field.value.trim(), ids = recent();
    const scored = items.map((item,i)=> {
      const primary = rank(query,item.label);
      const alias = item.alias && query ? rank(query,item.alias) : -1;
      let score = primary;
      if (alias > 0) score = Math.max(primary,Math.max(1,alias-150));
      const rankRecent = ids.indexOf(item.id);
      if (rankRecent !== -1 && score >= 0) score += (query?8:30) - rankRecent;
      return { item, score, i };
    });
    visible = scored.filter(v=>v.score>=0).sort((a,b)=>b.score-a.score || a.i-b.i).map(v=>v.item);
    results.innerHTML = visible.map((item,i)=>{
      const type = item.href ? 'a' : 'button';
      const target = item.outside && !item.href.startsWith('mailto:') ? external : '';
      return `<${type} role="option" aria-selected="false" tabindex="-1" id="cmd-${i}" data-command="${item.id}"
        ${item.href ? `href="${e(item.href)}" ${target}` : ''} ${item.skill?`data-skill-link="${item.skill}"`:''}>
        ${icon(item.icon,18)}<span>${e(item.label)}</span><small>${!query&&ids.includes(item.id)?'Recent':item.group||'Action'}</small>${icon('cornerDownLeft',15)}
      </${type}>`;
    }).join('') || '<div class="empty-search">No matches. Try “projects”, “theme” or “terminal”.</div>';
    rows = $$('[role="option"]',results);
    $('#result-count').textContent = visible.length + (visible.length === 1 ? ' result' : ' results');
    results.scrollTop = 0;
    select(0,false);
  }
  field.addEventListener('input',render);
  field.addEventListener('keydown',event=>{
    if (event.isComposing) return;
    if (['ArrowDown','ArrowUp'].includes(event.key)) {
      event.preventDefault();
      select(index + (event.key==='ArrowDown' ? 1 : -1));
    } else if (event.key==='Enter') {
      event.preventDefault();
      rows[index]?.click();
    }
  });
  results.addEventListener('pointermove',event=>{
    const row = event.target.closest('[role="option"]');
    if (row && event.pointerType==='mouse' && (event.movementX || event.movementY)) select(rows.indexOf(row),false);
  });
  results.addEventListener('click',event=>{
    const target = event.target.closest('[data-command]');
    if (!target) return;
    const item = visible[rows.indexOf(target)];
    settings.set('recent',JSON.stringify([item.id,...recent().filter(id=>id!==item.id)].slice(0,4)));
    dialog.close();
    if (!item.href) action(item.id);
  });
}
export function openPalette() {
  if (dialog.open) return dialog.close();
  if (!$('#palette-query')) init();
  const input = $('#palette-query');
  input.value = '';
  input.dispatchEvent(new Event('input'));
  openPanel(dialog,'input');
}
