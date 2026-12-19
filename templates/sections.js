import { profile, links, sections } from '../data/profile.js';
import { credentials, education, experience } from '../data/experience.js';
import { projects, projectById, filters } from '../data/projects.js';
import { skills, skillGroups } from '../data/skills.js';
import { mark } from '../data/brand.js';
import { escape as e, external, icon, projectLink, resumeLink, tags } from '../scripts/shared.js';

export const heading = (number, label, title) => `
  <div class="section-heading" data-reveal>
    <div class="eyebrow"><span>${number}</span><i></i>${label}</div>
    <h2>${title}<span class="accent">.</span></h2>
  </div>`;

export const header = `
  <header class="masthead" id="masthead">
    <div class="frame topline">
      <a class="brand" href="#home" aria-label="${profile.name} · Home">${mark}</a>
      <nav class="top-actions" aria-label="Quick actions">
        <a href="?mode=recruiter" class="recruit-link" aria-label="Recruiter Mode">${icon('userRoundSearch', 17)}<span>Recruiter<span class="full-label"> Mode</span></span></a>
        <button type="button" class="key-button js-control" data-action="palette" aria-keyshortcuts="Control+K Meta+K">
          ${icon('search', 17)} <span class="sr-only">Open command palette</span><kbd data-modifier>Ctrl</kbd> <kbd>K</kbd>
        </button>
        <a class="top-contact" href="#contact">Contact Me ${icon('arrowUpRight', 16)}</a>
      </nav>
    </div>
  </header>`;

export const hero = `
  <section id="home" aria-labelledby="hero-name">
    <div class="hero-light" aria-hidden="true"></div>
    <div class="frame hero-body">
      <div class="hero-copy">
        <p class="hello enter" style="--order:0"><span></span>Hello, I'm</p>
        <h1 id="hero-name"><span><span class="name-line enter" style="--order:1">${profile.first}</span></span>
          <span><span class="name-line enter" style="--order:2">${profile.last}<span class="accent">.</span></span></span></h1>
        <div class="role enter" style="--order:3">
          ${icon('codeXml', 26)}<span aria-hidden="true" id="role-text">${e(profile.roles[0])}</span><i></i>
          <span class="sr-only">${e(profile.roles.join(', '))}</span>
        </div>
        <p class="lead enter" style="--order:4">${e(profile.intro)}</p>
        <div class="hero-actions enter" style="--order:5">
          <a href="#projects" class="button primary magnetic">Explore My Work ${icon('arrowDownRight', 19)}</a>
          ${resumeLink('button outline magnetic')}
        </div>
        <div class="hero-meta enter" style="--order:6">
          <div class="socials">
            <a href="${links.github}" ${external} aria-label="GitHub" title="GitHub">${icon('github', 21)}</a>
            <a href="${links.linkedin}" ${external} aria-label="LinkedIn" title="LinkedIn">${icon('linkedin', 22)}</a>
            <a href="${links.email}" aria-label="Contact me by email" title="Email">${icon('mail', 21)}</a>
          </div>
          <div class="place">${icon('mapPin', 15)}<span>${profile.location}</span><i>·</i><time class="clock" data-clock>IST</time></div>
        </div>
      </div>
      <div class="hero-art enter" style="--order:2" id="art">
        <div class="halo"></div>
        <svg class="orbit-lines" viewBox="0 0 680 680" fill="none" aria-hidden="true">
          <circle class="track" cx="340" cy="340" r="296"/>
          <circle class="ticks" cx="340" cy="340" r="312" stroke-dasharray="1 9.21"/>
          <g class="orbit-path">
            <ellipse cx="340" cy="340" rx="333" ry="174" transform="rotate(-34 340 340)"/>
            <circle cx="616" cy="154" r="3.5"/><circle cx="65" cy="526" r="2.4"/>
          </g>
          <g class="crosses" stroke-linecap="round">
            <path d="M126 131h10m-5-5v10M543 550h10m-5-5v10M626 340h18M36 340h18M340 36v17M340 627v17"/>
          </g>
          <circle class="orbit-point" cx="517.6" cy="103.2" r="3"/>
        </svg>
        <div id="sculpture" role="img" aria-label="A folded knot of luminous blue glass">
          <picture>
            <source media="(max-width: 880px)" srcset="assets/images/loop-512.webp">
            <img class="poster" src="assets/images/loop.webp" alt="" width="1080" height="1080" fetchpriority="high">
          </picture>
          <canvas aria-hidden="true" width="1" height="1"></canvas>
        </div>
        <span class="drag-hint" hidden>${icon('rotate3d', 16)} <span>Drag to rotate</span></span>
      </div>
    </div>
    <a class="scroll-cue" href="#about">${icon('arrowDown', 18)} <span>Scroll to explore</span></a>
  </section>`;

