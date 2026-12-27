// Main menu: the board's title picture (sunrise waves, sun, Chango logo) with Mama rocking in the waves.
// Play: buttons drop away, the waves race, fade to black, fade into the island. Runs after the map's own script and uses its names.
// For trying the map without the menu: index.html?map
{
const menu = document.getElementById('menu'), black = document.getElementById('black'), svg = menu.querySelector('svg'), $ = id => document.getElementById(id);
const COCOA = '#4A1B0C', HIGH = 844, RUSH = 15; // RUSH: top speed of the waves after Play, in wave lengths a second
// Water like on the map (WAVES in index.html): one wave shape, rows drifting left and right in turn, in sunrise colours.
// The bands start small near the top, so little of the red sky shows, and each is GROW times as big as the one above it.
const TOP = 60, FIRST = 26, GROW = 1.12, SEA = ['#FF7F2A', '#FF9F1C', '#FFB84D', '#FF9F1C'];
const ROWS = []; // {y: height, a: wave size, p: wave length, v: speed, col}
for (let y = TOP, band = FIRST, i = 0; y < HIGH + 20; y += band, band *= GROW, i++) ROWS.push({ y, a: band * .24, p: band * 2.1, v: (i % 2 ? -1 : 1) * band * .4, col: i ? SEA[i % 4] : '#FA7030' }); // the first one is between sky and sea
const BEHIND = ROWS.findIndex(r => r.y > 505); // rows behind the sun and Mama; the next one covers the tips of her hair
const HEAD = 372, SIZE = 2.75; // Mama: middle of her head, and size
let wide = 0, waves = [], letters = [], mama, sun, born = 0;

const ride = ({ a, p }) => { let d = `M${-p} 0Q${-p * .75} ${-a} ${-p / 2} 0`; for (let x = 0; x <= wide + p; x += p / 2) d += `T${x} 0`; return `${d}V${HIGH}H${-p}Z`; };
function build() {
  wide = HIGH * innerWidth / innerHeight;
  menu.style.setProperty('--u', innerHeight / HIGH + 'px');
  svg.setAttribute('viewBox', `0 0 ${wide} ${HIGH}`);
  const row = r => `<g class="row"><path fill="${r.col}" d="${ride(r)}"/></g>`, k = Math.min(1.25, (wide - 34) / 440), mid = wide / 2;
  svg.innerHTML = ROWS.slice(0, BEHIND).map(row).join('') + `<circle id="risen" cx="${mid}" cy="${HEAD + 12}" r="172" fill="#FFD166"/><g id="logo" transform="translate(${mid} 172) scale(${k})"></g><g id="cook">${portrait('joy', 0, 0, SIZE)}</g>` + ROWS.slice(BEHIND).map(row).join('');
  waves = [...svg.querySelectorAll('.row')]; mama = $('cook'); sun = $('risen');
  // One element per letter, so each rides the waves. All outlines lie under all fills.
  const logo = $('logo'), word = 'Cookita';
  logo.innerHTML = `<text class="letter" visibility="hidden">${word}</text>`;
  const ruler = logo.firstChild, full = ruler.getComputedTextLength(), at = [...word].map((_, i) => ruler.getSubStringLength(0, i || 1) * (i ? 1 : 0)), stretch = 420 / full;
  logo.innerHTML = ['ink', 'cream'].map(c => [...word].map((l, i) => `<g data-i="${i}"><text class="letter ${c}" transform="translate(${at[i] * stretch - 210} 0) scale(${stretch} 1)">${l}</text></g>`).join('')).join('');
  letters = [...logo.children];
  paint();
}
const back = x => { x = Math.max(0, Math.min(1, x)) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; }; // arrives a little too far, then settles
let time = 0, rock = 0, rush = 0, leaving = false, last = 0, frame = 0;
const shift = ROWS.map(() => 0);
function paint() {
  const calm = still.matches, t = calm ? 99 : time;
  waves.forEach((g, i) => { const { y, p } = ROWS[i]; g.setAttribute('transform', `translate(${((shift[i] % p) + p) % p} ${y}) scale(1 ${1 + rush * .7})`); });
  sun.setAttribute('cy', HEAD + 12 + (1 - back(t / 1.2)) * 330);
  letters.forEach(g => { const i = +g.dataset.i, up = back((t - .35 - i * .09) / .9); g.setAttribute('transform', `translate(0 ${(1 - up) * 620 + (calm ? 0 : Math.sin(t * 2.1 - i * .55) * 5)})`); });
  // The same rocking as in a stop's scene: -25 to 25 degrees, 2 seconds each way.
  mama.setAttribute('transform', `translate(${wide / 2} ${HEAD + (1 - back((t - 1.1) / .8)) * 330}) rotate(${calm ? 0 : -25 * Math.cos(rock * Math.PI / 2)})`);
}
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  time += dt;
  if (leaving) rush = Math.min(1, rush + dt / 1.5);
  rock += dt * (1 + rush * 2.5);
  ROWS.forEach(({ v, p }, i) => { shift[i] += dt * (v + Math.sign(v) * RUSH * p * rush * rush); });
  if (!still.matches) paint();
  frame = requestAnimationFrame(tick);
}

