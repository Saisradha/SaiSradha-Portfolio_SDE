import assert from 'node:assert/strict';
import { profile } from '../data/profile.js';
import { tick, visible, hidden, getText, fixtures, focused } from './harness.js';

async function offline({page}) {
  const key = 'sc:public-v2:'+profile.github;
  let calls=0, result='unavailable';
  const p=await page({href:'#github',api:async route=>{
    calls++;
    if (result==='ok') return fixtures(route);
    if (result==='malformed') return route.fulfill({json:{message:'No array'}});
    return route.fulfill({status:result==='limited'?429:503,headers:{'Retry-After':'180'},json:{}});
  }});
  try {
    await visible(p,'[data-retry]');
    assert.equal(calls,1);
    result='malformed';
    await p.click('[data-retry]');
    await visible(p,'[data-retry]');
    assert.equal(calls,2);
    result='ok';
    await p.click('[data-retry]');
    await visible(p,'.git-overview');
    assert.equal(calls,4);
    await visible(p,'.event-bars');
    const recent = await getText(p,'.event-count');
    await p.locator('.event-chart input').press('Home');
    assert.notEqual(await getText(p,'.event-count'),recent);
    assert.equal(await p.getAttribute('.event-chart input','aria-valuetext'),await getText(p,'.event-count'));
    await p.locator('.event-chart input').press('End');
    assert.equal(await getText(p,'.event-count'),recent);
    assert.equal(await p.locator('.featured-repo').count(),4);
    await p.reload();
    await visible(p,'.git-overview');
    assert.equal(calls,4,'Warm cache should avoid fetching');
    await p.evaluate(key=>{
      const snap=JSON.parse(localStorage.getItem(key));
      snap.at-=40*60_000;
      localStorage.setItem(key,JSON.stringify(snap));
    },key);
    result='limited';
    await p.reload();
    await visible(p,'.git-offline');
    await visible(p,'.git-overview');
    assert.match(await getText(p,'.git-offline'),/limit.*last saved/);
    assert.equal(calls,5);
    await p.reload();
    await visible(p,'.git-offline');
    assert.equal(calls,5,'Should honour the stored rate limit');
    await p.evaluate(key=>localStorage.removeItem(key),key);
    await p.reload();
    await visible(p,'.git-offline');
    await hidden(p,'.git-overview');
    await hidden(p,'[data-retry]');
    assert.equal(calls,5);
  } finally { await p.close(); }
}

async function noStorageOrWebGL({page,host}) {
  const p=await page({setup:p=>p.addInitScript(()=>{
    delete window.WebGL2RenderingContext;
    for (const key of ['localStorage','sessionStorage']) {
      Object.defineProperty(window,key,{get(){throw new Error('Blocked storage');}});
    }
  })});
  try {
    await visible(p,'#sculpture[role="img"]');
    assert.equal(await p.getAttribute('#sculpture','tabindex'), null);
    await p.click('.dock-theme');
    await p.waitForFunction(()=>document.querySelector('.poster').currentSrc.includes('light'));
    await p.locator('.poster').evaluate(img=>img.decode());
    await p.click('.hero-actions .primary');
    await p.click('.feature-links .primary');
    await visible(p,'#case-study');
    await p.keyboard.press('Escape');
    await p.waitForURL(host+'#projects');
    await p.keyboard.press('Control+k');
    await focused(p,'#palette-query');
    await p.fill('#palette-query','JARVIS');
    await p.keyboard.press('Enter');
    await focused(p,'#assistant input');
  } finally { await p.close(); }
}

async function noScripts({page}) {
  const p=await page({settings:{javaScriptEnabled:false}});
  try {
    await visible(p,'#hero-name');
    await p.click('.hero-actions .primary');
    await visible(p,'#projects article:first-of-type');
    assert.equal(await p.locator('#projects article').count(),7);
    await visible(p,'#contact .email-row [href^="mailto:"]');
    await hidden(p,'#intro');
  } finally { await p.close(); }
}

