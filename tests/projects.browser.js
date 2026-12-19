import assert from 'node:assert/strict';
import { projects, projectsFor, filters } from '../data/projects.js';
import { questions, workflow } from '../scripts/demo-logic.js';
import { inBounds, tick, hidden, visible, focused, listed, getText } from './harness.js';

async function gallery(p,project) {
  const scope='.case-media';
  async function imageAt(index, selector=scope) {
    const img=p.locator(selector+' .device img');
    assert.equal(await img.getAttribute('src'),project.media[index].src);
    await img.evaluate(el=>el.decode());
    assert.ok(await img.evaluate(el=>el.naturalWidth>0));
  }
  await imageAt(0);
  if (project.media.length > 1) {
    for (let index=1;index<project.media.length;index++) {
      await p.click(scope+' [data-photo="1"]');
      await imageAt(index);
    }
    await p.keyboard.press('ArrowRight');
    await imageAt(0);
    await p.click(scope+' [data-photo="-1"]');
    await imageAt(project.media.length-1);
    await p.click(scope+' [data-photo="1"]');
  }
  await p.click(scope+' .screen-area');
  await visible(p,'#gallery');
  await imageAt(0,'#gallery');
  if (project.media.length > 1) {
    await p.click('#gallery [data-photo="1"]');
    await imageAt(1,'#gallery');
    await p.keyboard.press('ArrowLeft');
    await imageAt(0,'#gallery');
    await p.click('#gallery [data-photo="-1"]');
    await imageAt(project.media.length-1,'#gallery');
  }
  await p.click('#gallery [data-action="close"]');
  await hidden(p,'#gallery');
  await focused(p,'.case-media .screen-area');
}

async function agents(p) {
  for (const [i,[name,,description]] of workflow.entries()) {
    await p.click('[data-agent="'+i+'"]');
    assert.ok((await getText(p,'.workflow-card strong')).includes(name));
    assert.equal(await getText(p,'.workflow-card p'),description);
  }
  await p.click('[data-reset]');
  await p.click('[data-run]');
  await visible(p,'[data-agent="1"][aria-pressed="true"]');
  await p.click('[data-reset]');
  await visible(p,'[data-agent="0"][aria-pressed="true"]');
}
async function irrigation(p) {
  await visible(p,'.pump.on');
  await p.locator('#sim-moisture').press('End');
  await visible(p,'.pump:not(.on)');
  assert.match(await getText(p,'.pump strong'),/Pump off/);
  await p.locator('#sim-temperature').press('Home');
  await p.locator('#sim-humidity').press('End');
  assert.equal(await p.getAttribute('#sim-temperature','aria-valuetext'),'5°C');
  assert.equal(await p.getAttribute('#sim-humidity','aria-valuetext'),'100%');
  await p.locator('#sim-moisture').press('Home');
  await visible(p,'.pump.on');
  await p.click('.readings [data-reset]');
  assert.equal(await p.inputValue('#sim-moisture'),'29');
  assert.equal(await p.inputValue('#sim-humidity'),'46');
  assert.equal(await p.inputValue('#sim-temperature'),'32');
}
async function ledger(p) {
  const amount='.ledger input[name="amount"]', calculate='.ledger [type="submit"]';
  await p.fill(amount,'-200');
  await p.click(calculate);
  assert.match(await getText(p,'.demo-error'),/rupee amount/);
  await p.fill(amount,'100.01');
  await p.selectOption('[name="payer"]','Sneha');
  await p.uncheck('input[value="Sneha"]');
  await p.click(calculate);
  const balances=await p.locator('.balances div span').allTextContents();
  assert.deepEqual(balances,['Owes ₹33.34','Owes ₹33.34','Owes ₹33.33','Gets ₹100.01']);
  for (const checkbox of await p.locator('.ledger input[type="checkbox"]').all()) await checkbox.uncheck();
  await p.click(calculate);
  assert.match(await getText(p,'.demo-error'),/at least one/);
  await p.click('.ledger [data-reset]');
  assert.equal(await p.inputValue(amount),'1200');
  assert.equal(await p.locator('.ledger input:checked').count(),4);
  assert.equal(await getText(p,'.receives'),'Gets ₹900.00');
}
async function quiz(p) {
  const next = () => p.click('.quiz button[type="submit"]');
  await next();
  assert.ok(await p.locator('.quiz input:invalid').count());
  await p.check('.quiz input[value="1"]');
  await next();
  await p.click('.quiz [data-reset]');
  for (const [i,q] of questions.entries()) {
    assert.equal(await getText(p,'.quiz legend'),q.prompt);
    await p.check('.quiz input[value="'+(i===1?0:q.correct)+'"]');
    await next();
  }
  assert.equal(await getText(p,'.score strong'),'2/3');
  for (const panel of await p.locator('.quiz details').all()) {
    await panel.locator('summary').click();
    assert.match(await panel.innerText(),/Your answer/);
  }
  await p.click('.quiz [data-reset]');
  assert.equal(await getText(p,'.quiz legend'),questions[0].prompt);
}