export const assistantOrb = '<span class="assistant-orb" aria-hidden="true"><i></i></span>';
const dockSections = sections.filter(s => !['certifications', 'github'].includes(s.id));
const dockAction = (name, label, glyph) => `
  <button type="button" data-action="${name}" aria-label="${label}" data-tip="${label}" class="dock-item dock-${name}">
    <span>${icon(glyph, 22)}</span>
  </button>`;
export const navigation = `
  <nav id="dock" class="dock" aria-label="Portfolio dock">
    ${dockSections.map(s => `<a href="#${s.id}" class="dock-item dock-${s.id}" data-tip="${s.label}" aria-label="${s.label}" ${s.id === 'home' ? 'aria-current="location"' : ''}><span>${icon(s.icon, 22)}</span></a>`).join('')}
    <i class="dock-line"></i>
    ${dockAction('terminal','Terminal','squareTerminal')}
    ${dockAction('theme','Light theme','sun')}
    ${dockAction('menu','All sections and tools','ellipsis')}
  </nav>
  <button type="button" id="assistant-button" class="js-control" aria-label="Ask JARVIS" data-action="assistant" aria-haspopup="dialog">${assistantOrb}<span>Ask JARVIS</span></button>
  <dialog id="menu" aria-labelledby="menu-title" class="panel menu-panel">
    <div class="panel-header"><h2 id="menu-title">Navigate</h2><button data-action="close" class="icon-button" aria-label="Close menu">${icon('x')}</button></div>
    <div class="menu-items">
      ${sections.map(s=>`<a href="#${s.id}">${icon(s.icon,18)}${s.label}</a>`).join('')}
      <button data-action="terminal">${icon('squareTerminal',18)}Terminal</button>
      <button data-action="assistant">${icon('sparkles',18)}JARVIS</button>
      <button data-action="palette">${icon('search',18)}Search</button>
      <a href="?mode=recruiter">${icon('userRoundSearch',18)}Recruiter Mode</a>
      <button data-action="motion">${icon('activity',18)}<span>Reduce motion</span></button>
    </div>
  </dialog>`;

