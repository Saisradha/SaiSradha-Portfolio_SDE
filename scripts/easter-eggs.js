import { $, icon } from './shared.js';
import { toast, openPanel, reduced } from './ui.js';

const sequence = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
export function matrix() {
  const dialog = $('#matrix');
  if (dialog.open) return dialog.close();
  dialog.innerHTML = `<canvas aria-hidden="true"></canvas><button class="button outline" data-action="close" aria-label="Exit Matrix">${icon('x',16)} Exit Matrix <span>· M / Esc</span></button>`;
  openPanel(dialog,'button');
  const canvas = $('canvas',dialog);
  const ctx = canvas.getContext('2d');
  if (!ctx) { dialog.close(); return toast('Canvas is unavailable in this browser.'); }
  const chars = 'アカサタナハマヤラワ0123456789ABCDEF';
  let drops, timer;
  function draw() {
    ctx.fillStyle = 'rgb(0 0 0 / 9%)';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#63ebbf';
    ctx.font = '14px monospace';
    drops.forEach((y,i) => {
      ctx.fillText(chars[Math.floor(Math.random()*chars.length)], i*17,y*17);
      drops[i] = y*17 > canvas.height && Math.random()>.97 ? 0 : y+1;
    });
  }
  function start() {
    clearInterval(timer);
    if (document.hidden || !dialog.open) return;
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    drops = Array.from({length:Math.ceil(innerWidth/17)},()=>Math.floor(Math.random()*innerHeight/17)-9);
    if (reduced()) for (let i=0;i<20;i++) draw();
    else timer = setInterval(draw,57);
  }
  const life = new AbortController();
  dialog.addEventListener('close',()=>{clearInterval(timer);life.abort();dialog.replaceChildren();},{once:true});
  window.addEventListener('resize',start,{signal:life.signal});
  document.addEventListener('visibilitychange',start,{signal:life.signal});
  document.addEventListener('sc:motion',start,{signal:life.signal});
  start();
}
export function easterEggs() {
  let index = 0;
  window.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing || e.target.closest('input,textarea,select,[contenteditable]')) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === 'm' && (!$('dialog[open]') || $('#matrix').open)) return matrix();
    if ($('dialog[open]')) return;
    if (key === sequence[index]) index++;
    else index = key === sequence[0] ? 1 : 0;
    if (index === sequence.length) { toast('Konami code accepted. Try M for Matrix.'); index = 0; }
  });
  console.info('SaiSradha OS 2.0 · Looking under the hood? Press Ctrl/Cmd + K and search for Terminal.');
}
