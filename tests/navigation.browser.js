import assert from 'node:assert/strict';
import { profile, links, sections } from '../data/profile.js';
import { skills, skillGroups } from '../data/skills.js';
import { projects, projectsUsing } from '../data/projects.js';
import { credentials } from '../data/experience.js';
import { hidden, visible, focused, tick, checkLink, listed, getText, inBounds } from './harness.js';

async function dockAndContact({page,host}) {
  const p=await page();
  try {
    await checkLink(p,'.hero-actions .outline',links.resume);
    await checkLink(p,'.socials [aria-label="GitHub"]',links.github);
    await checkLink(p,'.socials [aria-label="LinkedIn"]',links.linkedin);
    await checkLink(p,'.socials [aria-label*="email"]',links.email);
    assert.match(await getText(p,'.place time'),/\d\d:\d\d.*IST/);
    await p.click('.hero-actions .primary');
    await p.waitForURL(host+'#projects');
    await focused(p,'#projects');
    await p.click('.brand');
    await p.click('.scroll-cue');
    await p.waitForURL(host+'#about');
    await p.click('.brand');
    await p.locator('.dock-home').focus();
    for(const [key,expected] of [['ArrowLeft','theme'],['ArrowRight','home'],['End','theme'],['Home','home'],['ArrowRight','about']]) {
      await p.keyboard.press(key);
      await focused(p,'.dock-'+expected);
    }
    for (const id of ['about','experience','projects','skills','education','contact','home']) {
      await p.locator('.dock-'+id).focus();
      await p.keyboard.press('Enter');
      await p.waitForURL(host+'#'+id);
      await tick(p);
      await visible(p,'.dock-'+id+'[aria-current="location"]');
      await focused(p,'#'+id);
    }
    await p.evaluate(()=>window.scrollBy(0,430));
    await p.waitForSelector('#dock.away',{state:'attached'});
    await p.evaluate(()=>window.scrollBy(0,-55));
    await visible(p,'#dock:not(.away)');
    await p.click('.top-contact');
    await p.waitForURL(host+'#contact');
    await p.click('#contact [data-action="email"]');
    await visible(p,'#toast.visible');
    assert.equal(await p.evaluate(()=>navigator.clipboard.readText()), profile.email);
    assert.deepEqual(await listed(p,'#contact a','href'),[links.email,links.linkedin,links.github,links.resume]);
    await p.click('#contact [data-action="terminal"]');
    await focused(p,'#term-input');
    await p.keyboard.press('Escape');
    await focused(p,'#contact [data-action="terminal"]');
    await p.click('footer [data-action="motion"]');
    assert.match(await getText(p,'#toast'),/system settings/);
    await p.click('footer a');
    await p.waitForURL(host+'#home');
    await p.click('.dock-theme');
    await p.reload();
    assert.equal(await p.getAttribute('html','data-theme'),'light');
    await p.click('.dock-theme');
    assert.equal(await p.getAttribute('html','data-theme'),'dark');
  } finally { await p.close(); }
}

async function aboutAndHistory({page,host}) {
  const p=await page({href:'#about'});
  try {
    for (const block of await p.locator('#about details, .timeline details').all()) {
      const label=block.locator('summary');
      if(await block.evaluate(el=>el.open)) await label.click();
      await label.click();
      assert.ok(await block.evaluate(el=>el.open));
      await label.click();
      assert.equal(await block.evaluate(el=>el.open),false);
    }
    await p.click('.creative-tile summary');
    await checkLink(p,'.creative-tile a',profile.creativeUrl);
    await p.click('.building-tile');
    await visible(p,'#case-study');
    await p.keyboard.press('Escape');
    await p.waitForURL(host+'#about');
    for(const link of await p.locator('.year-jump a').all()){
      const hash=await link.getAttribute('href');
      await link.click();
      await p.waitForURL(host+hash);
      assert.ok(await p.locator(hash).evaluate(el=>el.open));
      await focused(p,hash+' summary');
    }
    for (const [i,credential] of credentials.entries()) {
      await p.click('[data-credential="'+i+'"]');
      await visible(p,'#credential');
      assert.equal(await getText(p,'#credential-title'),credential.title);
      if (!credential.asset) assert.match(await getText(p,'.credential-body'),/certificate file is unavailable/);
      if (i===1) await p.mouse.click(8,8);
      else await p.click('#credential [data-action="close"]');
      await hidden(p,'#credential');
      await focused(p,'[data-credential="'+i+'"]');
    }
    for(const link of await p.locator('.focus-icons a').all()){
      const id=await link.getAttribute('data-skill-link');
      await link.click();
      await p.waitForURL(host+'#skills');
      await visible(p,'[data-tech="'+id+'"][aria-pressed="true"]');
    }
  } finally { await p.close(); }
}

