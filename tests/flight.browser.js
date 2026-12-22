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

// These checks exercise the loaded-art fallback.
async function waitForProjectArt(page) {
  await page.waitForFunction(() => Boolean(document.querySelector('#flight').dataset.renderer));
  await page.evaluate(async () => {
    const files = ['autogenesis', 'assessflow', 'trailtab', 'cleanos'];
    await Promise.all(files.map(async name => {
      const img = new Image();
      img.src = 'assets/projects/' + name + '.webp';
      await img.decode();
    }));
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function verifyOpeningScene(page) {
  const p = await page({ width: 1440, height: 900, mode: 'reduce' });
  try {
    const webGLAvailable = await p.evaluate(() => {
      const context = document.createElement('canvas').getContext('webgl2', { alpha: true, antialias: true });
      if (!context) return false;
      context.getExtension('WEBGL_lose_context')?.loseContext();
      return true;
    });
    await p.waitForFunction(() => Boolean(document.querySelector('#flight').dataset.renderer));
    assert.equal(await p.locator('#flight').getAttribute('data-renderer'), webGLAvailable ? 'webgl' : 'still');
    assert.equal(await p.locator('#flight').getAttribute('aria-hidden'), 'true');
  } finally { await p.close(); }

  const fallback = await page({ width: 390, height: 844, mode: 'reduce', setup: p => p.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : getContext.call(this, kind, ...args);
    };
  }) });
  try {
    await fallback.waitForFunction(() => {
      const canvas = document.querySelector('#flight');
      return canvas.dataset.renderer === 'still' && canvas.classList.contains('still-intro') &&
        canvas.style.backgroundImage.includes('assets/icons/sc.svg');
    });
    await waitForProjectArt(fallback);
    await fallback.locator('.stops [aria-label="AutoGenesis"]').click();
    await fallback.waitForFunction(() => {
      const canvas = document.querySelector('#flight');
      return document.querySelector('#film').dataset.chapter === '1' &&
        !canvas.classList.contains('still-intro') && canvas.style.backgroundImage.includes('autogenesis.webp');
    });
    await fallback.locator('.stops [aria-label="Introduction"]').click();
    await fallback.waitForFunction(() => document.querySelector('#flight').classList.contains('still-intro'));
  } finally { await fallback.close(); }
}

async function verifySlowArtFallback(page) {
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  let intercepted = false;
  const p = await page({ width: 390, height: 844, mode: 'reduce', waitUntil: 'domcontentloaded', setup: async p => {
    await p.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        return kind === 'webgl2' ? null : get.call(this, kind, ...args);
      };
    });
    await p.route('**/assets/projects/autogenesis.webp', async route => {
      intercepted = true;
      await pending;
      await route.continue();
    });
  } });
  try {
    await p.waitForFunction(() => document.querySelector('#flight').dataset.renderer === 'still');
    assert.ok(intercepted, 'project image must still be loading');
    await p.locator('.stops [aria-label="AutoGenesis"]').click();
    await p.waitForFunction(() => {
      const canvas = document.querySelector('#flight');
      return document.querySelector('#film').dataset.chapter === '1' &&
        !canvas.classList.contains('still-intro') && canvas.style.backgroundImage.includes('autogenesis.webp');
    });
    await p.locator('.stops [aria-label="CleanOS"]').click();
    await p.waitForFunction(() => document.querySelector('#film').dataset.chapter === '4' &&
      document.querySelector('#flight').style.backgroundImage.includes('cleanos.webp'));
    release();
    await waitForProjectArt(p);
    assert.match(await p.locator('#flight').evaluate(c => c.style.backgroundImage), /cleanos\.webp/,
      'a late image must not replace the selected project');
  } finally {
    release();
    await p.close();
  }
}

async function verifyAlternatingLayout(page) {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const p = await page({ width, height, mode: 'reduce', setup: p => p.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        return kind === 'webgl2' ? null : getContext.call(this, kind, ...args);
      };
    }) });
    try {
      await waitForProjectArt(p);
      const names = ['AutoGenesis', 'AssessFlow', 'TrailTab', 'CleanOS'];
      for (const [i, name] of names.entries()) {
        await p.locator('.stops').getByRole('button', { name, exact: true }).click();
        await p.waitForFunction(n => Number(document.querySelector('#film').dataset.chapter) === n, i + 1);
        const { copy, screen } = await p.evaluate(() => ({
          copy: document.querySelector('#caption').getBoundingClientRect().toJSON(),
          screen: document.querySelector('#flight').getBoundingClientRect().toJSON(),
        }));
        if (width > height) {
          assert.ok(i % 2 === 0 ? copy.right <= screen.left : screen.right <= copy.left,
            name + ': screenshot and text should be on opposite sides');
        } else {
          assert.ok(Math.abs(copy.x + copy.width / 2 - width / 2) <= 2, name + ': mobile copy stays centered');
          assert.ok(copy.bottom <= screen.top + 1, name + ': screenshot stays below the mobile copy');
        }
      }
    } finally { await p.close(); }
  }
}

export default async ({page}) => {
  await verifyAlternatingLayout(page);
  await verifyOpeningScene(page);
  await verifySlowArtFallback(page);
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
  await waitForProjectArt(fallback);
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
