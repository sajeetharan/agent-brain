import { lstat, mkdir, readFile, writeFile, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { validateConfig, feedbackEntry } from './render.js';

export { validateConfig, renderSetup, feedbackEntry } from './render.js';

async function statOrMissing(target) {
  try {
    return await lstat(target);
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
}

export async function assertSafePath(root, relative) {
  const parts = relative.split('/');
  let current = root;
  for (const part of ['', ...parts]) {
    if (part) current = path.join(current, part);
    const stat = await statOrMissing(current);
    if (stat?.isSymbolicLink()) throw new Error(`Refusing symbolic link: ${current}`);
    if (stat && current !== path.join(root, ...parts) && !stat.isDirectory()) {
      throw new Error(`Expected directory: ${current}`);
    }
  }
}

export async function writeSetup(root, files) {
  // Preflight every target before creating anything; never overwrite existing work.
  for (const relative of Object.keys(files)) {
    await assertSafePath(root, relative);
    if (await statOrMissing(path.join(root, relative))) {
      throw new Error(`File already exists; choose a fresh output folder: ${relative}`);
    }
  }
  for (const [relative, content] of Object.entries(files)) {
    const target = path.join(root, relative);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, content, { flag: 'wx', mode: 0o600 });
  }
}

export async function loadSetup(root) {
  await assertSafePath(root, '.agent-brain/config.json');
  let config;
  try {
    config = JSON.parse(await readFile(path.join(root, '.agent-brain', 'config.json'), 'utf8'));
  } catch (error) {
    throw new Error(`Cannot load setup configuration: ${error.message}`);
  }
  validateConfig(config);
  await assertSafePath(root, 'brain/feedback.md');
  const feedback = await readFile(path.join(root, 'brain', 'feedback.md'), 'utf8');
  if (!feedback.startsWith('# Approved workflow feedback\n')) {
    throw new Error('Feedback file is not recognized. Restore its original heading before optimizing.');
  }
  return config;
}

export async function saveFeedback(root, feedback) {
  await loadSetup(root);
  await appendFile(path.join(root, 'brain', 'feedback.md'), feedbackEntry(feedback));
}
