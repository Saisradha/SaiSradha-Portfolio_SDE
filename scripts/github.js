import { profile, links } from '../data/profile.js';
import { projects } from '../data/projects.js';
import { $, icon, escape as e, external } from './shared.js';
import { settings } from './ui.js';

const api = 'https://api.github.com/users/' + encodeURIComponent(profile.github);
const prefix = 'public-v2:' + profile.github;
const freshness = 30 * 60_000, maxAge = 24 * 60 * 60_000;
const labels = {
  PushEvent: 'Pushed changes', CreateEvent: 'Created a ref or repository', IssuesEvent: 'Updated issues',
  WatchEvent: 'Starred', PullRequestEvent: 'Updated a pull request', IssueCommentEvent: 'Commented on an issue',
  PullRequestReviewEvent: 'Reviewed a pull request', ForkEvent: 'Forked', ReleaseEvent: 'Published a release',
  DeleteEvent: 'Deleted a ref', PublicEvent: 'Made public', PullRequestReviewCommentEvent: 'Commented on a review',
};
const featured = projects.filter(p=>p.repo).map(p=>p.repo.split('/').at(-1));
const validName = name => typeof name === 'string' && /^[\w.-]{1,100}$/.test(name) && !['.','..'].includes(name);
const numeric = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;

// Cache only the public fields needed to draw the activity section.
export function publicRepos(data) {
  return data.filter(repo=>repo?.private === false && (!repo.visibility || repo.visibility === 'public') &&
    repo.owner?.login?.toLowerCase() === profile.github.toLowerCase() && validName(repo.name))
    .map(repo=>({
      name: repo.name, stars: numeric(repo.stargazers_count), forks: numeric(repo.forks_count),
      language: typeof repo.language === 'string' ? repo.language.slice(0,40) : '', fork: !!repo.fork,
    }));
}

export function publicEvents(data, repos) {
  const allowed = new Set(repos.map(repo=>profile.github.toLowerCase() + '/' + repo.name.toLowerCase()));
  return data.filter(event=>event?.public === true && allowed.has(event.repo?.name?.toLowerCase()) &&
    Number.isFinite(Date.parse(event.created_at))).map(event=>({
      repo: event.repo.name.split('/')[1], time: Date.parse(event.created_at),
      action: Object.hasOwn(labels,event.type) ? labels[event.type] : 'Public event',
    })).sort((a,b)=>b.time-a.time);
}

async function loadPublic(path) {
  const controller = new AbortController();
  const timeout = setTimeout(()=>controller.abort(), 6500);
  try {
    const res = await fetch(api + path, { signal: controller.signal, credentials:'omit', headers:{ Accept:'application/vnd.github+json' } });
    if (res.status === 403 || res.status === 429) {
      const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000;
      const wait = Number(res.headers.get('retry-after')) * 1000;
      const limit = Math.max(reset || 0, Date.now() + (wait || 60_000));
      settings.set(prefix+':retry',String(limit));
      throw Error('limited');
    }
    if (!res.ok) throw Error('unavailable');
    const data = await res.json();
    if (!Array.isArray(data)) throw Error('invalid');
    return data;
  } finally { clearTimeout(timeout); }
}

function cached() {
  try {
    const entry = JSON.parse(settings.get(prefix));
    if (!entry || !Number.isFinite(entry.at)) return null;
    const age = Date.now() - entry.at;
    if (age < 0 || age >= maxAge || !Array.isArray(entry.repos) || !entry.repos.length ||
        !entry.repos.every(repo => validName(repo?.name) && typeof repo.language === 'string')) return null;
    const names = new Set(entry.repos.map(repo => repo.name.toLowerCase()));
    if (entry.events !== null && (!Array.isArray(entry.events) || !entry.events.every(event =>
      validName(event?.repo) && names.has(event.repo.toLowerCase()) && typeof event.action === 'string' &&
      Number.isFinite(event.time) && Number.isFinite(new Date(event.time).getTime())))) return null;
    return entry;
  } catch { return null; }
}
const repoLink = name => links.github + '/' + encodeURIComponent(name);
const stamp = time => new Intl.DateTimeFormat('en-GB',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(time));