async function tryDemo(p,project) {
  const demos = {workflow:agents,irrigation,split:ledger,assessment:quiz};
  await focused(p,'#project-demo');
  await tick(p);
  const top=await p.locator('#project-demo').evaluate(n=>n.getBoundingClientRect().top);
  assert.ok(top>=0 && top < p.viewportSize().height, project.id+' demo outside view');
  await demos[project.demo](p);
  await inBounds(p,project.id);
}

async function allProjects({page,host}) {
  const p = await page({href:'#projects'});
  try {
    for (const filter of [...filters,'All']) {
      await p.click('#projects [data-filter="'+filter+'"]');
      const items=projectsFor(filter);
      assert.deepEqual(await listed(p,'[data-pick]:visible','data-pick'),items.map(row=>row.id));
      assert.equal(await p.isDisabled('[data-step="1"]'),items.length===1);
      assert.equal(Number(await getText(p,'#project-count')),items.length);
    }
    await p.locator('[data-pick="autogenesis"]').focus();
    for (const [key,id] of [['End','cleanos'],['Home','autogenesis'],['ArrowDown','assessflow'],['ArrowUp','autogenesis']]) {
      await p.keyboard.press(key);
      await focused(p,'[data-pick="'+id+'"][aria-pressed="true"]');
    }
    for (const direction of [1,-1]) {
      await p.click('[data-step="'+direction+'"]');
      assert.equal((await getText(p,'#feature-title')).trim(),direction===1?'AssessFlow':'AutoGenesis');
    }
    for (const [i,project] of projects.entries()) {
      await p.click('[data-pick="'+project.id+'"]');
      assert.equal((await getText(p,'#feature-title')).trim(),project.name);
      if (project.media.length>1) {
        await p.click('.feature-media [data-photo="1"]');
        assert.equal(await p.getAttribute('.feature-media img','src'),project.media[1].src);
        await p.click('.feature-media [data-photo="-1"]');
      }
      await p.click('.feature-media .screen-area');
      await p.click('#gallery .screen-area');
      await hidden(p,'#gallery');
      const opener=i%2?'#feature-title a':'.feature-links .primary';
      await p.click(opener);
      await visible(p,'#case-study');
      assert.equal(p.url(),host+'#project/'+project.id);
      assert.equal(await getText(p,'#case-name'),project.name);
      assert.deepEqual(await listed(p,'.case-links a[target="_blank"]','href'),[project.repo,project.team,project.live].filter(Boolean));
      assert.equal(await p.locator('.architecture li').count(),project.flow.length);
      await gallery(p,project);
      if (project.demo) {
        await p.click('.case-links [data-try]');
        await p.waitForURL(host+'#project/'+project.id+'/demo');
        await tryDemo(p,project);
      }
      await p.click('#case-study [data-action="share"]');
      await visible(p,'#toast.visible');
      assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),p.url());
      await p.click('.case-pagination a:last-child');
      assert.equal(await getText(p,'#case-name'),projects[(i+1)%projects.length].name);
      await p.click('#case-study [data-action="share"]');
      await visible(p,'#toast.visible');
      assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),p.url());
      await p.click('.case-pagination a:first-child');
      assert.equal(await getText(p,'#case-name'),project.name);
      if (i===0) await p.keyboard.press('Escape');
      else await p.click(i%2?'.case-back':'[aria-label="Close case study"]');
      await p.waitForURL(host+'#projects');
      await hidden(p,'#case-study');
      await focused(p,opener);
      console.log('  Opened, inspected, shared and closed',project.name);
    }
  } finally { await p.close(); }
}

async function touchDemos({page,host}) {
  const p = await page({width:375,height:812,theme:'light',href:'#projects'});
  try {
    for (const project of projects.filter(row=>row.demo)) {
      await p.tap('[data-pick="'+project.id+'"]');
      await p.tap('.feature-links .text-link');
      await p.waitForURL(host+'#project/'+project.id+'/demo');
      await tryDemo(p,project);
      if (project.id==='agrisense') {
        const screen=p.locator('.case-media .screen-area');
        await screen.scrollIntoViewIfNeeded();
        const box=await screen.boundingBox();
        const cdp=await p.context().newCDPSession(p);
        for (const [type,fraction] of [['touchStart',.78],['touchMove',.58],['touchMove',.22],['touchEnd',0]]) {
          await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:fraction?[{x:box.x+box.width*fraction,y:box.y+box.height*.5}]:[]});
        }
        await cdp.detach();
        await p.waitForFunction(src=>document.querySelector('.case-media img').getAttribute('src')===src,project.media[1].src);
        await p.locator('.case-media img').evaluate(img=>img.decode());
        // Let Chromium finish the synthetic fling before sending a new gesture.
        await p.waitForTimeout(400);
        await hidden(p,'#gallery');
      }
      await p.tap('.case-back');
      await p.waitForURL(host+'#projects');
    }
  } finally { await p.close(); }
}

export default async function projectCases(run) {
  await allProjects(run);
  await touchDemos(run);
}
