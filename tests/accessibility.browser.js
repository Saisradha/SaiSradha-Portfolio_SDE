import assert from 'node:assert/strict';
import axe from 'axe-core';
import { visible, hidden, tick } from './harness.js';

export default async function accessibility({ page, host }) {
  const findings = new Map();
  let runs = 0;
  for (const [width,height,theme] of [[1366,768,'dark'],[390,844,'light'],[1366,768,'light'],[320,568,'dark']]) {
    const p = await page({width,height,theme,href:'#github'});
    try {
      await visible(p,'.git-overview');
      await p.evaluate(axe.source);
      async function check(label) {
        await tick(p);
        const issues = await p.evaluate(async()=> {
          const result = await window.axe.run(document,{
            runOnly: {type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},
          });
          return result.violations.map(v=>[v.id,v.nodes.map(n=>[n.target.join(' '),n.failureSummary])]);
        });
        runs++;
        for (const [id,nodes] of issues) {
          const key = id+' '+theme+' '+label;
          if (!findings.has(key)) findings.set(key,[width,nodes.length,...nodes.slice(0,3)]);
        }
      }
      await check('portfolio');
      await p.click('.recruit-link');
      await check('recruiter');
      await p.click('[data-exit]');
      for (const [shortcut,dialog] of [['.key-button','palette'],['#assistant-button','assistant'],['.contact-actions button','terminal'],['[data-credential="0"]','credential']]) {
        await p.click(shortcut);
        await visible(p,'#'+dialog);
        await check(dialog);
        await p.keyboard.press('Escape');
        await hidden(p,'#'+dialog);
      }
      if (width<=390) {
        await p.locator('.dock-menu').focus();
        await p.click('.dock-menu');
        await check('mobile menu');
        await p.keyboard.press('Escape');
      }
      for (const id of ['autogenesis','assessflow','agrisense','trailtab']) {
        await p.goto(host+'#project/'+id+'/demo');
        await visible(p,'#project-demo');
        await check(id);
        if (id==='agrisense') {
          await p.click('.case-media .screen-area');
          await check('gallery');
          await p.keyboard.press('Escape');
        }
        await p.keyboard.press('Escape');
        await p.waitForURL(host+'#projects');
      }
      console.log('  axe '+axe.version,width,theme);
    } finally { await p.close(); }
  }
  console.log('  Completed',runs,'WCAG A/AA scans');
  if (findings.size) console.error(JSON.stringify(Object.fromEntries(findings),null,1));
  assert.equal(findings.size,0);
}