const building = projectById(profile.building);
export const about = `
  <section class="frame section" id="about" aria-label="About">
    ${heading('01', 'About', 'Behind the code')}
    <div class="bento" data-reveal>
      <article class="tile bio-tile">
        <div>
          <h3>Hi, I’m ${profile.first}.</h3>
          <p>${e(profile.bio)}</p>
          <details>
            <summary>My education ${icon('plus',16)}</summary>
            <p>${e(education[1].title)} at ${education[1].school}, ${education[1].date}. ${education[1].score}.<br>${e(education[0].title)}, ${education[0].school}, ${education[0].date}.</p>
          </details>
        </div>
        <img src="${profile.portrait}" alt="${profile.name}" loading="lazy" decoding="async" width="620" height="620">
      </article>
      <article class="tile location-tile" data-tilt>
        <div class="map" aria-hidden="true"><i></i></div>
        <div class="mini-label">${icon('mapPin',16)}Based in</div>
        <h3>${profile.location}</h3>
        <time data-clock="seconds" class="clock">IST</time>
      </article>
      <a class="tile building-tile" href="#project/${building.id}" data-tilt>
        <img src="${building.media[0].thumbnail || building.media[0].src}" alt="" width="1440" height="960" loading="lazy">
        <div class="mini-label"><i class="status-dot"></i>Currently building</div>
        <h3>${building.name} ${icon('arrowUpRight')}</h3>
      </a>
      <article class="tile focus-tile">
        <div class="mini-label">${icon('codeXml',16)}Technical focus</div>
        <h3>AI, web &amp; Android</h3>
        <div class="focus-icons">${['python','react','javascript','java','firebase'].map(id => {
          const skill = skills.find(s => s.id === id);
          return `<a href="#skills" data-skill-link="${id}" title="${skill.name}" aria-label="Explore ${skill.name}">${icon(skill.icon,23)}</a>`;
        }).join('')}</div>
        <details><summary>What I’m exploring ${icon('plus',16)}</summary><p>${e(profile.interests)}</p></details>
      </article>
      <article class="tile creative-tile">
        <div class="mini-label">${icon('clapperboard',16)}Beyond code</div>
        <h3>${experience[1].title}</h3><p>${experience[1].org}</p>
        <details>
          <summary>My creative work ${icon('plus',16)}</summary>
          <p>${e(profile.creative)}</p>
          <a class="text-link" href="${profile.creativeUrl}" ${external}>Editing portfolio ${icon('arrowUpRight',16)}</a>
        </details>
      </article>
    </div>
  </section>`;

function timeline(id, number, label, title, entries) {
  const years = [...new Set(entries.map(x => x.year === null ? null : x.year || x.date.slice(0,4)).filter(Boolean))];
  return `<section class="frame section timeline-section" id="${id}" aria-label="${label}">
    <div class="timeline-intro">
      ${heading(number, label, title)}
      <nav class="year-jump" aria-label="${label} by year">${years.map(year => {
        const entry = entries.findIndex(x => (x.year || x.date.slice(0,4)) === year);
        return `<a href="#${id}-${entry}" data-year="${year}">${year}</a>`;
      }).join('')}</nav>
    </div>
    <div class="timeline" data-reveal>
      ${entries.map((item, i) => `<details id="${id}-${i}" class="milestone" ${i === 0 ? 'open' : ''}>
        <summary>
          <span class="timeline-dot"></span>
          <span class="milestone-head">
            <span class="when">${item.project ? 'Project · ' : ''}${e(item.date)}${item.score ? `<b>${item.score}</b>` : ''}</span>
            <strong>${e(item.title)}</strong>
            <span>${e(item.org || item.school)}</span>
          </span>
          ${icon('plus',20)}
        </summary>
        <div class="milestone-body">
          <p>${e(item.description)}</p>
          ${item.tags ? tags(item.tags) : ''}
          ${item.project ? projectLink(item.project,'View case study') : ''}
        </div>
      </details>`).join('')}
    </div>
  </section>`;
}
const milestone = (id, date) => {
  const item = projectById(id);
  return { project: item, title: item.name, org: item.title, date, year: date.slice(-4), description: item.contribution };
};
export const history = timeline('experience','02','Experience','Work &amp; milestones',[
  milestone('assessflow','Dec 2026'), ...experience.slice(0,1), ...experience.slice(1,2), milestone('apksecure','Oct 2025'), ...experience.slice(2),
]);
export const studies = timeline('education','05','Education','Academic journey',education);

export const certifications = `
  <section id="certifications" class="frame section" aria-label="Certifications">
    ${heading('06','Certifications & events','Credentials')}
    <div class="credential-list" data-reveal>${credentials.map((item,i)=>`
      <button class="credential" data-credential="${i}" aria-haspopup="dialog">
        <span class="credential-mark">${icon(item.icon,25)}</span>
        <span><strong>${e(item.title)}</strong><small>${item.issuer} · ${item.kind}</small></span>
        ${icon('arrowUpRight',18)}
      </button>`).join('')}
    </div>
  </section>`;
const filterBar = (items, name) => `<div class="filters" role="group" aria-label="Filter ${name}">${items.map((t,i) =>
  `<button aria-pressed="${!i}" data-filter="${e(t)}">${e(t)}</button>`).join('')}</div>`;
