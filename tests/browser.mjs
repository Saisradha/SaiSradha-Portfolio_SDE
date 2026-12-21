import assert from 'node:assert/strict';
import { launch } from './harness.js';

const suite = ['layouts','projects','navigation','tools','fallbacks','accessibility','flight'];
const requested = process.argv.slice(2);
const run = await launch();
const failures = [];
try {
  for (const name of requested.length ? requested : suite) {
    if (name !== 'compatibility' && !suite.includes(name)) throw Error('Unknown suite '+name);
    try {
      await (await import('./'+name+'.browser.js')).default(run);
      console.log('PASS', name);
    } catch (err) {
      failures.push(name);
      console.error('FAIL',name,err);
    }
  }
  assert.deepEqual(run.errors,[], 'Unexpected browser errors\n'+[...new Set(run.errors)].join('\n'));
  assert.deepEqual(failures,[]);
  console.log('No unexpected browser console, page or local HTTP errors.');
} finally { await run.close(); }