// Henrik's button sounds, packed in clicks.js.
async function click(k) {
  const ac = audioContext; if (!ac) return;
  try { const s = ac.createBufferSource(); s.buffer = await ac.decodeAudioData(Uint8Array.from(atob(CLICKS[k]), c => c.charCodeAt(0)).buffer); const g = ac.createGain(); g.gain.value = LOUDNESS.clips['ui/' + { open: 'level-up-short', tap: 'click-bubble-2', back: 'back-4' }[k]]; s.connect(g).connect(ac.cookita.fx); s.start(); } catch {}
}

const pause = ms => new Promise(r => setTimeout(r, ms));
async function start() {
  if (leaving) return; // a double tap starts it once
  leaving = true; click('open');
  menu.classList.add('leaving');
  music(null); // the menu song leaves with the waves
  await pause(still.matches ? 0 : 1300);
  black.classList.add('on');
  await pause(1000);
  document.documentElement.classList.remove('menu');
  menu.hidden = true; cancelAnimationFrame(frame);
  redraw(); scrollToStop(at, 'auto'); Moving.run(true); // the scroll bar is back, so the map may be a little narrower
  music('map');
  await pause(150);
  black.style.transitionDuration = '1.1s'; black.classList.remove('on');
}

let sheet = null, opener = null, roll = 0;
function openSheet(id, by) {
  sheet = $(id); opener = by; click('tap');
  sheet.hidden = false; $('buttons').hidden = true;
  sheet.querySelector('.shut').focus();
  if (id !== 'credits') return;
  // The credits roll by themselves until they are touched.
  const box = sheet.querySelector('.roll'); let y = 0, before = 0;
  box.scrollTop = 0; cancelAnimationFrame(roll);
  const go = now => { y += Math.min(.05, (now - before) / 1000 || 0) * 32; before = now; box.scrollTop = y; roll = requestAnimationFrame(go); };
  if (!still.matches) roll = requestAnimationFrame(go);
}
function closeSheet() { if (!sheet) return; cancelAnimationFrame(roll); click('back'); sheet.hidden = true; $('buttons').hidden = false; opener.focus(); sheet = null; }

const box = $('credits').querySelector('.roll'), add = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; box.append(e); };
add('h3', 'Idea and island drawing'); box.lastChild.id = 'idea'; add('p', 'Henrik', 'big');
for (const [head, lines] of CREDITS) { add('h3', head); lines.forEach(l => add('p', l)); }
add('h3', '¡Buen provecho!');
for (const type of ['pointerdown', 'wheel', 'keydown']) box.addEventListener(type, () => cancelAnimationFrame(roll), { passive: true });

for (const k of ['music', 'fx']) {
  const input = $('vol-' + k), say = () => { input.parentElement.querySelector('output').textContent = input.value + ' %'; };
  input.value = Math.round(volume[k] * 100); say();
  input.oninput = () => { setVolume(k, input.value / 100); say(); };
  if (k === 'fx') input.onchange = () => click('tap'); // hear the new loudness
}
// The language: buttons in Options. Everything marked data-t and the map's own names change at once; a level reads it when it opens.
const words = () => {
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = tr(e.dataset.t = e.dataset.t || e.textContent); });
  menu.querySelectorAll('.shut').forEach(b => b.setAttribute('aria-label', tr('Close')));
  $('idea').textContent = tr('Idea and island drawing');
  $('langs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === tr.lang));
};
$('langs').querySelectorAll('button').forEach(b => { b.onclick = () => { if (b.dataset.l === tr.lang) return; tr.lang = b.dataset.l; click('tap'); words(); redraw(); }; });
words();
$('start').onclick = start;
$('to-options').onclick = e => openSheet('options', e.currentTarget);
$('to-credits').onclick = e => openSheet('credits', e.currentTarget);
menu.querySelectorAll('.shut').forEach(b => { b.onclick = closeSheet; });
addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) closeSheet(); });

if (SKIP_MENU) { menu.hidden = true; document.documentElement.classList.remove('menu'); scrollToStop(at, 'auto'); Moving.run(true); }
else {
  build();
  document.fonts.load('78px Chango', 'Cookita').then(() => { if (!menu.hidden) build(); }).catch(() => {}); // measured again once the logo font is there
  addEventListener('resize', () => { if (!menu.hidden) build(); });
  frame = requestAnimationFrame(tick);
}
}
