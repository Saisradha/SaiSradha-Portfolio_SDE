import assert from 'node:assert/strict';
import { profile, links, sections } from '../data/profile.js';
import { projects } from '../data/projects.js';
import { skills } from '../data/skills.js';
import { suggestions, localAnswer } from '../scripts/knowledge.js';
import { visible, hidden, focused, tick, enter, checkLink, listed, getText, inBounds } from './harness.js';

async function palette({page,host}) {
  const p=await page();
  const open = async (shortcut='Control+k') => {
    await p.keyboard.press(shortcut);
    await focused(p,'#palette-query');
  };
  const command = async (name) => {
    await open();
    await p.click('[data-command="'+name+'"]');
    await hidden(p,'#palette');
  };
  try {
    await p.click('.key-button');
    await focused(p,'#palette-query');
    await p.keyboard.press('ArrowDown');
    await focused(p,'#palette-query');
    assert.equal(await p.getAttribute('#palette-query','aria-activedescendant'),'cmd-1');
    await p.keyboard.press('ArrowUp');
    assert.equal(await p.getAttribute('#palette-query','aria-activedescendant'),'cmd-0');
    await p.fill('#palette-query','zzqqzz');
    await visible(p,'.empty-search');
    await p.keyboard.press('Enter');
    await visible(p,'#palette');
    await p.click('.palette-search button');
    await focused(p,'.key-button');
    await open('Meta+k');
    await checkLink(p,'[data-command="resume"]',links.resume);
    await checkLink(p,'[data-command="social-github"]',links.github);
    await checkLink(p,'[data-command="social-linkedin"]',links.linkedin);
    for(const row of sections) await checkLink(p,'[data-command="'+row.id+'"]','#'+row.id);
    for(const row of projects) await checkLink(p,'[data-command="project-'+row.id+'"]','#project/'+row.id);
    assert.equal(await p.locator('[data-command^="tech-"]').count(),skills.length);
    await p.fill('#palette-query','agsns');
    assert.equal(await p.getAttribute('[role="option"][aria-selected="true"]','data-command'),'project-agrisense');
    await p.keyboard.press('Enter');
    await visible(p,'#case-study');
    assert.equal(await getText(p,'#case-name'),'AgriSense AI');
    await p.keyboard.press('Escape');
    await p.waitForURL(host+'#home');
    await open();
    assert.equal(await getText(p,'#cmd-0 small'),'Recent');
    await enter(p,'#palette-query','Firebase');
    await p.waitForURL(host+'#skills');
    assert.equal(await getText(p,'#tech-details h3'),'Firebase');
    await command('theme');
    assert.equal(await p.getAttribute('html','data-theme'),'light');
    await command('email');
    assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),profile.email);
    await command('motion');
    assert.match(await getText(p,'#toast'),/system settings/);
    await command('terminal');
    await focused(p,'#term-input');
    await open();
    await p.keyboard.press('Control+k');
    await focused(p,'#term-input');
    await p.keyboard.press('Escape');
    await command('assistant');
    await focused(p,'#assistant input');
    await p.keyboard.press('Escape');
    await command('recruiter');
    await visible(p,'#overview');
    await command('education');
    await visible(p,'#education');
    await p.waitForURL(host+'#education');
  } finally { await p.close(); }
}

async function appleShortcuts({page,host}) {
  // Changing the shortcut alone won't exercise the platform-specific startup path.
  for (const [platform,width,height] of [['MacIntel',1440,900],['iPhone',390,844],['iPad',768,1024]]) {
    const p=await page({width,height,setup:p=>p.addInitScript(platform=>{
      Object.defineProperty(navigator,'platform',{configurable:true,value:platform});
    },platform)});
    try {
      assert.equal(await p.textContent('[data-modifier]'),'⌘');
      if (platform==='MacIntel') await p.keyboard.press('Meta+k');
      else await p.tap('.key-button');
      await focused(p,'#palette-query');
      await enter(p,'#palette-query','TrailTab');
      await p.waitForURL(host+'#project/trailtab');
      await visible(p,'#case-study');
      await p.click('[data-try]');
      await visible(p,'.ledger');
    } finally { await p.close(); }
  }
}

async function jarvis({page,host}) {
  const p=await page({width:390,height:844});
  const ask=(text)=>enter(p,'#assistant input',text);
  try {
    await p.tap('#assistant-button');
    await focused(p,'#assistant input');
    assert.ok(await p.isDisabled('.clear-chat'));
    for (const [i,question] of suggestions.entries()) {
      const chip=p.locator('.prompts button').nth(i);
      assert.equal(await chip.innerText(),question);
      await chip.tap();
      const answer=localAnswer(question);
      assert.equal(await p.locator('.reply p').last().innerText(),answer.text);
      assert.deepEqual(await listed(p,'.reply a','href'),answer.cards.map(card=>card.href));
      await p.tap('.clear-chat');
      assert.equal(await p.locator('.message').count(),0);
    }
    await ask('  ');
    assert.ok(await p.isDisabled('#assistant [type="submit"]'));
    await ask('<em>something unknown</em>');
    assert.equal(await p.locator('.question em').count(),0);
    assert.match(await getText(p,'.reply p'),/couldn’t/);
    await p.fill('#assistant input','My technology interests include Python');
    await p.tap('#assistant [type="submit"]');
    assert.equal(await p.locator('.reply').count(),2);
    await ask('Tell me about the TrailTab workflow');
    await inBounds(p,'JARVIS replies');
    await p.tap('.reply a[href="#project/trailtab/demo"]');
    await visible(p,'.ledger');
    await hidden(p,'#assistant');
    await p.keyboard.press('Escape');
    await p.waitForURL(host+'#home');
    await p.tap('#assistant-button');
    await p.tap('.clear-chat');
    await ask('Who is SaiSradha?');
    await p.tap('.reply a[href="#about"]');
    await p.waitForURL(host+'#about');
    await p.focus('#assistant-button');
    await p.tap('#assistant-button');
    await p.tap('[aria-label="Close JARVIS"]');
    await hidden(p,'#assistant');
  } finally { await p.close(); }
}

