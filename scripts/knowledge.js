import { profile, links, resumeLabel } from '../data/profile.js';
import { credentials, education, experience } from '../data/experience.js';
import { projects, projectsUsing } from '../data/projects.js';
import { skills } from '../data/skills.js';

export const suggestions = [
  'Who is SaiSradha?', 'What are his strongest technical skills?', 'Explain AutoGenesis.',
  'Show his AI projects.', 'Tell me about AgriSense AI.', 'What is his educational background?',
  'How can I contact him?', 'Show me his resume.',
];
const normalize = value => value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[^a-z0-9]+/g,' ').trim();
const section = (title,id) => ({ title, href: '#' + id });
const projectCards = list => list.map(item => ({
  title: item.name, note: item.title, glyph: item.icon, href: '#project/' + item.id,
}));
const answer = (text, cards = []) => ({ text, cards });
const intro = () => answer(
  `${profile.name} is a software engineer based in ${profile.location}. He works on machine learning, full-stack applications and Android, and studies computer science with a focus on data science at ${education[1].school}.`,
  [section('About SaiSradha','about'),section('View projects','projects')]);

// Plain data in, plain data out. A future backend can implement this same contract.
// No model, keys, message history or remote request is needed for local answers.
export function localAnswer(input) {
  const q = normalize(input);
  const flat = q.replaceAll(' ','');
  const match = pattern => pattern.test(q);
  const has = word => (' ' + q + ' ').includes(' ' + normalize(word) + ' ');
  if (match(/\b(resume|cv|curriculum vitae)\b/)) {
    return answer(profile.resume ? 'Here is SaiSradha’s resume.' : 'SaiSradha shares his resume on request. This opens an email draft you can review before sending.',
      [{ title: resumeLabel, href: links.resume, glyph: 'fileText' }]);
  }
  if (match(/\b(hire|contact|email|e mail|reach|phone|call|connect with|recruit|message him)\b/)) {
    return answer(`Email ${profile.name} at ${profile.email} or call ${profile.phone}. You can also reach him on LinkedIn.`,
      [{ title:'Write an email',href:links.email,glyph:'mail' },{ title:'LinkedIn',href:links.linkedin,glyph:'linkedin' },section('Contact details','contact')]);
  }
  const project = projects.find(p => flat.includes(p.id) || flat.includes(normalize(p.name).replaceAll(' ',''))) ||
    (match(/\b(irrigation|water pump|agriculture)\b/)?projects.find(p=>p.id==='agrisense'):null);
  if (project) {
    const text = match(/\b(contribution|role|contribute|built|responsibilities|did he|did you)\b/) ? 'In SaiSradha’s words, “' + project.contribution + '”' :
      match(/\b(challenge|difficult|hardest|challenges)\b/) ? project.challenge :
      match(/\b(problem|why)\b/) ? project.problem :
      match(/\b(architecture|workflow|flow)\b/) ? project.flow.join(' → ') + '. ' + project.solution :
      project.summary + ' ' + project.solution;
    const cards = projectCards([project]);
    if (project.demo) cards.push(section('Try the local demo','project/'+project.id+'/demo'));
    if (project.repo) cards.push({ title:'View source',href:project.repo,glyph:'github' });
    if (project.live) cards.push({ title:'Visit live site', href:project.live, glyph:'arrowUpRight' });
    return answer(`${text}\n\nStack · ${project.stack.join(', ')}.\nStatus · ${project.status}.` +
      (!project.repo && match(/github|repo|source/) ? ' There is no public repository link.' : ''),cards);
  }
  if (match(/\b(certifications?|certificates?|courses?|credentials?|hackathons?|nptel|oracle)\b/)) {
    return answer(credentials.map(c=>`${c.title} · ${c.issuer}`).join('\n'), [section('Credentials and events','certifications')]);
  }
  if (match(/\b(education|educational|graduate|graduation|study|studies|studied|school|iit|guwahati|academic|degree|b tech|cgpa|college|gpa)\b/)) {
    return answer([education[1],education[0]].map(item=>`${item.title}, ${item.school} (${item.date}) · ${item.score}`).join('\n\n'), [section('Academic journey','education')]);
  }
  if (match(/\b(creative|video|editing|leadership|hobbies|interests|free time)\b/)) {
    return answer(`${profile.first} is ${experience[1].title} at the GCET Editing Club and ${experience[2].title} at GCET Media House. He works on video editing, motion graphics and creative direction.`,
      [section('Explore his interests','about'),{ title:'Creative portfolio',href:profile.creativeUrl,glyph:'clapperboard' }]);
  }
  if (match(/\b(internships?|intern|experience|worked|jobs?|companies|career|nit|warangal|hitachi|hbic)\b/)) {
    return answer(experience.map(x=>`${x.title} · ${x.org} (${x.date})`).join('\n'),[section('Experience timeline','experience')]);
  }
  if (match(/\b(time|location|city|based|live|hyderabad)\b/) && !match(/projects?|demo/)) {
    const time = new Intl.DateTimeFormat('en-US',{ timeZone:profile.timeZone,hour:'numeric',minute:'2-digit' }).format(new Date());
    return answer(`He’s based in ${profile.location}. It’s ${time} IST there.`,[section('About','about')]);
  }
  if (match(/\b(github|git hub|repos|repositories|open source)\b/)) return answer('Browse SaiSradha’s public code and recent activity.', [{title:'GitHub profile',href:links.github,glyph:'github'},section('Public activity','github')]);
  if (match(/\b(linkedin|linked in)\b/)) return answer('Here is his LinkedIn profile.', [{title:'Open LinkedIn',href:links.linkedin,glyph:'linkedin'}]);
  const skill = skills.filter(s=>s.name.length>1&&has(s.name)).sort((a,b)=>b.name.length-a.name.length)[0];
  if (skill && !['machine-learning','iot'].includes(skill.id)) {
    return answer(`${skill.name} · ${skill.group}\n“${skill.detail}”`, [
      ...projectCards(projectsUsing(skill.name)), ...(skill.link?[{title:skill.label,href:skill.link}]:[]),section('Browse skills','skills'),
    ]);
  }
  if (match(/\b(skill|skills|tools|technologies|strongest|languages|strength|strengths|tech stack|expertise|proficient)\b/)) {
    return answer('His projects show Python and machine learning for permission analysis, Java and Firebase for Android, and React, TypeScript and Node.js for web platforms. You can explore the tools by project.',[section('Explore the stack','skills'),...projectCards(projects.filter(p=>['assessflow','agrisense'].includes(p.id)))]);
  }
  const categories = [
    [/\b(ai|ml|machine learning|artificial intelligence|agent|agents|agentic)\b/,'AI/ML'],
    [/\b(android|mobile)\b/,'Android'], [/\b(iot|esp32|sensors)\b/,'IoT'], [/\b(security|cybersecurity|privacy)\b/,'Security'],
    [/\b(web|backend|full stack|fullstack|frontend)\b/,'Full Stack'],
  ];
  const group = categories.find(([regex])=>match(regex))?.[1];
  if (group || match(/\b(projects?|portfolio|recommend|built|building|work|showcase|case stud(y|ies))\b/)) {
    const list = group ? projects.filter(p=>p.categories.includes(group)) : projects;
    return answer(group ? `Here’s his ${group} work. Choose a project for its architecture and technical challenges.` :
      'Select a case study to see how it works. The first four include local demos.',projectCards(list));
  }
  if (match(/\b(who|about|introduce|introduction|sai|saisradha|chennuri|background|profile|bio)\b/)) return intro();
  if (match(/\b(hey|hello|hi|jarvis|help|what can you do)\b/)) return answer('I’m JARVIS, a local portfolio guide. I match keywords to SaiSradha’s published profile, projects, skills and contact details. Try “AI projects” or “education”.',[section('About','about'),section('Projects','projects')]);
  return answer('I couldn’t find that in the portfolio. Try a project name, a technology or one of the suggested questions.',[section('Explore projects','projects'),section('Ask SaiSradha directly','contact')]);
}
