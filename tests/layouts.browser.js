import assert from 'node:assert/strict';
import { widths, inBounds, tick, visible, hidden } from './harness.js';
import { projects } from '../data/projects.js';

export default async function layouts({ page, host }) {
  const failures = [];
  for (const [width,height] of widths) {
    const p=await page({width,height});
    try {
      for (const theme of ['dark','light']) {
        if (theme==='light') await p.click('.dock-theme');
        assert.equal(await p.getAttribute('html','data-theme'),theme);
        await p.waitForFunction(() => document.querySelector('.poster').complete && document.querySelector('.poster').naturalWidth > 0);
        const src=await p.locator('.poster').evaluate(el=>el.currentSrc);
        assert.equal(src.includes('light'),theme==='light');
        assert.equal(src.includes('-512'),width<=880);
        await inBounds(p,width+' '+theme);
        for (const project of projects.filter(row=>row.demo)) {
          await p.goto(host+'#project/'+project.id+'/demo');
          await visible(p, '#project-demo');
          await tick(p);
          await inBounds(p,width+' '+theme+' '+project.id);
          await p.keyboard.press('Escape');
          await hidden(p,'#case-study');
          await p.waitForURL(host+'#projects');
        }
        await p.click('.brand');
        await p.click('.recruit-link');
        await visible(p,'#overview');
        await inBounds(p,width+' '+theme+' overview');
        await p.click('[data-exit]');
        await visible(p,'#home');
      }
      console.log('  Checked',width+'×'+height,'both themes, four demo layouts and Recruiter Mode');
    } catch (e) { failures.push([width,e.message.slice(0,450)]); }
    finally { await p.close(); }
  }
  assert.deepEqual(failures,[]);
}
