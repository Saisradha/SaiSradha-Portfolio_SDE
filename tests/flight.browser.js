import assert from 'node:assert/strict';

async function verifyHomePortrait(page) {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const p = await page({ width, height, mode: 'reduce' });
    try {
      const portrait = p.locator('#flight-portrait');
      await portrait.waitFor({ state: 'visible' });
      await p.waitForFunction(() => {
        const img = document.querySelector('#flight-portrait');
        return img.complete && img.naturalWidth > 0;
      });
      assert.equal(await portrait.getAttribute('alt'), 'Portrait of SaiSradha Chennuri');
      await p.locator('.stops [aria-label="AutoGenesis"]').click();
      await p.waitForFunction(() => document.querySelector('#film').dataset.chapter === '1');
      assert.equal(await portrait.isVisible(), false, 'opening portrait should not cover a project');
      await p.locator('.stops [aria-label="Introduction"]').click();
      await portrait.waitFor({ state: 'visible' });
    } finally { await p.close(); }
  }
}

export default async ({page}) => {
  await verifyHomePortrait(page);
  for (const [width,height] of [[1440,900],[390,844]]) {
    const p=await page({width,height,theme:'light',mode:'reduce'});
    const chapter=i=>p.waitForFunction(n=>document.querySelector('#film').dataset.chapter===String(n),i);
    await p.locator('.stops [aria-label="AutoGenesis"]').click();
    await chapter(1);
    assert.equal(await p.locator('#caption h2').textContent(),'AutoGenesis');
    assert.equal(await p.locator('#caption a').getAttribute('href'),'#project/autogenesis');
    await p.locator('#caption a').click();
    await p.waitForURL('**/#project/autogenesis');
    assert.equal(await p.locator('a[href*="github.com/Saisradha/AutoGenesis" i]').count(),0);
    await p.goto((await p.url()).split('#')[0]+'#home');
    await p.locator('.stops [aria-label="TrailTab"]').click();
    await chapter(3);
    assert.equal(await p.locator('.stops [aria-current="step"]').getAttribute('aria-label'),'TrailTab');
    assert.equal(await p.locator('#caption h2').textContent(),'TrailTab');
    assert.equal(await p.locator('#caption a').getAttribute('href'),'#project/trailtab');
    assert.equal(await p.locator('#caption').getAttribute('inert'),null);
    assert.equal(await p.locator('.flight-orbit').isVisible(),false,'reduced motion hides decorative orbits');
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    await p.locator('#caption a').click();
    await p.waitForURL('**/#project/trailtab');
    await p.close();
  }
  const fallback=await page({width:390,height:844,setup:p=>p.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(kind,...args) {
      return kind==='webgl2' ? null : get.call(this,kind,...args);
    };
  })});
  await fallback.locator('.stops [aria-label="CleanOS"]').click();
  await fallback.waitForFunction(()=>document.querySelector('#film').dataset.chapter==='4');
  assert.equal(await fallback.locator('#flight').getAttribute('data-renderer'),'still');
  assert.match(await fallback.locator('#flight').evaluate(c=>c.style.backgroundImage),/cleanos\.webp/);
  await fallback.close();
  const p=await page({href:'?mode=recruiter'});
  assert.equal(await p.locator('#overview').isVisible(),true);
  assert.equal(await p.locator('#overview a[href^="tel:"]').count(),0);
  assert.equal(await p.locator('#overview a[href*="linkedin.com"]').count(),1);
  await p.close();
};
