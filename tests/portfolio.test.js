import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { profile, links, resumeLabel } from '../data/profile.js';
import { skills } from '../data/skills.js';
import { credentials, education, experience } from '../data/experience.js';
import { filters, projects, projectsFor, projectsUsing } from '../data/projects.js';
import { localAnswer, suggestions } from '../scripts/knowledge.js';
import { splitExpense, irrigation, workflow, questions } from '../scripts/demo-logic.js';
import { publicRepos, publicEvents } from '../scripts/github.js';
import { rank } from '../scripts/fuzzy.js';
import { escape } from '../scripts/shared.js';

const file = path => readFileSync(path,'utf8');
test('public project URLs are distinct, project-specific links',()=>{
  const urls = projects.filter(p=>p.repo).map(p=>p.repo);
  assert.equal(urls.length,6);
  assert.equal(new Set(urls).size, urls.length);
  urls.forEach(url => assert.match(url,/^https:\/\/github.com\/Saisradha\/[\w.-]+$/));
  assert.equal(projects[0].repo,null);
  assert.equal(projects.find(p=>p.id==='agrisense').repo,links.github+'/AgriSense');
});
test('each filter resolves to projects and every case has genuine, labelled media',()=>{
  assert.equal(projects.length,7);
  for (const f of filters) assert.ok(projectsFor(f).length>0);
  for (const p of projects) {
    for (const field of ['summary','problem','solution','challenge','contribution','status','flow','stack','features','media']) assert.ok(p[field].length);
    for(const item of p.media) {
      assert.ok(existsSync(item.src),item.src);
      assert.ok(item.caption);
      if (item.device==='art') assert.match(item.caption,/illustration/i);
    }
  }
  assert.equal(projects.filter(p=>p.demo).length,4);
});
test('skills map to public project stacks and IDs are unique',()=>{
  assert.equal(new Set(skills.map(s=>s.id)).size,skills.length);
  assert.ok(projectsUsing('Firebase').some(p=>p.id==='agrisense'));
  assert.ok(projectsUsing('React').some(p=>p.id==='assessflow'));
  assert.ok(projectsUsing('TypeScript').some(p=>p.id==='cleanos'));
});
test('career and credentials do not require unspecified dates or files',()=>{
  assert.equal(experience.filter(x=>x.title.includes('Intern')).length,2);
  assert.equal(education.find(x=>x.date==='2023–2027').score,'CGPA 8.2');
  assert.equal(credentials.length,4);
  if(!profile.resume) {
    assert.equal(resumeLabel,'Request Resume');
    assert.match(links.resume,/^mailto:.*subject=/);
  }
});
test('all visible glyphs and all local static asset paths are available',()=>{
  const html=file('index.html');
  const symbols=file('assets/icons/ui.svg');
  for(const [,id] of html.matchAll(/ui.svg#([\w-]+)/g))assert.ok(symbols.includes('id="'+id+'"'),id);
  for(const [,url] of html.matchAll(/(?:src|href)="((?:assets|styles|scripts)\/[^"#]+)/g))assert.ok(existsSync(url),url);
  assert.ok(existsSync('assets/images/share.jpg'));
});
test('workflow order and answer keys are complete',()=>{
  assert.deepEqual(workflow.map(row=>row[0]),['User Prompt','Project Manager','Architect','Developer','QA Engineer','Deployment']);
  assert.ok(questions.every(q=>q.options[q.correct] && q.reason));
});
test('simulated recommendation is sensitive to all three readings',()=>{
  assert.equal(irrigation(30,24,50).on,true);
  assert.equal(irrigation(50,24,50).on,false);
  assert.equal(irrigation(36,24,50).on,false);
  assert.equal(irrigation(36,32,50).on,true);
  assert.equal(irrigation(36,24,25).on,true);
  assert.equal(irrigation(36,24,85).on,false);
});
const members = ['A','B','C','D'];
test('uneven paise, refunds due and excluded payers always reconcile',()=>{
  const rows=splitExpense('100.01','D',members,members.slice(0,3));
  assert.deepEqual(rows.map(r=>r.balance),[-3334,-3334,-3333,10001]);
  for(let amount=1; amount<100000;amount+=277){
    for(let count=1;count<=4;count++){
      const ledger=splitExpense((amount/100).toFixed(2),members[amount%4],members,members.slice(0,count));
      assert.equal(ledger.reduce((n,r)=>n+r.balance,0),0);
      assert.equal(ledger.reduce((n,r)=>n+r.share,0),amount);
    }
  }
});
test('invalid expenses are rejected',()=>{
  for(const value of ['','0','-10','0.001','1e5','NaN','1000000.01','1/2','1,000'])assert.throws(()=>splitExpense(value,'A',members,members));
  assert.throws(()=>splitExpense('1','A',members,[]));
  assert.throws(()=>splitExpense('1','E',members,members));
});
test('JARVIS answers all published prompts, including accents and aliases',()=>{
  for(const prompt of suggestions) {
    const answer=localAnswer(prompt);
    assert.ok(answer.text && answer.cards.length);
    assert.ok(!answer.text.startsWith('I couldn’t'),prompt);
  }
  assert.ok(localAnswer('Can I get a résumé?').cards[0].href===links.resume);
  assert.ok(localAnswer('what is agri sense ai?').cards[0].href.includes('agrisense'));
  assert.equal(localAnswer('AI projects').cards.length,projectsFor('AI/ML').length);
  assert.equal(localAnswer('What is his educational background?').text.includes('CGPA 8.2'),true);
  assert.ok(localAnswer('Tell me about what you did in TrailTab').text.includes('ledger'));
  assert.ok(localAnswer('Do you have a public AutoGenesis repo?').cards.every(card=>!card.href.includes('github.com')));
  assert.ok(localAnswer('unpublished details').text.includes('couldn’t'));
});
test('fuzzy matching ranks exact matches first and handles abbreviations',()=>{
  assert.ok(rank('prj','Projects')>0);
  assert.ok(rank('agsns','AgriSense AI')>0);
  assert.ok(rank('term','Open Terminal')>rank('term','Thermal'));
  assert.equal(rank('zxq','React'),-1);
  assert.ok(rank('Java','Java')>rank('Java','JavaScript'));
});
test('HTML escaping covers untrusted content',()=>{
  assert.equal(escape('<img title="X">&'), '&lt;img title=&quot;X&quot;&gt;&amp;');
});
test('GitHub cache projection rejects private and unrelated data',()=>{
  const base = { owner:{login:profile.github}, name:'Public',private:false,language:'Java',other:'not stored' };
  const repos=publicRepos([base,{...base,private:true},{...base,visibility:'private'},{...base,name:'../bad'},{...base,owner:{login:'Other'}}]);
  assert.deepEqual(repos,[{name:'Public',stars:0,forks:0,language:'Java',fork:false}]);
  const event={type:'PushEvent',public:true,repo:{name:profile.github+'/Public'},created_at:'2026-01-01T10:00:00Z',payload:{extra:'not stored'}};
  const rows=publicEvents([event,{...event,public:false},{...event,repo:{name:'Other/Public'}},{...event,created_at:'invalid'}],repos);
  assert.equal(rows.length,1);
  assert.deepEqual(Object.keys(rows[0]), ['repo','time','action']);
});
