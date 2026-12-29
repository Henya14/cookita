// Offline play. Two stores: the game's files, always one complete set, and the songs, each saved once it has loaded completely.
// Online the game's files come from the network, so a new version shows at once; the saved set is only for when there is no connection.
const SHELL = 'cookita-shell-', MUSIC = 'cookita-music', WHOLE = 'whole-set', ROOT = self.registration.scope;
const PAGES = ['index.html', 'map/index.html', 'board/play.html', 'privacy.html'];
const isSong = url => /\/board\/audio\/[^/]+\.mp3$/.test(url);
const clean = url => { const u = new URL(url); u.search = u.hash = ''; return u.href === ROOT ? ROOT + 'index.html' : u.href; };

// The newest set that was stored to the end. The mark WHOLE is written last, so a half-stored set is never used.
async function saved(url) {
  for (const name of (await caches.keys()).filter(k => k.startsWith(SHELL)).sort().reverse()) {
    const c = await caches.open(name);
    if (await c.match(ROOT + WHOLE)) { const hit = await c.match(url); if (hit) return hit; }
  }
}
// Loads every file the pages name (scripts, styles, fonts), so the list never has to be kept by hand.
let refreshing = null; // two tabs asking at once share one run
const refresh = () => refreshing ??= renew().finally(() => { refreshing = null; });
async function renew() {
  const files = new Map();
  const get = async url => {
    if (files.has(url)) return;
    files.set(url, null);
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    files.set(url, r);
    const found = /\.html$/.test(url) ? /(?:src|href)="([^"#:?$]+\.(?:js|css|html))"/g : /\.css$/.test(url) ? /url\(['"]?([^'"):]+)['"]?\)/g : null;
    if (found) await Promise.all([...(await r.clone().text()).matchAll(found)].map(m => get(new URL(m[1], url).href)));
  };
  await Promise.all(PAGES.map(p => get(ROOT + p)));
  const tag = r => r?.headers.get('etag') || r?.headers.get('last-modified');
  const same = await Promise.all([...files].map(async ([url, r]) => tag(r) && tag(r) === tag(await saved(url))));
  if (same.every(Boolean)) return;
  const name = SHELL + String(Date.now()).padStart(15, '0');
  try {
    const c = await caches.open(name);
    await Promise.all([...files].map(([url, r]) => c.put(url, r)));
    await c.put(ROOT + WHOLE, new Response('')); // last: from here on this set counts
  } catch (e) { await caches.delete(name); throw e; } // full phone: the old set stays
  for (const k of await caches.keys()) if (k.startsWith(SHELL) && k < name) await caches.delete(k);
}

async function file(request) {
  const url = clean(request.url), late = new Promise(r => setTimeout(r, 4000));
  // GitHub Pages lets the browser keep a file for 10 minutes. no-cache asks every time whether it changed, so one refresh after a new version shows all of it.
  const net = fetch(request, { cache: 'no-cache' }).catch(() => null);
  const first = await Promise.race([net, late]);
  const answer = first?.ok ? first : await saved(url) || await net;
  if (!answer?.ok) return answer || Response.error();
  // Without this the page's own memory would hand out the old file for 10 minutes and never ask here.
  const headers = new Headers(answer.headers); headers.set('cache-control', 'no-cache');
  return new Response(answer.body, { status: answer.status, statusText: answer.statusText, headers });
}

// A song that is loading is loaded once, however many ask for it: the level, the scene before it and "save all songs".
// A download that hangs (Wi-Fi to mobile) may never fail by itself, and everyone asking for the song later joined it. 20 seconds without a single byte end it, so the next try is a new one.
const LULL = 20000;
async function steady(url) {
  const stop = new AbortController(); let timer;
  const alive = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), LULL); };
  alive();
  try {
    const r = await fetch(url, { signal: stop.signal });
    if (r.status !== 200 || !r.body) { clearTimeout(timer); return r; }
    const reader = r.body.getReader();
    return new Response(new ReadableStream({
      async start(c) {
        try { for (;;) { alive(); const { done, value } = await reader.read(); if (done) break; c.enqueue(value); } c.close(); }
        catch (e) { c.error(e); }
        clearTimeout(timer);
      },
    }), { status: 200, headers: r.headers });
  } catch (e) { clearTimeout(timer); throw e; }
}
const loading = new Map(), checked = new Set();
async function song(url) {
  // The run is noted before anything is awaited. Looking in the store first left a gap: a song stored in just that moment was loaded a second time.
  if (!loading.has(url)) {
    const run = (async () => {
      const c = await caches.open(MUSIC), hit = await c.match(url);
      if (hit) return { answer: hit, stored: Promise.resolve() };
      const answer = await steady(url);
      if (answer.status !== 200) return { answer, stored: Promise.reject(new Error('network')) };
      return { answer, stored: c.put(url, answer.clone()) }; // a download that breaks off stores nothing
    })();
    loading.set(url, run);
    run.then(x => x.stored).catch(() => {}).finally(() => loading.delete(url));
  }
  const { answer, stored } = await loading.get(url);
  return { answer: answer.clone(), stored };
}
// A song replaced under the same name: the saved one is swapped only once the new one is here.
async function check(url) {
  if (checked.has(url)) return;
  checked.add(url);
  const c = await caches.open(MUSIC), old = (await c.match(url))?.headers.get('etag');
  const head = await fetch(url, { method: 'HEAD', cache: 'no-cache' }), tag = head.ok && head.headers.get('etag');
  if (!old || !tag || old === tag) return;
  const r = await fetch(url, { cache: 'no-cache' });
  if (r.status === 200) await c.put(url, r);
}

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(refresh()); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const { request } = e, url = clean(request.url);
  if (request.method !== 'GET' || !url.startsWith(ROOT) || request.headers.has('range')) return;
  if (!isSong(url)) { e.respondWith(file(request)); return; }
  const run = song(url);
  e.respondWith(run.then(x => x.answer).catch(() => Response.error()));
  e.waitUntil(run.then(x => x.stored).then(() => check(url)).catch(() => {}));
});
self.addEventListener('message', e => {
  const { type, url } = e.data || {};
  if (type === 'refresh') e.waitUntil(refresh().catch(() => {})); // no connection: the saved set stays
  if (type === 'save' && isSong(url) && url.startsWith(ROOT)) e.waitUntil(song(url).then(x => x.stored)
    .then(() => e.ports[0].postMessage('saved'), err => e.ports[0].postMessage(err?.name === 'QuotaExceededError' ? 'full' : 'network')));
});
