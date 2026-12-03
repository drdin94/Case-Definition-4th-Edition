// Run: node test/sw.test.mjs   (checks the offline rules in pwa/sw.js with a fake browser)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const handlers = {};
const deleted = [];
let net = async () => ({ ok: true, redirected: false, from: 'network' });
const saved = { from: 'saved' };
const cache = { match: async () => saved };
const context = {
  URL,
  Promise,
  setTimeout: (fn, _ms, v) => setTimeout(fn, 20, v),
  fetch: (...a) => net(...a),
  caches: {
    open: async () => cache,
    match: async () => saved,
    keys: async () => ['other-app', 'case-guide-a', 'case-guide-b', 'case-guide-__VERSION__'],
    delete: async (k) => deleted.push(k),
  },
  self: {
    registration: { scope: 'https://x.test/guide/' },
    clients: { claim: async () => {} },
    addEventListener: (name, fn) => (handlers[name] = fn),
  },
};
vm.runInNewContext(readFileSync(new URL('../pwa/sw.js', import.meta.url), 'utf8').replace('= __FILES__;', '= [];'), context);

const get = (path, mode = 'no-cors') => {
  let out;
  handlers.fetch({ request: { method: 'GET', mode, url: `https://x.test${path}` }, respondWith: (p) => (out = p) });
  return out;
};
const from = async (...a) => (await get(...a)).from;

assert.equal(await from('/guide/', 'navigate'), 'network');
assert.equal(await from('/guide/data/content.json'), 'network');
assert.equal(await from('/guide/assets/a.js'), 'saved');
assert.equal(get('/another-site/', 'navigate'), undefined); // outside the guide: left alone
net = async () => { throw new Error('offline'); };
assert.equal(await from('/guide/', 'navigate'), 'saved');
net = async () => ({ ok: false });
assert.equal(await from('/guide/data/content.json'), 'saved'); // server error
net = () => new Promise(() => {});
assert.equal(await from('/guide/data/content.json'), 'saved'); // very weak signal

let done;
handlers.activate({ waitUntil: (p) => (done = p) });
await done;
assert.deepEqual(deleted, ['case-guide-a']); // current and previous kept, other apps untouched
console.log('service worker tests ok');
