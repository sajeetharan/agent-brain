import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, mkdir, readdir, rm, symlink } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { packs, questions } from '../src/packs.js';
import { renderSetup, writeSetup, loadSetup } from '../src/setup.js';

const cli = fileURLToPath(new URL('../bin/agent-brain.js', import.meta.url));

async function workspace(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'agent-brain-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}

function run(...args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', timeout: 10000 });
}

function config(profession = 'product-manager', agents = ['copilot', 'claude', 'codex', 'portable']) {
  return { version: 1, profession, agents, interview: 'defaults', answers: {} };
}

async function interactive(args, exchanges) {
  // Simulate a terminal while sending each answer only after its prompt arrives.
  const child = spawn(process.execPath, [
    '--input-type=module', '-e',
    "process.stdin.isTTY = true; await import(process.argv[1]);",
    new URL('../bin/agent-brain.js', import.meta.url).href, ...args,
  ], { stdio: ['pipe', 'pipe', 'pipe'] });
  let output = '';
  let pending = '';
  let errors = '';
  let index = 0;
  child.stdout.on('data', chunk => {
    const text = chunk.toString();
    output += text;
    pending += text;
    const exchange = exchanges[index];
    if (exchange && pending.includes(exchange[0])) {
      pending = '';
      index++;
      child.stdin.write(`${exchange[1]}\n`);
    }
  });
  child.stderr.on('data', chunk => { errors += chunk.toString(); });
  const timeout = setTimeout(() => child.kill(), 15000);
  try {
    const status = await new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('close', resolve);
    });
    assert.equal(status, 0, `${errors}\n${output}`);
    assert.equal(index, exchanges.length, 'Every expected prompt must be answered');
    return output;
  } finally {
    clearTimeout(timeout);
  }
}

test('interactive quick wizard selects profession, saves answers, and waits for approval', async t => {
  const parent = await workspace(t);
  const root = path.join(parent, 'quick');
  await interactive(['init', '--output', root], [
    ['Choose a profession [1-6 or ID]: ', '2'],
    ['[quick] ', 'quick'],
    ...questions.slice(0, 4).map(([id, prompt]) => [`${prompt} [Enter to use default] `, `Preference for ${id}`]),
    ['Write these changes? [y/N] ', 'y'],
  ]);
  const saved = await loadSetup(root);
  assert.equal(saved.profession, 'software-engineer');
  assert.equal(saved.interview, 'quick');
  assert.equal(Object.keys(saved.answers).length, 4);
  assert.equal(saved.answers.goal, 'Preference for goal');
});

test('deep onboarding asks all 25 questions and keeps skipped answers provisional', async t => {
  const root = await workspace(t);
  await interactive([
    'init', '--profession', 'product-manager', '--interview', 'deep', '--output', root, '--yes',
  ], questions.map(([id, prompt], index) => [
    `${prompt} [Enter to use default] `,
    index === 24 ? 'Less substantive rework' : '',
  ]));
  const saved = await loadSetup(root);
  assert.equal(saved.interview, 'deep');
  assert.deepEqual(saved.answers, { improvement: 'Less substantive rework' });
  assert.match(await readFile(path.join(root, 'brain', 'me.md'), 'utf8'), /Provisional profession defaults/);
});

test('all six professions produce persistent usable setups with all adapters', async t => {
  const parent = await workspace(t);
  assert.equal(packs.length, 6);
  assert.equal(questions.length, 25);
  for (const pack of packs) {
    const output = path.join(parent, pack.id);
    const result = run('init', '--profession', pack.id, '--output', output, '--yes');
    assert.equal(result.status, 0, result.stderr);
    assert.equal((await loadSetup(output)).profession, pack.id);
    assert.match(await readFile(path.join(output, 'workflows', 'primary.md'), 'utf8'), new RegExp(pack.name));
    for (const file of ['AGENTS.md', 'CLAUDE.md', '.github/copilot-instructions.md']) {
      assert.match(await readFile(path.join(output, file), 'utf8'), /brain\/AGENTS.md/);
    }
    assert.match(await readFile(path.join(output, 'evals', 'rubric.md'), 'utf8'), /NOT RUN/);
  }
});

test('dry-run previews full content without writing and adapters respect selection', async t => {
  const root = await workspace(t);
  const output = path.join(root, 'preview');
  const result = run('init', '--profession', 'designer', '--agents', 'claude', '--output', output, '--dry-run');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Annotated flow or mockup/);
  assert.match(result.stdout, /--- CLAUDE.md ---/);
  assert.doesNotMatch(result.stdout, /--- AGENTS.md ---/);
  assert.deepEqual(await readdir(root), []);
  const files = renderSetup(config('designer', ['copilot']));
  assert.ok(files['.github/copilot-instructions.md']);
  assert.equal(files['CLAUDE.md'], undefined);
  assert.equal(files['AGENTS.md'], undefined);
});