export const showcase = `
  <section id="projects" class="frame section" aria-label="Projects">
    ${heading('03','Projects','Selected work')}
    <div class="toolbar js-control">
      ${filterBar(filters,'projects')}
      <div class="prev-next">
        <button class="icon-button" data-step="-1" aria-label="Previous featured project">${icon('arrowLeft')}</button>
        <button class="icon-button" data-step="1" aria-label="Next featured project">${icon('arrowRight')}</button>
      </div>
    </div>
    <div class="showcase js-control" data-reveal>
      <div class="project-index">
        <p class="mini-label">Project index <span id="project-count">${projects.length}</span></p>
        <div role="group" aria-label="Select a featured project" class="project-picker">
          ${projects.map((p, i) => `<button data-pick="${p.id}" aria-pressed="${i === 0}"><small>${p.number}</small> ${p.name} ${icon('arrowRight',17)}</button>`).join('')}
        </div>
      </div>
      <div id="feature"></div>
    </div>
    <span class="sr-only" role="status" id="project-status"></span>
    <noscript>${projects.map(p=>`<article id="project/${p.id}"><h3>${p.name}</h3><p>${e(p.summary)}</p><p>${e(p.contribution)}</p>${tags(p.stack)}${p.repo?`<a href="${p.repo}">View repository</a>`:''}</article>`).join('')}</noscript>
  </section>`;

export const ecosystem = `
  <section id="skills" class="frame section" aria-label="Skills">
    ${heading('04','Skills','Technology stack')}
    <div class="toolbar js-control">
      ${filterBar(skillGroups, 'technologies')}
      <div class="view-toggle" role="group" aria-label="Technology view">
        <button data-view="grid" aria-label="Grid view" title="Grid view" aria-pressed="true">${icon('layoutGrid',18)}</button>
        <button data-view="orbit" aria-label="Constellation view" title="Constellation view" aria-pressed="false">${icon('orbit',20)}</button>
      </div>
    </div>
    <div class="tech-layout" data-reveal>
      <div class="tech-space" role="group" aria-label="Technologies">
        <svg class="connections" aria-hidden="true"></svg>
        ${skills.map((s,i)=>`<button data-tech="${s.id}" aria-controls="tech-details" title="${s.name}" aria-label="${s.name}" aria-pressed="${!i}">${icon(s.icon,25)}<span>${s.name}</span></button>`).join('')}
      </div>
      <aside class="tech-details js-control" aria-label="Technology details" aria-live="polite" aria-atomic="true" id="tech-details"></aside>
    </div>
  </section>`;

export const github = `
  <section id="github" class="frame section" aria-label="GitHub activity">
    <div class="github-heading">
      ${heading('07','GitHub','Public activity')}
      <a class="text-link" href="${links.github}" ${external}>${icon('github')} @${profile.github} ${icon('arrowUpRight',16)}</a>
    </div>
    <div id="github-data" aria-live="polite"></div>
  </section>`;
export const contact = `
  <section id="contact" class="section" aria-label="Contact">
    <div class="frame closing" data-reveal>
      ${heading('08','Contact',"Let's build something<br>meaningful")}
      <div class="email-row">
        <a href="${links.email}">${profile.email}</a>
        <button class="icon-button js-control" data-action="email" title="Copy email address" aria-label="Copy email address">${icon('copy',19)}</button>
      </div>
      <div class="contact-actions">
        <a href="${links.linkedin}" ${external}>${icon('linkedin',18)}LinkedIn ${icon('arrowUpRight',15)}</a>
        <a href="${links.github}" ${external}>${icon('github',18)}GitHub ${icon('arrowUpRight',15)}</a>
        ${resumeLink('resume-text')}
        <button data-action="terminal" class="js-control">${icon('terminal',18)}Open Terminal</button>
      </div>
    </div>
  </section>`;
export const footer = `
  <footer class="frame"><span>© 2026 ${profile.name}</span>
    <button class="js-control" data-action="motion">${icon('activity',16)}<span>Reduce motion</span></button>
    <a href="#home">Back to top ${icon('arrowUp',15)}</a>
  </footer>`;
