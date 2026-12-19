import assert from 'node:assert/strict';
import { widths, visible, hidden, tick, enter, focused, getText, inBounds } from './harness.js';
import { projects } from '../data/projects.js';

// Portable smoke checks, including narrow landscape and CSS breakpoints.
export default async function compatibility({page,host}) {
  const compact=[[360,720],[380,675],[411,900],[480,960],[580,920],[620,880],[740,900]];
  const wide=[[741,980],[800,920],[801,860],[900,780],[901,790],[1100,800],[1121,820],[1220,880],[1536,865],[2560,1250]];
  const landscape=[[568,320],[667,375],[740,390],[812,375],[844,390],[932,430]];
  const errors=[];
  for (const mobile of [true,false]) {
    const p=await page({width:mobile?390:1440,height:mobile?844:900,theme:mobile?'light':'dark'});
    try {
      const sweep=widths.filter(([w])=>(w<=768)===mobile).concat(mobile?[...compact,...landscape]:wide);
      for (const [width,height] of sweep) {
        await p.setViewportSize({width,height});
        // WebKit defers text reflow on rapid orientation changes. Keep the
        // viewport still through its resize debounce before checking the result.
        if (process.env.TEST_ENGINE === 'webkit') await p.waitForTimeout(400);
        await p.waitForFunction(([w,h]) => {
          const probe = document.createElement('i');
          probe.style.cssText = 'position:fixed;top:0;left:0;visibility:hidden;width:100vw;height:100svh';
          document.body.append(probe);
          const match = probe.offsetWidth === w && probe.offsetHeight === h;
          probe.remove();
          return match && innerWidth === w && innerHeight === h;
        }, [width,height]);
        await tick(p);
        try {
          await inBounds(p,width+'×'+height);
          const clipped=await p.evaluate(()=>{
            const truncated = [...document.querySelectorAll('.name-line,.hero-copy,.hero-actions,.topline,.hero-meta')].find(el=>
              el.scrollWidth-el.clientWidth>2 || el.getBoundingClientRect().right > innerWidth+1 ||
              el.classList.contains('name-line') && el.clientWidth > el.parentNode.clientWidth + 1);
            return truncated && [truncated.className,truncated.clientWidth,truncated.scrollWidth,truncated.parentNode.clientWidth,getComputedStyle(truncated).fontSize];
          });
          if(clipped) errors.push(width+'×'+height+' clipped '+clipped);
        } catch (err) { errors.push(err.message.split('\n')[0]); }
      }
      console.log('  Swept',sweep.length,'sizes for',mobile?'touch input':'pointer input');
      await p.setViewportSize(mobile?{width:390,height:844}:{width:1440,height:900});
      await p.click('.hero-actions .primary');
      await p.waitForURL(host+'#projects');
      for (const row of projects) {
        await p.click('[data-pick="'+row.id+'"]');
        await p.click('.feature-links .primary');
        await visible(p,'#case-study');
        assert.equal(await getText(p,'#case-name'),row.name);
        await inBounds(p,row.id);
        await p.locator('.case-media img').evaluate(img=>img.decode());
        if (row.demo) {
          await p.click('[data-try]');
          await focused(p,'#project-demo');
          if (row.id==='agrisense') {
            await p.locator('#sim-moisture').press('End');
            await visible(p,'.pump:not(.on)');
          }
        }
        await p.click('.case-back');
        await p.waitForURL(host+'#projects');
        await hidden(p,'#case-study');
      }
      await p.click('.key-button');
      await enter(p,'#palette-query','terminal');
      await focused(p,'#term-input');
      await enter(p,'#term-input','education');
      assert.match(await getText(p,'.term-log'),/CGPA 8.2/);
      await enter(p,'#term-input','jarvis');
      await focused(p,'#assistant input');
      await enter(p,'#assistant input','Tell me about AutoGenesis');
      await visible(p,'.reply a[href="#project/autogenesis"]');
      await inBounds(p,'JARVIS');
      await p.click('.clear-chat');
      await p.keyboard.press('Escape');
      await hidden(p,'#assistant');
      await p.click('.recruit-link');
      await visible(p,'#overview');
      await inBounds(p,'recruiter');
      await p.click('[data-exit]');
      await visible(p,'#home');
    } finally { await p.close(); }
  }
  assert.deepEqual(errors,[]);
}
