import { experience, education, credentials } from '../data/experience.js';
import { skills, skillGroups } from '../data/skills.js';
import { projects } from '../data/projects.js';
import { links, profile } from '../data/profile.js';
import { $, icon, escape as e, external, projectLink, resumeLink } from './shared.js';
import { openPanel, copy, animate, action } from './ui.js';

const dialog = $('#terminal');
const suggestions = ['help', 'whoami', 'skills', 'projects', 'contact', 'resume', 'jarvis'];
const commands = ['help','whoami','about','skills','projects','experience','education','certifications',
  'contact','email','github','linkedin','resume','hire','theme dark','theme light','clear','date','jarvis','matrix','exit'];
const email = `<a href="${links.email}">${profile.email}</a>`;
const output = new Map([
  ['whoami', () => `${profile.name} · ${profile.roles[0]}\n${profile.location}`],
  ['about', () => `${profile.name} · ${e(profile.roles.join(' / '))}\n${e(profile.bio)}\n<a href="#about">View profile →</a>`],
  ['skills', () => skillGroups.slice(1).map(g=>`<b>${g}</b>  ${skills.filter(s=>s.group===g).map(s=>e(s.name)).join(', ')}`).join('\n')],
  ['projects', () => projects.map(p=>`${p.number}  ${projectLink(p,p.name,'term-project')} — ${e(p.title)}`).join('\n')],
  ['experience', () => experience.map(x=>`<b>${x.date}</b>  ${x.title} · ${e(x.org)}`).join('\n')],
  ['education', () => education.map(x=>`<b>${x.date}</b>  ${e(x.title)} · ${x.school} · ${x.score}`).join('\n')],
  ['certifications', () => credentials.map(c=>`${e(c.title)} · ${c.issuer}`).join('\n')],
  ['contact', () => `${email} · <a href="${links.linkedin}" ${external}>LinkedIn</a>\n<a href="#contact">Contact options →</a>`],
  ['email', () => email],
  ['github', () => `<a href="${links.github}" ${external}>${links.github} ↗</a>`],
  ['linkedin', () => `<a href="${links.linkedin}" ${external}>${links.linkedin} ↗</a>`],
  ['resume', () => `${profile.resume ? '' : 'Available by email. '}${resumeLink('term-project')}`],
  ['hire', () => `Let’s talk. Email ${email} or <a href="?mode=recruiter">open Recruiter Mode</a>.`],
  ['date', () => new Intl.DateTimeFormat('en-IN',{dateStyle:'full',timeStyle:'long',timeZone:profile.timeZone}).format(new Date())],
]);

