import { readFile, writeFile, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = new URL('../', import.meta.url);
const [template, styles, bundle] = await Promise.all([
  readFile(new URL('web/index.html', root), 'utf8'),
  readFile(new URL('web/styles.css', root), 'utf8'),
  build({
    absWorkingDir: fileURLToPath(root),
    entryPoints: ['web/app.js'],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: ['es2022'],
    legalComments: 'inline',
  }),
]);

// Escape closing tags so future template content cannot terminate the inline script.
const script = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = template.replace('/* STYLES */', () => styles).replace('/* APP */', () => script);
await writeFile(new URL('index.html', root), html);
await copyFile(new URL('web/analytics-frame.html', root), new URL('analytics.html', root));
console.log('Built index.html. Open it directly in a browser or host it as a static page.');
