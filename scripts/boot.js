// This tiny script runs before paint, independently of modules, fonts and images.
(() => {
  const root = document.documentElement;
  const read = (key, session = false) => {
    try { return (session ? sessionStorage : localStorage).getItem('sc:' + key); } catch { return null; }
  };
  root.dataset.theme = read('theme') === 'light' ? 'light' : 'dark';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || read('motion') === 'reduced';
  const recruiter = new URLSearchParams(location.search).get('mode') === 'recruiter';
  root.dataset.motion = reduced ? 'reduced' : 'full';
  if (recruiter) root.dataset.recruiter = '';
  if (reduced || recruiter || location.hash || read('intro', true)) return;
  try { sessionStorage.setItem('sc:intro', '1'); } catch { /* Memory-only browsing. */ }
  root.classList.add('opening');
  const skip = event => {
    // On touchscreens removing this button during touchstart would activate
    // the header link beneath it when the matching click arrives.
    if (['pointerdown','touchstart'].includes(event?.type) && event.target.closest?.('.skip-intro')) return;
    clearTimeout(timer);
    root.classList.remove('opening');
    controller.abort();
    document.dispatchEvent(new Event('sc:intro-end'));
  };
  const controller = new AbortController();
  for (const event of ['keydown', 'pointerdown', 'wheel', 'touchstart', 'click']) {
    window.addEventListener(event, skip, { passive: true, signal: controller.signal });
  }
  const timer = setTimeout(skip, 1630);
})();
