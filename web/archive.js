import { strToU8, zipSync } from 'fflate';
import { renderSetup } from '../src/render.js';

export function createArchive(config) {
  const files = renderSetup(config);
  const entries = Object.fromEntries(
    Object.entries(files).map(([name, content]) => [`my-agent-brain/${name}`, strToU8(content)]),
  );
  return zipSync(entries, { level: 0 });
}
