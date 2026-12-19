import { $, $$, icon, escape as e } from './shared.js';
import { suggestions, localAnswer } from './knowledge.js';
import { animate, openPanel } from './ui.js';

const dialog = $('#assistant');
let provider = localAnswer;
let generation = 0;
const ready = () => dialog.childElementCount && $('form',dialog);

function init() {
  dialog.innerHTML = `<header class="panel-header">
    <span class="assistant-orb" aria-hidden="true"><i></i></span>
    <div><h2 id="assistant-title">JARVIS</h2><p>Local portfolio guide</p></div>
    <button class="icon-button clear-chat" title="Clear chat" aria-label="Clear chat">${icon('trash2',17)}</button>
    <button class="icon-button" data-action="close" aria-label="Close JARVIS">${icon('x')}</button>
  </header>
  <div class="conversation">
    <div class="greeting"><h3>What would you like to know?</h3>
      <p>I match keywords to SaiSradha’s portfolio. I work locally, without a language model.</p></div>
    <div role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions" class="messages"></div>
    <div class="prompts">${suggestions.map(q=>`<button type="button">${e(q)}</button>`).join('')}</div>
  </div>
  <form><input maxlength="400" aria-label="Ask JARVIS" placeholder="Ask about a project or skill…" autocomplete="off" type="text">
    <button type="submit" aria-label="Send question" disabled>${icon('arrowUp',20)}</button>
  </form>`;
  const input = $('input',dialog), form = $('form',dialog), send = $('button',form);
  const messages = $('.messages',dialog), log = $('.conversation',dialog);
  const clear = $('.clear-chat',dialog);
  let busy = false;
  clear.disabled = true;
  function append(text, user = false, cards = []) {
    const message = document.createElement('div');
    message.className = user ? 'message question' : 'message reply';
    const body = document.createElement('p');
    body.textContent = text;
    message.append(body);
    for (const card of cards) {
      const link = document.createElement('a');
      if (!/^(#|mailto:|https:\/\/|assets\/)/.test(card.href)) continue;
      link.href = card.href;
      if (!card.href.startsWith('#') && !card.href.startsWith('mailto:')) {
        link.target='_blank'; link.rel='noopener noreferrer';
      }
      link.innerHTML = `${icon(card.glyph || 'arrowRight',17)}<span>${e(card.title)}${card.note ? `<small>${e(card.note)}</small>` : ''}</span>${icon('arrowUpRight',15)}`;
      message.append(link);
    }
    messages.append(message);
    animate(message,[{ opacity: .2, transform:'translateY(9px)' },{ opacity:1, transform:'none' }]);
  }
  const sync = () => send.disabled = busy || !input.value.trim();
  async function ask(value) {
    const question = value.trim().slice(0,400);
    if (!question || busy) return;
    const turn = ++generation;
    busy = true;
    clear.disabled = false;
    dialog.classList.add('has-history');
    append(question,true);
    const request = messages.lastElementChild;
    input.value = '';
    sync();
    try {
      const { text, cards } = await provider(question);
      if (turn === generation) append(text,false,cards);
    } catch {
      if (turn === generation) append('I couldn’t answer this time. You can still use the portfolio sections.');
    } finally {
      if (turn === generation) {
        busy = false;
        sync();
        log.scrollTop = Math.max(0, log.scrollTop + request.getBoundingClientRect().top - log.getBoundingClientRect().top - 15);
        input.focus({ preventScroll:true });
      }
    }
  }
  form.addEventListener('submit', e=>{ e.preventDefault(); ask(input.value); });
  input.addEventListener('input',sync);
  $$('.prompts button',dialog).forEach(b=>b.addEventListener('click',()=>ask(b.textContent)));
  clear.addEventListener('click',()=>{
    generation++;
    busy = false;
    messages.replaceChildren();
    dialog.classList.remove('has-history');
    clear.disabled = true;
    input.value='';
    sync();
    log.scrollTop = 0;
    input.focus({preventScroll:true});
  });
}

export function openAssistant() {
  if (!ready()) init();
  openPanel(dialog, 'input');
}