function init() {
  dialog.innerHTML = `<header class="term-bar">
    <div class="traffic">
      <button aria-label="Close terminal" title="Close" data-window="close">${icon('x',11)}</button>
      <button aria-label="Minimize terminal" title="Minimize" data-window="minimize">${icon('minus',11)}</button>
      <button aria-label="Maximize terminal" title="Maximize" data-window="maximize">${icon('maximize2',9)}</button>
    </div>
    <span>${icon('squareTerminal',16)}saisradha@portfolio</span>
    <button class="icon-button" data-copy-output aria-label="Copy terminal output" title="Copy output">${icon('copy',16)}</button>
  </header>
  <div class="term-log" role="log" tabindex="0" aria-label="Terminal output" aria-live="polite"></div>
  <div class="command-chips">${suggestions.map(s=>`<button data-cmd="${s}">${s}</button>`).join('')}</div>
  <form class="term-entry">
    <label for="term-input">❯</label>
    <div class="term-field">
      <input id="term-input" aria-label="Portfolio command" type="text" maxlength="200" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="send">
      <span class="term-caret" aria-hidden="true"></span>
    </div>
    <button aria-label="Run command" title="Run command">${icon('cornerDownLeft',17)}</button>
  </form>`;
  const input = $('#term-input'), log = $('.term-log',dialog), copyBtn = $('[data-copy-output]',dialog);
  const history = [];
  let index = 0, saved = '', matches = [], mode = -1;
  function line(markup) {
    const row = document.createElement('div');
    row.className = 'term-row';
    row.innerHTML = markup;
    log.append(row);
    if (log.childElementCount > 180) log.firstElementChild.remove();
    copyBtn.disabled = false;
    log.scrollTop = log.scrollHeight;
    animate(row,[{ opacity: .2, transform:'translateY(3px)' },{ opacity:1, transform:'none' }],160);
  }
  function fill(text = '') {
    input.value = text;
    input.setSelectionRange(text.length,text.length);
    input.dispatchEvent(new Event('input'));
  }
  function run(raw) {
    const cmd = raw.trim().toLowerCase().replace(/\s+/g,' ');
    fill();
    input.focus({ preventScroll:true });
    if (!cmd) return;
    if (history.at(-1) !== raw) history.push(raw);
    if (history.length > 100) history.shift();
    index = history.length;
    saved = '';
    if (cmd === 'clear') {
      log.replaceChildren();
      copyBtn.disabled = true;
      return;
    }
    // Only the escaped echo can contain user input. Actions are a closed set.
    line(`<span class="prompt">❯</span> <span class="${commands.includes(cmd)?'syntax':'unknown'}">${e(raw)}</span>`);
    if (!commands.includes(cmd)) return line('Unknown command. Type <b>help</b> for the command list.');
    if (output.has(cmd)) return line(output.get(cmd)());
    switch (cmd) {
      case 'help': {
        const buttons = commands.filter(c=>c !== 'matrix').map(c=>`<button data-cmd="${c}">${c}</button>`);
        line(`<b>Portfolio commands</b><div class="term-help">${buttons.join('')}</div>↑ ↓ history · Tab complete · Esc close`);
        break;
      }
      case 'theme dark': case 'theme light':
        action('theme',cmd.split(' ')[1]);
        line('Theme set to ' + cmd.split(' ')[1] + '.');
        break;
      case 'jarvis': case 'matrix': dialog.close(); action(cmd === 'jarvis' ? 'assistant':'matrix'); break;
      case 'exit': dialog.close(); break;
    }
  }
  const caret = () => {
    const cursor = $('.term-caret',dialog);
    const atEnd = input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
    cursor.hidden = !atEnd || input.scrollWidth > input.clientWidth;
    input.classList.toggle('block-cursor',!cursor.hidden);
    cursor.style.left = `${input.value.length}ch`;
  };
  input.addEventListener('input', () => { matches = []; mode = -1; caret(); });
  input.addEventListener('keyup',caret);
  input.addEventListener('click',caret);
  input.addEventListener('focus',caret);
  input.addEventListener('keydown',ev => {
    if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
      ev.preventDefault();
      if (index === history.length) saved = input.value;
      index = Math.min(history.length,Math.max(0,index + (ev.key === 'ArrowUp' ? -1 : 1)));
      fill(history[index] ?? saved);
    } else if (ev.key === 'Tab' && !ev.shiftKey && input.value.trim()) {
      const prefix = input.value.trimStart().toLowerCase();
      if (!matches.length) matches = commands.filter(cmd=>cmd.startsWith(prefix));
      if (!matches.length || matches.length === 1 && matches[0] === prefix) return;
      ev.preventDefault();
      mode = (mode + 1) % matches.length;
      input.value = matches[mode];
      caret();
    }
  });
  $('.term-entry',dialog).addEventListener('submit',event=>{ event.preventDefault(); run(input.value); });
  dialog.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.dataset.cmd) return run(btn.dataset.cmd);
    if (btn === copyBtn) return copy(log.innerText,'Terminal output copied');
    switch (btn.dataset.window) {
      case 'close': dialog.close(); break;
      case 'minimize':
        dialog.close();
        $('.dock-terminal').classList.add('minimized');
        $('#dock').classList.remove('away');
        break;
      case 'maximize': {
        const large = dialog.classList.toggle('maximized');
        btn.title = large ? 'Restore' : 'Maximize';
        btn.setAttribute('aria-label',btn.title + ' terminal');
        btn.innerHTML = icon(large?'minimize2':'maximize2',9);
        input.focus({ preventScroll:true });
        break;
      }
    }
  });
  line('<b>SaiSradha OS 2.0</b>  /  Local console');
  line('Type <b>help</b> or choose a command. Only portfolio commands are available.');
}

export function openTerminal() {
  if (!$('#term-input')) init();
  $('.dock-terminal').classList.remove('minimized');
  openPanel(dialog,'#term-input');
  const log = $('.term-log',dialog);
  log.scrollTop = log.scrollHeight;
}
