// The game in four languages. Every text passes through tr(); its key is the English text, numbers in it are written as #.
// WORDS comes from words.js. A text without a translation stays English and is noted in tr.missing, so play-tests find it.
(() => {
  const ALL = ['en', 'es', 'de', 'hu'], cache = new Map(), done = new Set();
  let now = '';
  now = new URLSearchParams(location.search).get('lang') || ''; // the map tells the level its language
  try { now = now || localStorage.getItem('cookita-lang') || ''; } catch {}
  if (!ALL.includes(now)) now = (navigator.languages || [navigator.language || 'en']).map(l => l.slice(0, 2)).find(l => ALL.includes(l)) || 'en'; // first visit: the language of the phone
  const look = s => {
    const w = window.WORDS || {}, col = ALL.indexOf(now) - 1; // WORDS has the languages in this order, without English
    if (w[s]) return w[s][col];
    const nums = [], key = s.replace(/\d+(?:\.\d+)?/g, n => { nums.push(now !== 'en' ? n.replace('.', ',') : n); return '#'; });
    if (nums.length && w[key]) { let i = 0; return w[key][col].replace(/#/g, () => nums[i++]); }
    if (s.startsWith('Next: ')) return look('Next: ') + tr(s.slice(6));
    return null;
  };
  const tr = s => {
    if (typeof s !== 'string') return s;
    if (tr.log) tr.log.add(s.replace(/\d+(?:\.\d+)?/g, '#'));
    if (now === 'en' || done.has(s) || !/[A-Za-zÀ-ÿ]{2}/.test(s)) return s;
    if (cache.has(s)) return cache.get(s);
    let t = look(s);
    if (t === null) { tr.missing.add(s); t = s; }
    if (cache.size > 900) cache.clear();
    cache.set(s, t); done.add(t);
    return t;
  };
  tr.missing = new Set();
  tr.small = new Map(); // play-tests: texts that had to be made much smaller
  tr.all = ALL;
  Object.defineProperty(tr, 'lang', { get: () => now, set(l) {
    if (!ALL.includes(l)) return;
    now = l; cache.clear(); done.clear();
    try { localStorage.setItem('cookita-lang', l); } catch {}
    document.documentElement.lang = l;
  } });
  document.documentElement.lang = now;
  window.tr = tr;
})();
