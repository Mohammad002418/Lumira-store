// Forgiving product search: every word must match (any order), plural/singular and common synonyms are understood,
// and one typo is tolerated in longer words ("ipone" finds iPhone).
const ALIASES = {
  notebook: 'laptop', macbook: 'macbook', pc: 'computer', desktop: 'computer', screen: 'monitor', display: 'monitor',
  earphone: 'earbud', earphones: 'earbud', airpod: 'earbud', airpods: 'airpods', headset: 'headphone',
  watch: 'wearable', smartwatch: 'wearable', band: 'wearable', tracker: 'wearable',
  mobile: 'phone', cellphone: 'phone', smartphone: 'phone', iphone: 'iphone', pad: 'tablet', ipad: 'ipad',
  console: 'gaming', controller: 'gaming', game: 'gaming', camera: 'camera', cam: 'camera', dslr: 'camera',
  bundle: 'bundle', kit: 'bundle',
};

const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9.]+/g, ' ').trim();
const stem = (w) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);

function distance(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 2;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length][b.length];
}

const cache = new WeakMap();
function haystack(p) {
  if (!cache.has(p)) {
    const text = norm(`${p.name} ${p.category} ${p.specs} ${p.price ?? ''}`);
    const words = text.split(' ');
    cache.set(p, { text, words, stems: words.map(stem) });
  }
  return cache.get(p);
}

export function matchesQuery(product, query) {
  const tokens = norm(query).split(' ').filter(Boolean);
  if (!tokens.length) return true;
  const h = haystack(product);
  return tokens.every((raw) => {
    const t = stem(raw);
    if (h.text.includes(raw) || h.text.includes(t)) return true;
    const alias = ALIASES[raw] || ALIASES[t];
    if (alias && h.text.includes(alias)) return true;
    if (t.length >= 5) return h.stems.some((w) => w.length >= 4 && distance(t, w) <= 1);
    return false;
  });
}
