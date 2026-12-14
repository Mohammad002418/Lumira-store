// Production build: React (JSX) -> one JS bundle, Tailwind CSS v4 -> one CSS file, public/ -> dist/.
// Reads SUPABASE_URL and SUPABASE_ANON_KEY from the environment (set them in Netlify, see the guide).
import { build, transform } from 'esbuild';
import { compile } from 'tailwindcss';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// Works with BOTH layouts:
//   structured: src/main.jsx + src/styles.css + public/   (the layout of the zip I sent)
//   flat:       main.jsx + styles.css + images, all in the repository root (the layout of a GitHub web upload)
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.basename(here) === 'scripts' ? path.resolve(here, '..') : here;
const outDir = path.resolve(root, process.env.OUT_DIR || 'dist');
const require = createRequire(import.meta.url);

const exists = (f) => fs.access(f).then(() => true, () => false);
const IGNORE = new Set(['node_modules', 'dist', 'dist-test', '.git', '.github', 'scripts', 'tests', 'docs', 'supabase', '.netlify']);
const IMAGE_RE = /\.(png|jpe?g|webp|gif|svg|ico|avif)$/i;

const structured = await exists(path.join(root, 'src/main.jsx'));
const entryFile = structured ? path.join(root, 'src/main.jsx') : path.join(root, 'main.jsx');
const cssFile = structured ? path.join(root, 'src/styles.css') : path.join(root, 'styles.css');
const srcDir = structured ? path.join(root, 'src') : root;
if (!(await exists(entryFile))) throw new Error(`Entry file not found: looked for ${path.relative(root, entryFile)}. Upload main.jsx next to package.json.`);
if (!(await exists(cssFile))) throw new Error(`CSS file not found: looked for ${path.relative(root, cssFile)}. Upload styles.css next to package.json.`);
console.log(`Layout: ${structured ? 'structured (src/ + public/)' : 'flat (files in the repository root)'}`);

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
    if (entry.isDirectory()) {
      if (dir === root && IGNORE.has(entry.name)) continue;
      out.push(...(await walk(full)));
    }
    else out.push(full);
  }
  return out;
}

// Flat repositories lose folders, so "../store.jsx" or "./components/Header.jsx" may point to a file that sits in the root.
// If a relative import cannot be found where it says, find the file by its name anywhere in the project.
const sourceIndex = new Map();
for (const f of await walk(srcDir)) {
  if (!/\.(jsx?|css)$/.test(f)) continue;
  const base = path.basename(f);
  if (!sourceIndex.has(base)) sourceIndex.set(base, f);
  const bare = base.replace(/\.(jsx?)$/, '');
  if (!sourceIndex.has(bare)) sourceIndex.set(bare, f);
}
const flatResolve = {
  name: 'flat-resolve',
  setup(b) {
    b.onResolve({ filter: /^\.{1,2}\// }, async (args) => {
      if (args.pluginData === 'flat-resolve') return undefined;
      const r = await b.resolve(args.path, { resolveDir: args.resolveDir, kind: args.kind, importer: args.importer, pluginData: 'flat-resolve' });
      if (!r.errors.length) return r;
      const hit = sourceIndex.get(path.basename(args.path));
      if (hit) return { path: hit };
      return undefined;
    });
  },
};

// Tailwind v4 compile API: we collect every class-like token from the source and let Tailwind keep only the valid ones.
async function buildCss() {
  const twDir = await findPackageRoot('tailwindcss');
  const input = await fs.readFile(cssFile, 'utf8');
  const compiler = await compile(input, {
    base: path.dirname(cssFile),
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
  const files = [...(await walk(srcDir)), path.join(root, 'index.html')];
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
  entryPoints: [entryFile],
  plugins: [flatResolve],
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

// Static files: public/ when it exists; otherwise (flat repository) every image found in the project is copied so that
// "img/xxx.png", "img/products/xxx.jpg" and "favicon.png" all work in production.
if (await exists(path.join(root, 'public'))) {
  await fs.cp(path.join(root, 'public'), outDir, { recursive: true });
} else {
  let copied = 0;
  for (const f of await walk(root)) {
    const name = path.basename(f);
    if (name === '_headers' || name === '_redirects') { await fs.copyFile(f, path.join(outDir, name)); continue; }
    if (!IMAGE_RE.test(name)) continue;
    const rel = path.relative(root, f);
    const isProduct = !/^(favicon|hero|logo|mark|wordmark)/i.test(name);
    const targets = new Set([name, rel, path.join('img', name)]);
    if (isProduct) targets.add(path.join('img', 'products', name));
    for (const t of targets) {
      await fs.mkdir(path.dirname(path.join(outDir, t)), { recursive: true });
      await fs.copyFile(f, path.join(outDir, t));
    }
    copied++;
  }
  console.log(`  Copied ${copied} image files from the repository root`);
}
let html = await fs.readFile(path.join(root, 'index.html'), 'utf8');
html = html.replace('%CSS%', `assets/${cssName}`).replace('%JS%', `assets/${jsName}`);
if (!html.includes(`assets/${cssName}`)) html = html.replace('</head>', `  <link rel="stylesheet" href="assets/${cssName}">\n</head>`);
if (!html.includes(`assets/${jsName}`)) html = html.replace('</body>', `  <script src="assets/${jsName}"></script>\n</body>`);
await fs.writeFile(path.join(outDir, 'index.html'), html);

const size = async (f) => ((await fs.stat(path.join(outDir, 'assets', f))).size / 1024).toFixed(1);
console.log(`Built ${path.relative(root, outDir) || '.'}/ in ${Date.now() - started} ms`);
console.log(`  assets/${jsName}  ${await size(jsName)} KB`);
console.log(`  assets/${cssName}  ${await size(cssName)} KB`);
console.log(`  Supabase: ${supabaseUrl && supabaseKey ? 'configured' : 'NOT configured (orders/messages stay in the visitor browser only)'}`);
