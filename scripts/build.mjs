// Production build: React (JSX) -> one JS bundle, Tailwind CSS v4 -> one CSS file, public/ -> dist/.
// Reads SUPABASE_URL and SUPABASE_ANON_KEY from the environment (set them in Netlify, see the guide).
import { build, transform } from 'esbuild';
import { compile } from 'tailwindcss';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(root, process.env.OUT_DIR || 'dist');
const require = createRequire(import.meta.url);

async function findPackageRoot(name) {
  let dir = path.dirname(require.resolve(name));
  for (;;) {
    try {
      const pkg = JSON.parse(await fs.readFile(path.join(dir, 'package.json'), 'utf8'));
      if (pkg.name === name) return dir;
    } catch { /* keep walking up */ }
    const parent = path.dirname(dir);
    if (parent === dir) throw new Error(`Cannot find package root for ${name}`);
    dir = parent;
  }
}

async function walk(dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

// Tailwind v4 compile API: we collect every class-like token from the source and let Tailwind keep only the valid ones.
async function buildCss() {
  const twDir = await findPackageRoot('tailwindcss');
  const input = await fs.readFile(path.join(root, 'src/styles.css'), 'utf8');
  const compiler = await compile(input, {
    base: path.join(root, 'src'),
    async loadStylesheet(id, base) {
      let file;
      if (id === 'tailwindcss') file = path.join(twDir, 'index.css');
      else if (id.startsWith('tailwindcss/')) {
        const rest = id.slice('tailwindcss/'.length);
        file = path.join(twDir, rest.endsWith('.css') ? rest : `${rest}.css`);
      } else file = path.resolve(base, id);
      return { path: file, base: path.dirname(file), content: await fs.readFile(file, 'utf8') };
    },
  });
  const files = [...(await walk(path.join(root, 'src'))), path.join(root, 'index.html')];
  const candidates = new Set();
  for (const f of files) {
    if (!/\.(jsx?|html)$/.test(f)) continue;
    const text = await fs.readFile(f, 'utf8');
    for (const token of text.split(/[\s"'`{}<>=;|]+/)) if (token && token.length < 120) candidates.add(token);
  }
  const css = compiler.build([...candidates]);
  const min = await transform(css, { loader: 'css', minify: true, target: ['chrome100', 'safari15', 'firefox100'] });
  return min.code;
}

const started = Date.now();
await fs.rm(outDir, { recursive: true, force: true });
await fs.mkdir(path.join(outDir, 'assets'), { recursive: true });

const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
const supabaseKey = (process.env.SUPABASE_ANON_KEY || '').trim();

const js = await build({
  entryPoints: [path.join(root, 'src/main.jsx')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['chrome100', 'safari15', 'firefox100'],
  jsx: 'automatic',
  legalComments: 'none',
  metafile: true,
  entryNames: 'assets/app-[hash]',
  outdir: outDir,
  define: {
    'process.env.NODE_ENV': '"production"',
    __SUPABASE_URL__: JSON.stringify(supabaseUrl),
    __SUPABASE_ANON_KEY__: JSON.stringify(supabaseKey),
  },
  logLevel: 'warning',
});
const jsFile = Object.keys(js.metafile.outputs).find((f) => f.endsWith('.js'));
const jsName = path.basename(jsFile);

const css = await buildCss();
const cssName = `app-${Buffer.from(css).reduce((h, b) => (h * 31 + b) >>> 0, 7).toString(16)}.css`;
await fs.writeFile(path.join(outDir, 'assets', cssName), css);

await fs.cp(path.join(root, 'public'), outDir, { recursive: true });
const html = (await fs.readFile(path.join(root, 'index.html'), 'utf8'))
  .replace('%CSS%', `assets/${cssName}`)
  .replace('%JS%', `assets/${jsName}`);
await fs.writeFile(path.join(outDir, 'index.html'), html);

const size = async (f) => ((await fs.stat(path.join(outDir, 'assets', f))).size / 1024).toFixed(1);
console.log(`Built ${path.relative(root, outDir) || '.'}/ in ${Date.now() - started} ms`);
console.log(`  assets/${jsName}  ${await size(jsName)} KB`);
console.log(`  assets/${cssName}  ${await size(cssName)} KB`);
console.log(`  Supabase: ${supabaseUrl && supabaseKey ? 'configured' : 'NOT configured (orders/messages stay in the visitor browser only)'}`);