async function openingAndMotion({page,host}) {
  const p=await page({mode:'no-preference',width:390,height:844,href:'',intro:true});
  const ready = async () => {
    await hidden(p,'#intro');
    for (const selector of ['.key-button','.top-contact','#sculpture','#dock','#assistant-button']) {
      assert.ok(await p.isVisible(selector),selector+' should be available as soon as the intro ends');
    }
  };
  try {
    await visible(p,'.opening #intro');
    await p.tap('.skip-intro');
    await ready();
    assert.equal(p.url(),host,'Skipping the intro should leave the page in place');
    await p.reload();
    await hidden(p,'#intro');
    await p.evaluate(()=>sessionStorage.removeItem('sc:intro'));
    await p.reload();
    await visible(p,'#intro');
    await p.keyboard.press('Escape');
    await ready();
    await p.evaluate(()=>sessionStorage.removeItem('sc:intro'));
    await p.reload();
    await ready();
    assert.ok((await p.evaluate(()=>performance.now()))<2400,'Intro should finish within 2 seconds of the boot script');
    await p.waitForFunction(()=>document.getElementById('role-text').textContent==='AI & ML Developer');
    await p.click('footer [data-action="motion"]');
    assert.equal(await p.getAttribute('html','data-motion'),'reduced');
    await p.reload();
    assert.equal(await p.getAttribute('html','data-motion'),'reduced');
    await p.click('footer [data-action="motion"]');
    assert.equal(await p.getAttribute('html','data-motion'),'full');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForSelector('html[data-motion="reduced"]');
  } finally { await p.close(); }
}

async function webgl({page,host}) {
  const p=await page({mode:'no-preference'});
  try {
    await visible(p,'#sculpture.is-live');
    const canvas=p.locator('#sculpture canvas');
    assert.ok(await canvas.evaluate(n=>n.width>400 && n.width<=960));
    await p.focus('#sculpture');
    for (const key of ['ArrowLeft','ArrowUp','Enter','Home']) await p.keyboard.press(key);
    const box=await canvas.boundingBox();
    await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await p.mouse.down();
    await p.mouse.move(box.x+box.width*.72,box.y+box.height*.42,{steps:5});
    await p.mouse.up();
    await tick(p);
    await p.goto(host+'#project/autogenesis/demo');
    await p.click('[data-run]');
    await visible(p,'[data-agent="1"][aria-pressed="true"]');
    await p.click('[data-run]');
    assert.match(await getText(p,'[data-run]'),/Continue/);
    await p.click('[data-agent="5"]');
    await p.click('[data-run]');
    assert.match(await getText(p,'[data-run]'),/Pause/);
    await p.click('[data-reset]');
    await p.keyboard.press('Escape');
    await p.waitForURL(host+'#projects');
  } finally { await p.close(); }
  const q=await page({width:390,height:844,mode:'no-preference'});
  try {
    assert.equal(await q.locator('#sculpture.is-live').count(),0);
    await q.tap('#sculpture');
    await visible(q,'#sculpture.is-live');
    assert.ok(await q.locator('#sculpture canvas').evaluate(el=>el.width>10 && el.width<=530));
  } finally { await q.close(); }
}

async function workerFallback({page}) {
  // Some WebGL2 browsers can only draw on the page, not in a worker.
  const p=await page({mode:'no-preference',setup:p=>p.addInitScript(()=>{
    Object.defineProperty(window,'Worker',{configurable:true,value:undefined});
  })});
  try {
    await visible(p,'#sculpture.is-live');
    await p.setViewportSize({width:1024,height:768});
    await tick(p);
    const canvas=p.locator('#sculpture canvas');
    assert.ok(await canvas.evaluate(c=>c.width>300 && c.width<750 && !!c.getContext('webgl2')));
    await p.focus('#sculpture');
    await p.keyboard.press('Enter');
    await visible(p,'#sculpture.is-live');
  } finally { await p.close(); }
}

export default async function fallbacks(run) {
  for (const test of [offline,noStorageOrWebGL,noScripts,openingAndMotion,webgl,workerFallback]) {
    await test(run);
    console.log('  Checked',test.name);
  }
}
