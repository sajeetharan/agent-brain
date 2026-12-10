import test from 'node:test';
import assert from 'node:assert/strict';
import { strFromU8, unzipSync } from 'fflate';
import { packs, agentIds } from '../src/packs.js';
import { renderSetup } from '../src/render.js';
import { createArchive } from '../web/archive.js';
import { createDownloadTracker } from '../web/analytics.js';
import { startSetupNavigation } from '../web/navigation.js';

function navigationBrowser(hash = '') {
  const focused = [];
  const listeners = new Map();
  const views = ['home', 'wizard', 'cli'].map(route => ({
    dataset: { route },
    hidden: route !== 'home',
    querySelector: selector => ({ focus: () => focused.push({ route, selector }) }),
  }));
  const browser = {
    location: { hash },
    document: { querySelectorAll: () => views },
    addEventListener: (name, listener) => listeners.set(name, listener),
  };
  function navigate(nextHash) {
    browser.location.hash = nextHash;
    listeners.get('hashchange')();
  }
  return { browser, focused, views, navigate, visible: () => views.filter(view => !view.hidden).map(view => view.dataset.route) };
}

test('setup starts on the method chooser and deep links open only the requested setup', () => {
  for (const [hash, route] of [['', 'home'], ['#wizard', 'wizard'], ['#cli', 'cli'], ['#unknown', 'home']]) {
    const fake = navigationBrowser(hash);
    startSetupNavigation(fake.browser);
    assert.deepEqual(fake.visible(), [route]);
    assert.equal(fake.focused.length, hash ? 1 : 0);
    assert.match(fake.browser.document.title, /Agent Brain/);
  }
});

test('setup route changes support returning home and preserve ancillary anchor navigation', () => {
  const fake = navigationBrowser();
  startSetupNavigation(fake.browser);
  for (const [hash, route] of [['#cli', 'cli'], ['#wizard', 'wizard'], ['#home', 'home'], ['#wizard', 'wizard']]) {
    fake.navigate(hash);
    assert.deepEqual(fake.visible(), [route]);
    assert.equal(fake.focused.at(-1).route, route);
  }
  assert.equal(fake.focused.at(-1).selector, '.step:not([hidden]) h2');
  const focusCount = fake.focused.length;
  fake.navigate('#how-it-works');
  assert.deepEqual(fake.visible(), ['wizard']);
  assert.equal(fake.focused.length, focusCount);
  fake.navigate('');
  assert.deepEqual(fake.visible(), ['home']);
});

test('downloaded ZIPs contain the shared templates for every profession and adapter', () => {
  for (const pack of packs) {
    for (const agent of agentIds) {
      const config = {
        version: 1,
        profession: pack.id,
        agents: [agent],
        interview: 'quick',
        answers: { goal: 'Compare caf\u00e9 options\n# Keep this quoted\n<script>alert("test")</script>' },
      };
      const archive = unzipSync(createArchive(config));
      const expected = renderSetup(config);
      assert.deepEqual(Object.keys(archive), Object.keys(expected).map(name => `my-agent-brain/${name}`));
      for (const [name, content] of Object.entries(expected)) {
        assert.equal(strFromU8(archive[`my-agent-brain/${name}`]), content, `${pack.id}/${agent}/${name}`);
      }
      const saved = JSON.parse(strFromU8(archive['my-agent-brain/.agent-brain/config.json']));
      assert.deepEqual(saved, config);
      assert.match(strFromU8(archive['my-agent-brain/brain/me.md']), /> # Keep this quoted/);
    }
  }
});

test('browser ZIP generation rejects invalid configuration instead of producing a download', () => {
  const config = { version: 1, profession: 'designer', agents: [], interview: 'defaults', answers: {} };
  assert.throws(() => createArchive(config), /Choose unique agent IDs/);
  assert.throws(() => createArchive({ ...config, agents: ['claude'], profession: 'unknown' }), /invalid setup/);
});

test('download analytics does nothing without consent or outside the official hosted page', () => {
  for (const [url, consent] of [
    ['file:///C:/demo/index.html', true],
    ['https://example.com/agent-brain/', true],
    ['https://sajeetharan.github.io/unrelated/', true],
    ['https://sajeetharan.github.io/agent-brain/', false],
  ]) {
    const tracker = createDownloadTracker({ location: new URL(url) }, () => assert.fail('Unexpected analytics status'));
    assert.doesNotThrow(() => tracker.track(consent));
  }
});

function analyticsBrowser() {
  const messages = [];
  const frames = [];
  const warnings = [];
  const listeners = new Set();
  const timers = new Map();
  const browser = {
    location: new URL('https://sajeetharan.github.io/agent-brain/'),
    document: {
      createElement: () => ({
        attributes: {},
        contentWindow: { postMessage: (data, origin) => messages.push({ data, origin }) },
        setAttribute(name, value) { this.attributes[name] = value; },
        addEventListener() {},
        remove() { this.removed = true; },
      }),
      body: { append: frame => frames.push(frame) },
    },
    addEventListener: (name, handler) => listeners.add(handler),
    removeEventListener: (name, handler) => listeners.delete(handler),
    setTimeout: handler => { timers.set(1, handler); return 1; },
    clearTimeout: id => timers.delete(id),
    console: { warn: message => warnings.push(message) },
  };
  return { browser, frames, messages, listeners, timers, warnings };
}

test('opt-in analytics sends one fixed event only to its own empty analytics frame', () => {
  const fake = analyticsBrowser();
  const tracker = createDownloadTracker(fake.browser, () => {});
  tracker.track(true);
  const frame = fake.frames[0];
  assert.equal(frame.referrerPolicy, 'no-referrer');
  assert.equal(frame.src, 'https://sajeetharan.github.io/agent-brain/analytics.html');
  const receive = [...fake.listeners][0];
  receive({ source: {}, origin: 'null', data: { type: 'agent-brain-analytics-ready' } });
  receive({ source: frame.contentWindow, origin: 'https://example.com', data: { type: 'agent-brain-analytics-ready' } });
  assert.equal(fake.messages.length, 0);
  const ready = { source: frame.contentWindow, origin: 'https://sajeetharan.github.io', data: { type: 'agent-brain-analytics-ready' } };
  receive(ready);
  receive(ready);
  assert.deepEqual(fake.messages, [{ data: { type: 'agent-brain-download-requested' }, origin: 'https://sajeetharan.github.io' }]);
  receive({ source: frame.contentWindow, origin: 'https://sajeetharan.github.io', data: { type: 'agent-brain-analytics-complete' } });
  assert.equal(frame.removed, undefined);
  tracker.track(true);
  assert.equal(fake.frames.length, 1);
  assert.equal(fake.messages.length, 2);
  tracker.disable();
  assert.equal(frame.removed, true);
  assert.equal(fake.listeners.size, 0);
  assert.equal(fake.timers.size, 0);
});

test('blocked analytics reports failure and removes its frame without throwing', () => {
  const fake = analyticsBrowser();
  const statuses = [];
  createDownloadTracker(fake.browser, message => statuses.push(message)).track(true);
  assert.doesNotThrow(() => fake.timers.get(1)());
  assert.match(statuses.at(-1), /ZIP download is unaffected/);
  assert.equal(fake.warnings.length, 1);
  assert.equal(fake.frames[0].removed, true);
  assert.equal(fake.listeners.size, 0);
});
