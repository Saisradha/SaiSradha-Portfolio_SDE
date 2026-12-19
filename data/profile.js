// Shared by the static renderer and the interactive tools. Keep this file public.
const first = 'SaiSradha';
const last = 'Chennuri';
export const profile = {
  name: first + ' ' + last, first, last,
  roles: ['Software Engineer', 'AI & ML Developer', 'Full-Stack Developer', 'Android Developer'],
  intro: 'I build intelligent applications, scalable software and interactive digital experiences across AI, web and mobile.',
  bio: 'I like taking a model out of a notebook and putting it in someone’s hands. That’s led me from Android permission checks to an irrigation app that connects soil sensors to a water pump.',
  interests: 'I’m exploring how AI agents can work together, how to build reliable backends and how to make application security easier to understand.',
  creative: 'I edit video and design motion graphics for campus events. Timing a cut and timing an interface transition have a lot in common.',
  building: 'autogenesis',
  location: 'Hyderabad, India',
  timeZone: 'Asia/Kolkata',
  email: 'saisradha888@gmail.com',
  phone: '+91 7981599968',
  github: 'Saisradha',
  linkedin: 'https://linkedin.com/in/saisradha',
  creativeUrl: 'https://sradha-portfolio.vercel.app/',
  origin: 'https://saisradha.vercel.app/',
  portrait: 'assets/images/saisradha.webp',
  resume: null, // Set to a public URL or assets/resume/file.pdf when available.
};

export const links = {
  github: 'https://github.com/' + profile.github,
  linkedin: profile.linkedin,
  email: 'mailto:' + profile.email,
  phone: 'tel:' + profile.phone.replaceAll(' ', ''),
  resume: profile.resume || 'mailto:' + profile.email + '?subject=' + encodeURIComponent('Request for your resume') +
    '&body=' + encodeURIComponent('Hi ' + profile.first + ',\n\nCould you share your latest resume with me?\n\nThank you!'),
};
export const resumeLabel = profile.resume ? 'View Resume' : 'Request Resume';

export const sections = [
  ['home', 'Home', 'house'],
  ['about', 'About', 'userRound'],
  ['experience', 'Experience', 'briefcaseBusiness'],
  ['projects', 'Projects', 'folderOpen'],
  ['skills', 'Skills', 'layers'],
  ['education', 'Education', 'graduationCap'],
  ['certifications', 'Certifications', 'award'],
  ['github', 'GitHub activity', 'github'],
  ['contact', 'Contact', 'mail'],
].map(([id, label, icon]) => ({ id, label, icon }));