function activity(events) {
  if (!events?.length) return `<p>${events ? 'No recent events on these public repositories.' : 'Recent events are temporarily unavailable.'}</p>`;
  const days = new Map();
  for (const event of events) {
    const date = new Date(event.time).toISOString().slice(0,10);
    days.set(date, (days.get(date)||0)+1);
  }
  const byDay = [...days].sort(([a],[b])=>a.localeCompare(b)).slice(-15);
  const most = Math.max(...byDay.map(([,n])=>n));
  const counts = byDay.map(([date,n]) => `${stamp(date)} UTC · ${n} public event${n === 1 ? '' : 's'}`);
  const bars = byDay.map(([,n],i) => `<span data-day="${counts[i]}" class="${i===byDay.length-1?'selected':''}" style="--bar:${100*n/most}%"></span>`).join('');
  const latest = events.slice(0,3).map(ev=>`<li>
    ${icon('gitCommitHorizontal',16)}
    <div>${e(ev.action)}<a href="${repoLink(ev.repo)}" ${external}>${e(ev.repo)}</a></div>
    <span>${stamp(ev.time)}</span></li>`).join('');
  return `<ul class="event-list">${latest}</ul>${byDay.length>2?`
    <div class="event-chart">
      <div class="event-bars" aria-hidden="true">${bars}</div>
      <input type="range" min="0" max="${byDay.length-1}" value="${byDay.length-1}" aria-label="Events per active day" aria-valuetext="${counts.at(-1)}">
    </div>
    <small class="event-count">${counts.at(-1)}</small>
    <small>Active days · ${stamp(byDay[0][0])} – ${stamp(byDay.at(-1)[0])} UTC</small>`:''}`;
}
function summary({repos,events,at,truncated}) {
  const languages = new Map();
  repos.filter(r=>r.language && !r.fork).forEach(r=>languages.set(r.language,(languages.get(r.language)||0)+1));
  const langs = [...languages].sort((a,b)=>b[1]-a[1]).slice(0,5);
  const sum = key => repos.reduce((total,r)=>total+numeric(r[key]),0);
  const highlights = featured.map(name=>repos.find(r=>r.name===name)).filter(Boolean).slice(0,4);
  return `<div class="git-overview">
    <div class="repo-summary">
      <h3>${repos.length}${truncated?'+':''} public repositories</h3>
      <p class="repo-totals">${icon('star',16)} ${sum('stars')} stars ${icon('gitFork',16)} ${sum('forks')} forks${truncated?' · latest 100':''}</p>
      ${langs.length?`<h4>Primary languages</h4>
      <div class="lang-list">${langs.map(([name,count])=>`<span>${e(name)} <b>${count}</b></span>`).join('')}</div>
      <small>By repository count, excluding forks</small>`:''}
      <small>Public GitHub data · ${new Date(at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small>
    </div>
    <div><h4>Featured repositories</h4>${highlights.map(repo=>`<a class="featured-repo" href="${repoLink(repo.name)}" ${external}>
      ${icon('folderOpen',18)}<span>${e(repo.name)}<small>${e(repo.language)}</small></span>${icon('arrowUpRight',15)}</a>`).join('') || '<p>No featured repositories in this response.</p>'}</div>
    <div><h4>Recent events</h4>${activity(events)}<small>Latest public activity on owned repositories</small></div>
  </div>`;
}

let running = false;
async function refresh(force = false) {
  const root = $('#github-data');
  if (running) return;
  const cache = cached();
  const blocked = () => Number(settings.get(prefix + ':retry')) > Date.now();
  function fallback() {
    const msg = blocked() ? 'GitHub’s request limit has been reached.' : 'GitHub activity is temporarily unavailable.';
    root.innerHTML = (cache ? summary(cache) : '') +
      `<div class="git-offline">${icon('cloudOff',23)}<p>${msg} ${cache?'Showing the last saved public snapshot.':'Visit the public profile to explore the repositories.'}</p>
        ${blocked() ? `<a class="text-link" href="${links.github}" ${external}>View profile ${icon('arrowUpRight',15)}</a>` : '<button class="button outline" data-retry>Retry</button>'}</div>`;
  }
  if (cache && Date.now() - cache.at < freshness && !force) {
    root.innerHTML = summary(cache);
    return;
  }
  if (blocked()) return fallback();
  running = true;
  root.setAttribute('aria-busy','true');
  root.innerHTML = cache ? summary(cache) : '<div class="skeleton" role="status"><span class="sr-only">Loading public GitHub activity</span><i></i><i></i><i></i></div>';
  try {
    const rows = await loadPublic('/repos?type=owner&sort=updated&per_page=100');
    const repos = publicRepos(rows);
    if (!repos.length) throw Error('empty');
    let events = null;
    try { events = publicEvents(await loadPublic('/events/public?per_page=100'),repos); } catch { /* The repository response remains useful. */ }
    const entry = { at:Date.now(), repos, events, truncated:rows.length===100 };
    settings.set(prefix,JSON.stringify(entry));
    root.innerHTML = summary(entry);
  } catch { fallback(); }
  finally { running = false; root.removeAttribute('aria-busy'); }
}

export function initGitHub() {
  const root = $('#github-data');
  root.addEventListener('click', e=>{ if (e.target.closest('[data-retry]')) refresh(true); });
  function selectDay(event) {
    const input = event.target.closest('.event-chart input');
    if (!input) return;
    const bars = $('.event-bars',root).children;
    if (event.type === 'pointermove') {
      if (event.pointerType !== 'mouse' || event.buttons) return;
      const bounds = input.getBoundingClientRect();
      input.value = Math.floor((event.clientX - bounds.left) / bounds.width * bars.length);
    }
    const selected = bars[input.valueAsNumber];
    if (selected.classList.contains('selected')) return;
    $('.event-bars .selected',root)?.classList.remove('selected');
    selected.classList.add('selected');
    input.setAttribute('aria-valuetext',selected.dataset.day);
    $('.event-count',root).textContent = selected.dataset.day;
  }
  root.addEventListener('input',selectDay);
  root.addEventListener('pointermove',selectDay);
  if (!('IntersectionObserver' in window)) { refresh(); return; }
  const observer = new IntersectionObserver(([entry])=>{
    if (entry.isIntersecting) { observer.disconnect(); refresh(); }
  },{ rootMargin:'360px' });
  observer.observe($('#github'));
}
