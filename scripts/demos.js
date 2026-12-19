import { $, $$, icon, escape as e } from './shared.js';
import { animate, reduced } from './ui.js';
import { irrigation, splitExpense, questions, workflow } from './demo-logic.js';

const heading = (title, status) => `<div class="demo-heading">
  <span class="mini-label">${icon('flaskConical',16)} Interactive demo</span>
  <h3>${title}</h3><p>${status}</p>
</div>`;
const replay = (label='Reset') => `<button type="button" class="text-link" data-reset>${icon('rotateCcw',15)}${label}</button>`;

function agents(root, signal) {
  root.innerHTML = heading('From a prompt to a release', 'Illustrative workflow. Select a stage to explore its role. No agents run here.') + `
    <div class="workflow" role="group" aria-label="Workflow stages">${workflow.map(([name, glyph], i) =>
      `<button data-agent="${i}"><span>${icon(glyph,23)}</span><strong>${name}</strong></button>`).join('')}</div>
    <div class="workflow-card" aria-live="polite"></div>
    <div class="demo-bar"><button type="button" data-run class="button primary"></button>${replay()}</div>`;
  const buttons = $$('[data-agent]',root), card = $('.workflow-card',root), run = $('[data-run]',root);
  let index = 0, timer, playing = false;
  function show(next) {
    index = next;
    buttons.forEach((b,i) => {
      b.classList.toggle('done', i < index);
      b.setAttribute('aria-pressed', i === index);
    });
    const [title,,description] = workflow[index];
    card.innerHTML = `<strong>0${index+1} &nbsp; ${title}</strong><p>${description}</p>`;
    animate(card,[{ opacity: .4, transform: 'translateY(5px)' },{ opacity: 1, transform: 'none' }]);
    if (index === workflow.length - 1) playing = false;
    clearTimeout(timer);
    if (playing) timer = setTimeout(() => show(index + 1), 3100);
    run.innerHTML = playing ? icon('pause',16) + 'Pause' : icon('play',16) + (index === workflow.length-1 ? 'Replay workflow' :
      reduced() ? 'Next stage' : index === 0 ? 'Play workflow' : 'Continue');
  }
  function stop(next = index) { playing = false; show(next); }
  run.addEventListener('click', () => {
    if (reduced()) return stop((index + 1) % workflow.length);
    playing = !playing;
    show(index === workflow.length - 1 ? 0 : index);
  });
  buttons.forEach((button,i)=>button.addEventListener('click',()=>stop(i)));
  $('[data-reset]',root).addEventListener('click',()=>stop(0));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }, { signal });
  document.addEventListener('sc:motion', () => stop(), {signal});
  signal.addEventListener('abort', () => clearTimeout(timer), {once: true});
  show(0);
}

function farm(root) {
  const ranges = [
    ['moisture','Soil moisture','droplets',0,100,29,'%'],
    ['temperature','Temperature','thermometer',5,50,32,'°C'],
    ['humidity','Humidity','cloudSun',0,100,46,'%'],
  ];
  root.innerHTML = heading('Should the pump run?', 'Local simulation with sample readings and a simple threshold rule. No trained model or pump is connected.') + `
    <div class="farm">
      <div class="readings">${ranges.map(([id,label,glyph,min,max,value])=>`
        <label for="sim-${id}">${icon(glyph,18)}${label} <output for="sim-${id}"></output></label>
        <input id="sim-${id}" type="range" min="${min}" max="${max}" value="${value}">`).join('')}
        ${replay('Reset readings')}
      </div>
      <div class="pump">
        <div class="pipe" aria-hidden="true"><span>${icon('aperture',31)}</span><i></i><b></b>${icon('sprout',36)}</div>
        <div role="status"><strong></strong><p></p></div>
      </div>
    </div>`;
  const sliders = $$('input',root), outputs = $$('output',root), pump = $('.pump',root);
  function update() {
    const values = sliders.map((slider,i) => {
      const value = Number(slider.value);
      outputs[i].value = value + ranges[i].at(-1);
      slider.setAttribute('aria-valuetext', outputs[i].value);
      return value;
    });
    const { on, threshold } = irrigation(...values);
    pump.classList.toggle('on',on);
    $('strong',pump).textContent = on ? 'Water now · Pump on' : 'Hold water · Pump off';
    $('p',pump).textContent = `Soil moisture is ${on ? 'below' : 'at or above'} the simulated ${threshold}% threshold for these conditions.`;
  }
  root.addEventListener('input', update);
  $('[data-reset]',root).addEventListener('click', () => {
    sliders.forEach((s,i)=>s.value = ranges[i][5]);
    update();
  });
  update();
}

