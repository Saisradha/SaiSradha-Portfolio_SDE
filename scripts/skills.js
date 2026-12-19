import { skills } from '../data/skills.js';
import { projectsUsing } from '../data/projects.js';
import { $, $$, escape as e, external, icon, projectLink, clamp } from './shared.js';
import { animate } from './ui.js';

const space = $('.tech-space'), details = $('#tech-details'), lines = $('.connections', space);
const filters = $$('#skills [data-filter]'), tabs = $$('#skills [data-view]'), nodes = $$('[data-tech]', space);
const byId = new Map(skills.map(s => [s.id, s]));
let selected = skills[0], active = selected, group = 'All', view = 'grid', frame = 0;
const available = () => nodes.filter(btn => !btn.hidden);
const nodeFor = skill => nodes.find(btn => btn.dataset.tech === skill.id);

function populate(skill) {
  if (!skill || (active === skill && details.childElementCount)) return;
  active = skill;
  const uses = projectsUsing(skill.name);
  const extra = skill.link ? `<a class="text-link" href="${skill.link}" ${external}>${e(skill.label)} ${icon('arrowUpRight',16)}</a>` : '';
  details.innerHTML = `${icon(skill.icon, 39)}
    <div class="mini-label">${e(skill.group)}</div>
    <h3>${e(skill.name)}</h3><p>${e(skill.detail)}</p>
    ${uses.length || extra ? `<div class="tech-links">
      <div class="mini-label">Used in</div>
      ${uses.map(p=>projectLink(p)).join('')}${extra}</div>` : ''}`;
  animate(details, [{ opacity: .65, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], 175);
  const connections = skills.filter(s => s !== active && (s.group === active.group ||
    uses.some(p => p.stack.includes(s.name))));
  nodes.forEach(btn => {
    const linked = connections.includes(byId.get(btn.dataset.tech));
    btn.classList.toggle('related', linked);
  });
  layout();
}

function layout() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const shown = available();
    const width = space.clientWidth;
    if (!width) return;
    let rings = '';
    if (view === 'orbit') {
      // Concentric tracks have proportional capacity. Small screens split the
      // overview into categories so each item remains large enough for touch.
      const total = shown.length;
      const levels = total > 20 ? 3 : total > 8 ? 2 : 1;
      const diameter = clamp(width * (total > 20 ? .079 : .12), 34, 60);
      space.style.setProperty('--node', diameter + 'px');
      let from = 0;
      for (let level = 1; level <= levels; level++) {
        const count = level === levels ? total - from : Math.round(total * level / (levels * (levels + 1) / 2));
        const radius = total === 1 ? 0 : (width - diameter - 18) * .5 * level / levels * (total < 9 ? .8 : 1);
        rings += `<circle cx="50%" cy="50%" r="${radius}"/>`;
        for (let j = 0; j < count; j++) {
          const btn = shown[from++];
          const angle = Math.PI * (2 * j / count - .5 + .085 * level);
          btn.style.setProperty('--x', width / 2 + radius * Math.cos(angle) + 'px');
          btn.style.setProperty('--y', width / 2 + radius * Math.sin(angle) + 'px');
        }
      }
    }
    const source = nodeFor(active);
    if (!source || source.hidden) { lines.innerHTML = rings; return; }
    const box = space.getBoundingClientRect();
    const point = el => {
      const r = el.getBoundingClientRect();
      return [r.x - box.x + r.width / 2, r.y - box.y + r.height / 2];
    };
    const [x,y] = point(source);
    const linked = shown.filter(el=>el.classList.contains('related')).map(point);
    linked.sort(([a,b],[c,d])=>Math.hypot(a-x,b-y) - Math.hypot(c-x,d-y));
    const paths = linked.slice(0, 7).map(([a,b])=>`<path d="M${x},${y} Q${(x+a)/2 + (b-y)*.12},${(y+b)/2} ${a},${b}"/>`);
    lines.innerHTML = rings + paths.join('');
  });
}

function select(skill) {
  selected = skill;
  nodes.forEach(btn=>btn.setAttribute('aria-pressed', btn.dataset.tech === skill.id));
  populate(skill);
}
function apply(groupName, preferred = selected) {
  group = groupName;
  filters.forEach(b=>b.setAttribute('aria-pressed', b.dataset.filter === group));
  nodes.forEach(btn => {
    btn.hidden = group !== 'All' && byId.get(btn.dataset.tech).group !== group;
  });
  const chosen = group === 'All' || preferred.group === group ? preferred : byId.get(available()[0].dataset.tech);
  select(chosen);
  layout();
  animate(space, [{ opacity: .5, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }]);
}

export function chooseSkill(id) {
  const skill = byId.get(id);
  if (skill) apply(skill.group, skill);
}
export function initSkills() {
  filters.forEach(button => button.addEventListener('click', () => {
    if (button.dataset.filter === 'All' && view === 'orbit' && space.clientWidth < 510) switchView('grid');
    apply(button.dataset.filter);
  }));
  function switchView(next) {
    view = next;
    tabs.forEach(tab=>tab.setAttribute('aria-pressed', tab.dataset.view === view));
    space.classList.toggle('orbit', view === 'orbit');
    if (view === 'orbit' && group === 'All' && space.clientWidth < 510) apply(selected.group);
    layout();
    animate(space,[{ transform: 'scale(.975)', opacity: .4 }, { transform: 'none', opacity: 1 }], 360);
  }
  tabs.forEach(tab=>tab.addEventListener('click',()=>switchView(tab.dataset.view)));
  nodes.forEach(btn=>{
    const s = byId.get(btn.dataset.tech);
    btn.addEventListener('click',() => {
      select(s);
      if (matchMedia('(max-width: 800px)').matches && details.getBoundingClientRect().top < $('#masthead').offsetHeight) {
        details.scrollIntoView({ block: 'start' });
      }
    });
    btn.addEventListener('pointerenter',event => {
      if (event.pointerType === 'mouse' && innerWidth > 800) populate(s);
    });
    btn.addEventListener('focus',()=>populate(s));
  });
  space.addEventListener('pointerleave',()=>populate(selected));
  space.addEventListener('focusout',e => {
    if (!space.contains(e.relatedTarget)) populate(selected);
  });
  if ('ResizeObserver' in window) new ResizeObserver(() => {
    if (view === 'orbit' && group === 'All' && space.clientWidth > 0 && space.clientWidth < 510) apply(selected.group);
    layout();
  }).observe(space);
  window.addEventListener('resize',layout);
  document.addEventListener('sc:mode',layout);
  select(selected);
}
