import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { chromium, firefox, webkit } from 'playwright-core';
import assert from 'node:assert/strict';
import { profile } from '../data/profile.js';

export const widths = [[320,568],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1440,900],[1920,1080]];
export const tick = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
export const listed = (p, selector, attr) => p.locator(selector).evaluateAll((nodes,key) => nodes.map(n=>n.getAttribute(key)),attr);
export const getText = (p, s) => p.locator(s).innerText();
export const visible = (p, s) => p.locator(s).waitFor({state:'visible'});
export const hidden = (p, s) => p.locator(s).waitFor({state:'hidden'});
export const enter = (p, s, text) => p.locator(s).fill(text).then(()=>p.locator(s).press('Enter'));
export const focused = (p, s) => p.waitForFunction(sel => document.activeElement?.matches(sel),s);
export const checkLink = async (p, selector, href) => assert.equal(await p.getAttribute(selector,'href'), href, selector);

export async function inBounds(p, label = '') {
  const error = await p.evaluate(() => {
    const boxes = [document.documentElement,...document.querySelectorAll('dialog[open]')];
    const wide = boxes.find(box => box.scrollWidth - box.clientWidth > 1);
    if (wide) return [wide.id || 'page',wide.scrollWidth,wide.clientWidth];
    const overlapping = (first,second) => {
      const a = document.querySelector(first), b = document.querySelector(second);
      if (!a?.offsetWidth || !b?.offsetWidth) return false;
      const box = a.getBoundingClientRect(), other = b.getBoundingClientRect();
      return box.left < other.right && box.right > other.left && box.top < other.bottom && box.bottom > other.top;
    };
    const collision = [['#dock','#assistant-button'],['.recruit-link','.brand'],['.hero-copy','#sculpture'],
      ['#projects h2','.prev-next'],['#skills h2','.view-toggle']].find(pair=>overlapping(...pair));
    return collision || null;
  });
  assert.equal(error, null, label+' layout '+JSON.stringify(error));
}

export async function fixtures(route) {
  const isRepos = route.request().url().includes('/repos?');
  const repos = ['AgriSense','AssessFlow','CleanOS','BugBridge'].map((name,i)=>({
    owner: { login:profile.github }, name, private:false, visibility:'public', fork:false,
    language:['Java','TypeScript','TypeScript','JavaScript'][i], stargazers_count:i, forks_count:0,
  }));
  const events = repos.map(({name},i)=>({
    public:true, type:'PushEvent', repo:{name:profile.github+'/'+name},
    created_at:new Date(Date.now()-i*86400000).toISOString(),
  }));
  await route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:isRepos?repos:events});
}

export async function launch() {
  const server = spawn(process.execPath,['tools/serve.js','--dist'],{
    env: {...process.env, PORT:'0'}, windowsHide:true, stdio:['ignore','pipe','inherit'],
  });
  let browser;
  const close = async () => { try { await browser?.close(); } finally { server.kill(); } };
  try {
    const [data] = await once(server.stdout, 'data', {signal:AbortSignal.timeout(15000)});
    const host = String(data).match(/http:\/\/127\.0\.0\.1:\d+/)[0] + '/';
    const engine = process.env.TEST_ENGINE || 'chromium';
    const driver = { chromium, firefox, webkit }[engine];
    if (!driver) throw Error('Unknown TEST_ENGINE');
    browser = await driver.launch(engine === 'chromium' ? {
      ...(process.env.CHROME_EXECUTABLE ? {executablePath:process.env.CHROME_EXECUTABLE} : {channel:process.env.CHROME_CHANNEL || 'chrome'}), headless:true,
      args:['--enable-unsafe-swiftshader','--force-color-profile=srgb'],
    } : { headless:true });
    console.log('Testing the static export on', engine, browser.version());
    const errors = [];
    async function page({width=1440,height=900,theme='dark',mode='reduce',api=fixtures,setup,href='#home',intro=false,settings={},waitUntil='load'}={}) {
      const touch = width <= 768;
      const p = await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch && engine!=='firefox',
        reducedMotion:mode, ...settings});
      p.setDefaultTimeout(5500);
      p.on('pageerror', err => errors.push(err.stack || err.message));
      p.on('console', msg => {
        if (msg.type()==='error' && !msg.location().url.startsWith('https://api.github.com/')) errors.push(msg.text());
      });
      p.on('response', res => {
        if (res.url().startsWith(host) && res.status() >= 400) errors.push(res.status()+' '+res.url());
      });
      p.on('requestfailed', req => {
        // With JavaScript intentionally disabled Chrome blocks the modulepreloads.
        if (settings.javaScriptEnabled===false && req.failure()?.errorText==='csp' && req.url().endsWith('.js')) return;
        if (req.url().startsWith(host) && req.failure()?.errorText !== 'net::ERR_ABORTED') errors.push(req.url()+' '+req.failure()?.errorText);
      });
      // Verify clipboard payloads without replacing the user's clipboard.
      await p.addInitScript(() => {
        let stored;
        Object.defineProperty(navigator, 'clipboard', { configurable:true, value:{
          writeText:async text => {stored=text;},readText:async () => stored,
        }});
      });
      if (api) await p.route('https://api.github.com/**',api);
      if (theme === 'light') await p.addInitScript(()=>localStorage.setItem('sc:theme','light'));
      if (setup) await setup(p);
      // The skip control can be used before fonts and offscreen projects load.
      if (intro) {
        await p.goto(host + href, { waitUntil:'commit' });
        await visible(p,'.opening .skip-intro');
        return p;
      }
      await p.goto(host + href, {waitUntil});
      if (settings.javaScriptEnabled !== false) {
        await visible(p, href.includes('mode=recruiter') ? '#overview' : '#feature-title');
        await p.evaluate(() => document.fonts.ready);
        await tick(p);
      }
      return p;
    }
    return {host, page, close, errors};
  } catch (error) { await close(); throw error; }
}