function ledger(root) {
  const members = ['Rahul','Priya','Arjun','Sneha'];
  const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 });
  root.innerHTML = heading('Split a trip expense', 'Sample group. This calculator runs on your device and records no payments.') + `
    <div class="ledger">
      <form novalidate>
        <label>Expense in ₹<input name="amount" inputmode="decimal" type="text" value="1200" maxlength="11" required></label>
        <label>Paid by<select name="payer">${members.map(name=>`<option>${name}</option>`).join('')}</select></label>
        <fieldset><legend>Split equally between</legend>
          ${members.map(m=>`<label><input name="members" type="checkbox" value="${m}" checked>${m}</label>`).join('')}
        </fieldset>
        <span role="alert" class="demo-error"></span>
        <div class="demo-bar"><button type="submit" class="button primary">Calculate split ${icon('arrowRight',16)}</button>${replay()}</div>
      </form>
      <div class="balances" role="status" aria-live="polite"></div>
    </div>`;
  const form = $('form',root), box = $('.balances',root), errors = $('.demo-error',root);
  function calculate(event) {
    event?.preventDefault();
    const data = new FormData(form);
    errors.textContent = '';
    try {
      const rows = splitExpense(data.get('amount').trim(), data.get('payer'), members, data.getAll('members'));
      box.innerHTML = `<div class="mini-label">Balances</div>${rows.map(r=>`<div><b>${r.name}</b>
        <span class="${r.balance>0?'receives':''}">${!r.balance?'Even': (r.balance>0?'Gets ':'Owes ') + money.format(Math.abs(r.balance)/100)}</span></div>`).join('')}
        <p>${rows.some(r=>r.balance) ? 'Includes each person’s share, rounded to the nearest paisa.' : 'No transfers needed.'}</p>`;
      animate(box, [{ opacity: .4 },{ opacity: 1 }]);
    } catch (err) {
      errors.textContent = err.message;
      box.textContent = 'Adjust the expense to calculate balances.';
      if(event) (data.getAll('members').length ? form.elements.amount : $('input[type=checkbox]', form)).focus({preventScroll:true});
    }
  }
  form.addEventListener('input', () => {
    errors.textContent = '';
    box.textContent = 'Calculate the split to update balances.';
  });
  form.addEventListener('submit', calculate);
  $('[data-reset]',form).addEventListener('click',()=>{ form.reset(); calculate(); });
  calculate();
}

function assessment(root) {
  const answers = [];
  root.innerHTML = heading('Take a mini assessment', 'Three sample questions. Your results stay in this preview and are cleared when you leave.') + '<div class="quiz"></div>';
  const panel = $('.quiz',root);
  function show() {
    const index = answers.length;
    const q = questions[index];
    if (!q) return results();
    panel.innerHTML = `<div class="mini-label">${q.area} · ${index+1} / ${questions.length}</div>
      <form><fieldset><legend tabindex="-1">${e(q.prompt)}</legend>
        ${q.options.map((opt,i)=>`<label><input type="radio" name="answer" value="${i}" required><span>${e(opt)}</span></label>`).join('')}
      </fieldset>
      <div class="demo-bar"><button type="submit" class="button primary">${index === questions.length-1?'See results':'Next question'} ${icon('arrowRight',16)}</button>
        ${index ? replay('Start over'):''}</div></form>`;
    if (index) $('legend',panel).focus({ preventScroll: true });
    $('form',panel).addEventListener('submit',event=>{
      event.preventDefault();
      answers.push(Number(new FormData(event.target).get('answer')));
      show();
    });
  }
  function results() {
    const total = questions.filter((q,i) => q.correct === answers[i]).length;
    panel.innerHTML = `<div class="score" role="status" tabindex="-1">
      <div class="score-ring" style="--score:${total/questions.length*100}%"><strong>${total}/${questions.length}</strong></div>
      <div><h4>Sample results</h4><p>${total} correct · ${questions.length - total} incorrect</p></div>
    </div>
    <p>Select a topic to review your answer.</p>
    ${questions.map((q,i) => `<details>
      <summary>${q.area} <span>${answers[i]===q.correct?'Correct':'Incorrect'} ${icon('chevronDown',16)}</span></summary>
      <p>${e(q.prompt)}</p><p>Your answer · ${e(q.options[answers[i]])}</p><p><strong>${e(q.options[q.correct])}</strong> — ${e(q.reason)}</p>
    </details>`).join('')}${replay('Try again')}`;
    $('.score',panel).focus({ preventScroll: true });
  }
  panel.addEventListener('click', event => {
    if (event.target.closest('[data-reset]')) { answers.length = 0; show(); $('legend',panel).focus({preventScroll:true}); }
  });
  show();
}

export function mountDemo(root, kind, signal) {
  ({ workflow: agents, irrigation: farm, split: ledger, assessment })[kind](root,signal);
}
