import { profile, links } from '../data/profile.js';
import { mark } from '../data/brand.js';
import { credentials, education, experience } from '../data/experience.js';
import { projects } from '../data/projects.js';
import { skillGroups, skills } from '../data/skills.js';
import { escape as e, icon, external, resumeLink } from '../scripts/shared.js';

export const recruiter = `
  <div id="recruiter">
    <nav aria-label="Recruiter actions" class="recruiter-nav">
      <a href="#home" data-exit class="text-link">${icon('arrowLeft',17)}Portfolio</a>
      <span>Recruiter Mode</span>
      <button data-action="share" class="button outline">${icon('link',16)}Copy link</button>
      <button data-action="print" class="button outline">${icon('printer',16)}Print</button>
    </nav>
    <main class="sheet" id="overview" tabindex="-1">
      <div class="sheet-intro">
        <div class="sheet-title"><div class="sheet-brand">${mark}</div>
          <div><h1>${profile.name}</h1><p>${profile.roles[0]} · AI &amp; ML, full-stack and Android</p></div>
        </div>
        ${resumeLink('button primary')}
      </div>
      <div class="sheet-links">
        <span>${icon('mapPin',15)}${profile.location}</span>
        <a href="${links.email}">${icon('mail',15)}${profile.email}</a>
        <a href="${links.phone}">${icon('phone',15)}${profile.phone}</a>
        <a href="${links.github}" ${external}>${icon('github',15)}GitHub<span class="print-only"> /${profile.github}</span></a>
        <a href="${links.linkedin}" ${external}>${icon('linkedin',15)}LinkedIn<span class="print-only"> /in/${profile.linkedin.split('/').at(-1)}</span></a>
        <button data-action="email" class="text-link">Copy email</button>
      </div>
      <div class="sheet-columns">
        <div>
          <section><h2>Featured projects</h2>
            ${projects.map(p=>`<article class="sheet-project">
              <h3><a href="#project/${p.id}">${e(p.name)} ${icon('arrowUpRight',14)}</a>
                ${p.repo ? `<a class="quiet" href="${p.repo}" ${external} aria-label="GitHub repository for ${p.name}">GitHub</a>`:''}</h3>
              <p>${e(p.summary)}</p><small>${e(p.stack.slice(0,4).join(' · '))}</small>
            </article>`).join('')}
          </section>
        </div>
        <div>
          <section><h2>Experience &amp; leadership</h2>
            ${experience.map(x=>`<article><h3>${x.title}</h3><p>${e(x.org)} · ${x.date}</p></article>`).join('')}
          </section>
          <section><h2>Education</h2>
            ${education.slice(0,2).reverse().map(x=>`<article><h3>${e(x.title)}</h3><p>${x.school}</p><small>${x.date} · ${x.score}</small></article>`).join('')}
          </section>
          <section><h2>Technical skills</h2>
            ${skillGroups.slice(1).map(group => `<p class="sheet-skills"><b>${group}</b> ${e(skills.filter(s=>s.group===group).map(s=>s.name).join(', '))}</p>`).join('')}
          </section>
          <section><h2>Certifications &amp; events</h2>
            ${credentials.map(c=>`<p>${e(c.title)} · ${c.issuer}</p>`).join('')}
          </section>
        </div>
      </div>
      <p class="print-only">${profile.origin} · ${profile.resume ? 'Resume available online' : 'Resume available by email'}</p>
    </main>
  </div>`;