async function technologies({page}) {
  const p=await page({href:'#skills'});
  try {
    for(const group of [...skillGroups,'All']){
      await p.click('#skills [data-filter="'+group+'"]');
      const ids=skills.filter(skill=>group==='All'||skill.group===group).map(s=>s.id);
      assert.deepEqual(await listed(p,'[data-tech]:visible','data-tech'),ids);
    }
    for (const skill of skills) {
      await p.click('[data-tech="'+skill.id+'"]');
      assert.equal(await getText(p,'#tech-details h3'),skill.name);
      const links = projectsUsing(skill.name).map(row=>'#project/'+row.id);
      if (skill.link) links.push(skill.link);
      assert.deepEqual(await listed(p,'#tech-details a','href'),links);
    }
    await p.click('[data-view="orbit"]');
    await visible(p,'.tech-space.orbit');
    await tick(p);
    assert.equal(await p.locator('.connections circle').count(),3);
    assert.ok(await p.locator('.connections path').count()>0);
    await p.click('[data-tech="firebase"]');
    assert.equal(await getText(p,'#tech-details h3'),'Firebase');
    await p.click('#tech-details a[href="#project/agrisense"]');
    await visible(p,'#case-study');
    await p.keyboard.press('Escape');
    await hidden(p,'#case-study');
    await p.click('[data-view="grid"]');
    await visible(p,'.tech-space:not(.orbit)');
    await p.setViewportSize({width:375,height:812});
    await p.click('[data-view="orbit"]');
    await tick(p);
    assert.equal(await p.locator('.connections circle').count(),1);
    await inBounds(p,'375px constellation');
    await p.click('#skills [data-filter="All"]');
    await visible(p,'.tech-space:not(.orbit)');
  } finally { await p.close(); }
}

async function recruiter({page,host}) {
  const p=await page({href:'?mode=recruiter'});
  try {
    await visible(p,'#overview');
    await hidden(p,'#portfolio');
    await checkLink(p,'.sheet-intro a',links.resume);
    assert.deepEqual(await listed(p,'.sheet-links a','href'),[links.email,links.phone,links.github,links.linkedin]);
    await p.click('.recruiter-nav [data-action="share"]');
    assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),host+'?mode=recruiter');
    await p.click('.sheet-links [data-action="email"]');
    assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),profile.email);
    for (const project of projects) {
      const target='.sheet-project [href="#project/'+project.id+'"]';
      await p.click(target);
      await visible(p,'#case-study');
      await p.waitForURL(host+'?mode=recruiter#project/'+project.id);
      await p.keyboard.press('Escape');
      await p.waitForURL(host+'?mode=recruiter');
      await visible(p,'#overview');
      await focused(p,target);
    }
    await p.evaluate(()=>{ window.print = () => {window.invokedPrint=true;}; });
    await p.click('[data-action="print"]');
    assert.ok(await p.evaluate(()=>window.invokedPrint));
    await p.emulateMedia({media:'print'});
    await hidden(p,'.recruiter-nav');
    await visible(p,'.sheet');
    const pdf=await p.pdf({printBackground:true,preferCSSPageSize:true});
    const count=pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length;
    assert.equal(count,1,'Page count of printed recruiter summary');
    await p.emulateMedia({media:'screen'});
    await p.click('[data-exit]');
    await visible(p,'#home');
    await p.waitForURL(host+'#home');
    await p.goBack();
    await visible(p,'#overview');
    await p.keyboard.press('Control+k');
    await p.fill('#palette-query','About');
    await p.keyboard.press('Enter');
    await p.waitForURL(host+'#about');
    await visible(p,'#about');
  } finally { await p.close(); }
}

async function compactMenu({page,host}) {
  const p = await page({width:320,height:568});
  const menu = async () => {
    await p.focus('.dock-menu');
    await p.tap('.dock-menu');
    await visible(p,'#menu');
  };
  try {
    for (const {id} of sections) {
      await menu();
      await p.tap('#menu a[href="#'+id+'"]');
      await p.waitForURL(host+'#'+id);
      await hidden(p,'#menu');
    }
    for (const id of ['terminal','assistant','palette']) {
      await menu();
      await p.tap('#menu [data-action="'+id+'"]');
      await visible(p,'#'+id);
      await inBounds(p,id+' small phone');
      await p.keyboard.press('Escape');
      await hidden(p,'#'+id);
    }
    await menu();
    await p.tap('#menu [data-action="motion"]');
    await hidden(p,'#menu');
    await menu();
    await p.tap('#menu a[href="?mode=recruiter"]');
    await visible(p,'#overview');
    await p.tap('[data-exit]');
    await menu();
    await p.tap('#menu [data-action="close"]');
    await hidden(p,'#menu');
  } finally { await p.close(); }
}

export default async function navigation(run) {
  for (const scenario of [dockAndContact,aboutAndHistory,technologies,recruiter,compactMenu]) {
    await scenario(run);
    console.log('  Checked',scenario.name);
  }
}
