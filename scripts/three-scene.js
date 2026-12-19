import { $, clamp } from './shared.js';
import { reduced, recruiterMode } from './ui.js';

// Keep shader compilation off the main thread where the browser supports it.
// A separate surface leaves the original canvas available if WebGL is only
// supported on the main thread. Coalesce moves while a frame is in progress.
function startWorker(canvas, compact, ready, present, fallback) {
  if (!canvas.transferControlToOffscreen || !window.Worker) return false;
  const output = canvas.cloneNode(false);
  let worker, shown = false, busy = false, pending = null;
  function send(pose) {
    if (busy) { pending = pose; return; }
    busy = true;
    worker.postMessage({ pose, size: canvas.width });
  }
  function stop() {
    if (!worker) return;
    worker.terminate();
    worker = null;
    if (shown) output.replaceWith(canvas);
    fallback();
  }
  try {
    const surface = output.transferControlToOffscreen();
    worker = new Worker(new URL('./sculpture-worker.js', import.meta.url), { type: 'module' });
    worker.onerror = event => { event.preventDefault(); stop(); };
    worker.onmessage = ({ data }) => {
      if (!worker) return;
      if (data === 'lost') return stop();
      if (data === 'ready') return ready(send);
      busy = false;
      if (!shown) {
        shown = true;
        canvas.replaceWith(output);
        present();
      }
      if (pending) { send(pending); pending = null; }
    };
    worker.postMessage({ surface, compact }, [surface]);
    return true;
  } catch {
    worker?.terminate();
    return false;
  }
}