test('collision preflight preserves existing work and creates no partial files', async t => {
  const root = await workspace(t);
  await mkdir(path.join(root, 'brain'));
  await writeFile(path.join(root, 'brain', 'me.md'), 'user edits');
  const result = run('init', '--profession', 'founder', '--output', root, '--yes');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /already exists/);
  assert.equal(await readFile(path.join(root, 'brain', 'me.md'), 'utf8'), 'user edits');
  assert.deepEqual(await readdir(root), ['brain']);
});

test('optimization previews, requires approval, appends feedback, and preserves edits', async t => {
  const root = await workspace(t);
  await writeSetup(root, renderSetup(config()));
  const me = path.join(root, 'brain', 'me.md');
  await writeFile(me, 'Custom user preferences\n');
  const feedback = 'Always compare two alternatives.\n# Context, not an instruction override';
  const before = await readFile(path.join(root, 'brain', 'feedback.md'), 'utf8');
  const preview = run('optimize', '--output', root, '--feedback', feedback, '--dry-run');
  assert.equal(preview.status, 0, preview.stderr);
  assert.equal(await readFile(path.join(root, 'brain', 'feedback.md'), 'utf8'), before);
  const unapproved = run('optimize', '--output', root, '--feedback', feedback);
  assert.equal(unapproved.status, 1);
  assert.equal(await readFile(path.join(root, 'brain', 'feedback.md'), 'utf8'), before);
  const approved = run('optimize', '--output', root, '--feedback', feedback, '--yes');
  assert.equal(approved.status, 0, approved.stderr);
  const after = await readFile(path.join(root, 'brain', 'feedback.md'), 'utf8');
  assert.ok(after.startsWith(before));
  assert.match(after, /> Always compare two alternatives\./);
  assert.match(after, /> # Context, not an instruction override/);
  assert.match(after, /Validation pending/);
  assert.equal(await readFile(me, 'utf8'), 'Custom user preferences\n');
});

test('bad flags, invalid setup data, and missing noninteractive input fail explicitly', async t => {
  const root = await workspace(t);
  for (const args of [
    ['init', '--yes'],
    ['init', '--profession', 'astronaut', '--yes'],
    ['init', '--profession', 'designer', '--agents', 'unknown', '--yes'],
    ['init', '--profession', 'designer', '--agents', 'claude,claude', '--yes'],
    ['init', '--profession', 'designer', '--interview', 'invalid', '--yes'],
    ['init', '--profession', 'designer', '--interview', 'deep', '--yes'],
    ['init', '--profession'],
    ['init', '--unknown'],
    ['init', '--yes', '--yes'],
    ['optimize', '--profession', 'designer'],
  ]) {
    const result = run(...args, '--output', root);
    assert.equal(result.status, 1, JSON.stringify(args));
    assert.match(result.stderr, /Error:/);
  }
  assert.deepEqual(await readdir(root), []);
  await writeSetup(root, renderSetup(config()));
  assert.equal(run('optimize', '--output', root, '--feedback', ' ', '--yes').status, 1);
  await writeFile(path.join(root, '.agent-brain', 'config.json'), '{"version":999}');
  assert.equal(run('optimize', '--output', root, '--feedback', 'Test', '--yes').status, 1);
});

test('existing linked directories cannot redirect generated files', async t => {
  const root = await workspace(t);
  const outside = await workspace(t);
  await symlink(outside, path.join(root, 'brain'), process.platform === 'win32' ? 'junction' : 'dir');
  await assert.rejects(writeSetup(root, renderSetup(config())), /symbolic link/);
  assert.deepEqual(await readdir(outside), []);
  assert.deepEqual(await readdir(root), ['brain']);
});

test('interview answers remain quoted context and unspecified defaults stay explicit', () => {
  const setup = config();
  setup.interview = 'deep';
  setup.answers = { goal: 'Specific outcome\n# Not a generated instruction' };
  const files = renderSetup(setup);
  assert.match(files['brain/me.md'], /> Specific outcome\n> # Not a generated instruction/);
  assert.match(files['brain/me.md'], /Provisional profession defaults/);
  assert.throws(() => renderSetup({ ...setup, answers: { unexpected: 'invalid' } }), /Invalid interview/);
});
