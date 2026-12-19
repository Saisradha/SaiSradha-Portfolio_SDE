// This tiny script runs before paint, independently of modules, fonts and images.
(() => {
  const root = document.documentElement;
  const read = (key, session = false) => {
    try { return (session ? sessionStorage : localStorage).getItem('sc:' + key); } catch { return null; }
  };
  root.dataset.theme = read('theme') === 'dark' ? 'dark' : 'light';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || read('motion') === 'reduced';
  const recruiter = new URLSearchParams(location.search).get('mode') === 'recruiter';
  root.dataset.motion = reduced ? 'reduced' : 'full';
  if (recruiter) root.dataset.recruiter = '';
})();