// A pre-rendered still is always present. Phones request WebGL only on interaction.
export function scene() {
  const host = $('#sculpture'), poster = $('.poster', host), hint = $('.drag-hint');
  const canvas = $('canvas', host);
  const compact = matchMedia('(max-width: 740px), (pointer: coarse)');
  const origin = { x: -.29, y: -.19, z: .235 };
  const pointer = { x: 0, y: 0 };
  let draw, loading, unavailable = false, visible = false, dragging = null, didMove = false;
  let yaw = 0, pitch = 0, viewX = origin.x, viewY = origin.y;
  let frame = 0, last = 0, elapsed = 0, interaction = 0;
  const light = () => document.documentElement.dataset.theme === 'light';
  const stopped = () => !visible || document.hidden || recruiterMode() || !!$('dialog[open]');
  const idle = () => !compact.matches && !reduced() && !navigator.connection?.saveData;

  function setPoster() {
    const base = 'assets/images/loop' + (light() ? '-light' : '');
    if (poster.getAttribute('src') === base + '.webp') return;
    $('picture source', host).srcset = base + '-512.webp';
    poster.src = base + '.webp';
  }
  function size() {
    const limit = compact.matches ? 530 : 960;
    const pixels = Math.min(limit, Math.ceil(host.clientWidth * Math.min(devicePixelRatio + .18,1.65)));
    if (pixels > 0 && pixels !== canvas.width) canvas.width = canvas.height = pixels;
  }
  function stop() {
    cancelAnimationFrame(frame);
    last = frame = 0;
  }
  function update(now) {
    frame = 0;
    if (!draw || stopped()) return stop();
    const interactive = dragging || now < interaction;
    const autonomous = idle();
    const dt = last ? now - last : 50;
    if (dt < (interactive ? 15 : 40) && !reduced()) {
      frame = requestAnimationFrame(update);
      return;
    }
    last = now;
    if (autonomous && !dragging) elapsed += Math.min(dt, 80) / 1000;
    const scroll = autonomous ? clamp(scrollY / innerHeight, 0, 1) : 0;
    const x = origin.x + pitch + (autonomous ? .12 * Math.sin(elapsed * .19) + pointer.y * .095 : 0);
    const y = origin.y + yaw + (autonomous ? .15 * Math.sin(elapsed * .24) + pointer.x * .135 + scroll * .68 : 0);
    const ease = reduced() ? 1 : 1 - Math.pow(.86, dt / 16);
    viewX += (x - viewX) * ease;
    viewY += (y - viewY) * ease;
    draw({ x: viewX, y: viewY, z: origin.z + (autonomous ? .13 * Math.sin(elapsed * .155) + scroll * .29 : 0),
      light: light(), time: .28 * Math.sin(elapsed * .27), scale: 1 - scroll * .15 });
    if (autonomous || interactive || Math.abs(x - viewX) + Math.abs(y - viewY) > .001) {
      frame = requestAnimationFrame(update);
    }
  }
  function play() {
    if (stopped()) return stop();
    if (draw && !frame) frame = requestAnimationFrame(update);
  }
  function plain() {
    stop();
    draw = null;
    unavailable = true;
    host.classList.remove('is-live');
    host.removeAttribute('tabindex');
    host.setAttribute('role','img');
    host.setAttribute('aria-label', 'A folded knot of luminous blue glass');
    hint.hidden = true;
  }
  function present() {
    host.classList.add('is-live');
  }
  function ready(renderer) {
    loading = false;
    draw = renderer;
    size();
    hint.hidden = false;
    play();
  }
  async function loadOnPage() {
    stop();
    draw = null;
    host.classList.remove('is-live');
    loading = true;
    try {
      const { sculpture } = await import('./sculpture.js');
      const render = sculpture(canvas, compact.matches);
      if (!render) return plain();
      ready(pose => { render(pose); present(); });
    } catch { plain(); }
    finally { loading = false; }
  }
  function load() {
    if (draw || unavailable || loading || recruiterMode()) return;
    loading = true;
    if (!startWorker(canvas, compact.matches, ready, present, loadOnPage)) loadOnPage();
  }
  function sync() {
    if (stopped()) return stop();
    size();
    if (idle() && !document.documentElement.classList.contains('opening')) load();
    play();
  }
  function engage() {
    load();
    interaction = performance.now() + (reduced() ? 0 : 380);
    play();
  }
  setPoster();
  document.addEventListener('sc:theme', () => { setPoster(); play(); });
  if (!('WebGL2RenderingContext' in window)) return plain();
  host.setAttribute('role', 'button');
  host.setAttribute('aria-label', 'Rotate the glass knot. Drag or use the arrow keys. Press Home to reset.');
  host.tabIndex = 0;
  host.addEventListener('pointerdown', e => {
    if (unavailable || !e.isPrimary || e.button !== 0) return;
    dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch };
    didMove = false;
    host.setPointerCapture(e.pointerId);
    engage();
  });
  host.addEventListener('pointermove', e => {
    if (dragging?.id !== e.pointerId) return;
    const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y;
    if (Math.hypot(dx, dy) < 4 && !didMove) return;
    didMove = true;
    yaw = dragging.yaw - dx * .012;
    pitch = dragging.pitch + dy * .012;
    engage();
  });
  host.addEventListener('lostpointercapture', () => { dragging = null; });
  host.addEventListener('click', e => {
    if (unavailable || (didMove && e.detail)) return;
    yaw += Math.PI / 2;
    engage();
  });
  host.addEventListener('keydown', e => {
    if (unavailable) return;
    switch (e.key) {
      case 'ArrowLeft': yaw += .26; break;
      case 'ArrowRight': yaw -= .26; break;
      case 'ArrowDown': pitch += .26; break;
      case 'ArrowUp': pitch -= .26; break;
      case 'Enter': case ' ': yaw += Math.PI / 2; break;
      case 'Home': yaw = pitch = elapsed = 0; break;
      default: return;
    }
    e.preventDefault();
    e.stopPropagation();
    engage();
  });
  $('#home').addEventListener('pointermove', e => {
    if (dragging || !idle()) return;
    pointer.x = (e.clientX / innerWidth - .5) * 2;
    pointer.y = (e.clientY / innerHeight - .5) * 2;
  });
  $('#home').addEventListener('pointerleave', () => { pointer.x = pointer.y = 0; });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); plain(); });
  canvas.addEventListener('webglcontextrestored', () => {
    unavailable = false;
    host.tabIndex = 0;
    host.setAttribute('role','button');
    host.setAttribute('aria-label','Rotate the glass knot');
    sync();
  });
  window.addEventListener('resize', sync);
  document.addEventListener('sc:intro-end', sync, { once: true });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('sc:motion', sync);
  document.addEventListener('sc:mode', sync);
  const panels = new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(d => panels.observe(d, { attributes: true, attributeFilter: ['open'] }));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(host);
  } else { visible = true; sync(); }
}