async function terminal({page,host}) {
  const p=await page();
  const run=(text)=>enter(p,'#term-input',text);
  const open=async()=>{
    await p.focus('.dock-terminal');
    await p.click('.dock-terminal');
    await focused(p,'#term-input');
  };
  try {
    await open();
    await p.fill('#term-input','who');
    await p.keyboard.press('Tab');
    assert.equal(await p.inputValue('#term-input'),'whoami');
    await p.click('.term-entry button');
    assert.match(await getText(p,'.term-log'),/SaiSradha Chennuri/);
    await p.fill('#term-input','draft');
    await p.keyboard.press('ArrowUp');
    assert.equal(await p.inputValue('#term-input'),'whoami');
    await p.keyboard.press('ArrowDown');
    assert.equal(await p.inputValue('#term-input'),'draft');
    await p.fill('#term-input','th');
    await p.keyboard.press('Tab');
    assert.equal(await p.inputValue('#term-input'),'theme dark');
    await p.keyboard.press('Tab');
    assert.equal(await p.inputValue('#term-input'),'theme light');
    await p.keyboard.press('Enter');
    assert.equal(await p.getAttribute('html','data-theme'),'light');
    await run('theme dark');
    assert.equal(await p.getAttribute('html','data-theme'),'dark');
    const before=await p.locator('.term-row').count();
    await run('   ');
    assert.equal(await p.locator('.term-row').count(),before);
    await run('test <strong>hello</strong>');
    assert.equal(await p.locator('.term-row strong').count(),0);
    assert.match(await getText(p,'.term-log'),/Unknown command/);
    await run('clear');
    assert.ok(await p.isDisabled('[data-copy-output]'));
    for(const [cmd,response] of Object.entries({
      help:/Portfolio commands/,whoami:/Chennuri/,about:/Android Developer/,skills:/FastAPI/,
      projects:/CleanOS/,experience:/Hitachi Energy/,education:/CGPA 8.2/,certifications:/Oracle/,
      contact:/Contact options/,email:/@gmail.com/,github:/github.com\/Saisradha/,linkedin:/linkedin.com/,
      resume:/Resume/,hire:/Recruiter Mode/,date:/\d{4}/,
    })){
      await run(cmd);
      assert.match(await p.locator('.term-row').last().innerText(),response,cmd);
    }
    await p.click('[data-copy-output]');
    assert.match(await p.evaluate(()=>navigator.clipboard.readText()),/Hitachi Energy/);
    await p.click('[data-window="maximize"]');
    await visible(p,'#terminal.maximized');
    await p.click('[data-window="maximize"]');
    await visible(p,'#terminal:not(.maximized)');
    await p.click('[data-window="minimize"]');
    await hidden(p,'#terminal');
    await visible(p,'.dock-terminal.minimized');
    await open();
    assert.match(await getText(p,'.term-log'),/Hitachi Energy/);
    await p.click('.term-help [data-cmd="clear"]');
    for (const chip of await p.locator('.command-chips button').all()) {
      await chip.click();
      if (await chip.getAttribute('data-cmd')==='jarvis') {
        await visible(p,'#assistant');
        await p.keyboard.press('Escape');
        await open();
      }
    }
    await p.click('.term-project[href="#project/cleanos"]');
    await visible(p,'#case-study');
    await p.keyboard.press('Escape');
    await p.waitForURL(host+'#home');
    await open();
    await run('matrix');
    await visible(p,'#matrix canvas');
    await p.keyboard.press('m');
    await hidden(p,'#matrix');
    await tick(p);
    await p.keyboard.press('m');
    await visible(p,'#matrix');
    await p.click('#matrix button');
    await hidden(p,'#matrix');
    await open();
    await run('exit');
    await hidden(p,'#terminal');
    await open();
    await p.click('[data-window="close"]');
    await hidden(p,'#terminal');
    await p.click('.hello');
    for(const key of ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']) await p.keyboard.press(key);
    assert.match(await getText(p,'#toast'),/Konami/);
  } finally { await p.close(); }
}

export default async function tools(run) {
  for (const test of [palette,appleShortcuts,jarvis,terminal]) {
    await test(run);
    console.log('  Checked',test.name);
  }
}
