// Tells the server when something breaks, so a hang does not have to be guessed, and that the game was opened (privacy.html says what is sent).
// Anonymous on purpose: nothing is stored on the phone, there is no id, and the server only counts "this happened here". Keep it that way:
// an id, a stored mark or free text would need the player's yes first.
// Loaded by the map and by the level; the level passes everything to the map, so there is one watcher. The same file is also the watcher's worker.
(() => {
const post = (url, report) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, keepalive: true, credentials: 'omit', body: JSON.stringify(report) }).catch(() => {}); // no second try: nothing counts twice, and a lost report is only a lost count

if (typeof document === 'undefined') { // the worker: it still runs when the page hangs completely, and says so
  let at = null, silent = 0;
  onmessage = e => { at = e.data; silent = 0; };
  // Its own ticks count, not the clock: while the phone sleeps both stand still, and that is no hang.
  setInterval(() => { if (at && ++silent === 10) post(at.url, at.report); }, 1000);
  return;
}
if (parent !== window) try { if (parent.problem) { window.problem = (kind, about) => parent.problem(kind, about); parent.problem.listen(window); return; } } catch {}

const url = path => location.hostname === 'henya14.github.io' ? 'https://energiewende-feedback.henrikeloe.workers.dev/' + path : window.REPORT_URL && window.REPORT_URL + path; // tests at home send nothing, unless they name a server
const game = () => { const f = document.getElementById('level'); return f ? f.contentWindow : window.Toys ? window : null; };
const level = () => { try { const w = game(); return w && w.Toys && w.document.getElementById('count') ? w : null; } catch { return null; } };
const place = () => {
  try {
    const w = game(), dish = w && new URLSearchParams(w.location.search).get('g'), step = dish && w.Toys?.state().id;
    return dish ? step ? `${dish} ${step}` : dish : 'map';
  } catch { return 'map'; }
};
// An error becomes its kind and its spot in our code, e.g. "TypeError toys.js:1402:33". Never its message, that could hold anything.
const spot = text => { const m = String(text || '').split(location.origin)[1]?.match(/([A-Za-z][\w-]*\.(?:js|html))[^:\s)]*:(\d+):(\d+)/); return m ? ` ${m[1]}:${m[2]}:${m[3]}` : ''; };
const words = about => !about ? '' : typeof about === 'string' ? about.replace(/[^A-Za-z]/g, '').slice(0, 30) : (/^[A-Za-z]{1,30}$/.test(about.name) ? about.name : 'Error') + spot(about.stack);
const built = new Date(document.lastModified || 0).toISOString().slice(0, 16); // the day and time this version was put online
const report = (kind, detail) => ({ source: 'cookita', kind, place: place(), detail, version: built });

const told = new Set(); // each problem once per visit and place, so an error in every picture is one report
window.problem = (kind, about) => {
  try {
    const r = report(kind, words(about)), key = r.kind + r.place + r.detail;
    if (!url('problems') || told.has(key) || told.size >= 20) return;
    told.add(key); post(url('problems'), r);
  } catch {} // telling about a problem must never be one
};

// Errors nobody caught, from here and from the level. Ours only: browser extensions throw too.
const listen = w => {
  w.addEventListener('error', e => { if (e.filename && e.filename.startsWith(location.origin)) problem('error', { name: e.error?.name, stack: `${e.filename}:${e.lineno}:${e.colno}` }); });
  w.addEventListener('unhandledrejection', e => { if (spot(e.reason?.stack) && !['AbortError', 'NotAllowedError'].includes(e.reason.name)) problem('error', e.reason); });
};
problem.listen = listen; listen(window);

// One visit each time the game is opened. The server adds 1 to today's count for the country it sees; nothing about the phone goes along.
const visit = () => { if (document.hidden || !url('visits')) return; document.removeEventListener('visibilitychange', visit); post(url('visits'), { source: 'cookita' }); };
document.addEventListener('visibilitychange', visit); // a page opened in the background counts once somebody looks
visit();

let worker = null;
try { worker = new Worker(new URL('report.js', document.currentScript.src)); } catch {}
let before = '', same = 0;
const look = () => {
  const w = level();
  if (worker) worker.postMessage(document.hidden || !url('problems') ? null : { url: url('problems'), report: report('frozen', '') });
  // The pictures go on, but the game does not: the cooking's clock stands still, or the loading sign never leaves.
  if (!w || document.hidden || w.Toys.paused) { same = 0; return; }
  const s = w.Toys.state(), sign = w.document.getElementById('count'), waits = !sign.hidden;
  if (waits ? sign.dataset.tap : s.end && s.end.dish || s.time == null) { same = 0; return; } // the player's turn
  const now = waits ? sign.textContent : s.id + s.time;
  same = now === before ? same + 1 : 0; before = now;
  if (same === (waits ? 40 : 10)) problem(waits ? 'loading' : 'stuck');
};
setInterval(() => { try { look(); } catch {} }, 1000);
document.addEventListener('visibilitychange', () => { try { look(); } catch {} }); // tell the worker at once that nobody is looking
})();
