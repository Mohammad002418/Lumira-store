// Dev helper: rebuild on every change in src/ or public/ and serve dist/ on http://localhost:5173
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rebuild = () => {
  const r = spawnSync(process.execPath, [path.join(root, 'scripts/build.mjs')], { cwd: root, stdio: 'inherit' });
  if (r.status !== 0) console.error('Build failed — fix the error above and save again.');
};
rebuild();
await serve(path.join(root, 'dist'), 5173);
console.log('Dev server: http://localhost:5173  (rebuilds when you save a file)');
let timer;
for (const dir of ['src', 'public']) {
  fs.watch(path.join(root, dir), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(rebuild, 150); });
}
fs.watch(path.join(root, 'index.html'), () => { clearTimeout(timer); timer = setTimeout(rebuild, 150); });
