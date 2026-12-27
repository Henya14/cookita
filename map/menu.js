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
  const logo = $('logo'), word = 'Cocinita';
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
  const ac = window.cookitaPaused ? spareSound() : audioContext; if (!ac) return;
  try { const s = ac.createBufferSource(); s.buffer = await ac.decodeAudioData(Uint8Array.from(atob(CLICKS[k]), c => c.charCodeAt(0)).buffer); const g = ac.createGain(); g.gain.value = LOUDNESS.clips['ui/' + { open: 'level-up-short', tap: 'click-bubble-2', back: 'back-4' }[k]]; s.connect(g).connect(ac.cookita.fx); s.start(); } catch {}
}

const pause = ms => new Promise(r => setTimeout(r, ms));
async function start() {
  if (leaving) return; // a double tap starts it once
  leaving = true; const me = ++trip; click('open');
  menu.classList.add('leaving');
  music(null); // the menu song leaves with the waves
  black.firstElementChild.hidden = false; // the loading picture. Its movement goes on even while the map is being prepared
  await pause(still.matches ? 0 : 1300);
  black.classList.add('on');
  await pause(1000);
  if (me !== trip) return;
  document.documentElement.classList.remove('menu');
  menu.hidden = true; cancelAnimationFrame(frame);
  refresh(); celebrated = done; scrollToStop(at, 'auto'); Moving.run(true); // the scroll bar is back, so the map may be a little narrower
  music('map');
  await pause(150);
  black.style.transitionDuration = '1.1s'; black.classList.remove('on');
  setTimeout(() => { if (me === trip) black.firstElementChild.hidden = true; }, 1200);
}

// From the map, a kitchen or a game back to the main menu: fade to black, tidy up, and the menu starts from its first picture.
let trip = 0, going = false;
async function toMenu() {
  if (going || Strips.busy) return; // a double tap goes once
  going = true; trip++; black.firstElementChild.hidden = true;
  music(null); black.style.transitionDuration = '.5s'; black.classList.add('on');
  await pause(550);
  const level = $('level');
  if (level) { level.contentWindow.Toys?.stop(); level.remove(); }
  freeze(false); $('shade').hidden = true; sheet = null;
  scene.classList.remove('playing'); Moving.run(false);
  scene.hidden = true; cancelAnimationFrame(running); run++; hint.textContent = '';
  document.documentElement.classList.add('menu');
  menu.classList.remove('leaving'); menu.hidden = false; $('buttons').hidden = false;
  time = rock = rush = 0; leaving = false; last = 0;
  build(); cancelAnimationFrame(frame); frame = requestAnimationFrame(tick);
  music('bossa');
  black.style.transitionDuration = '.7s'; black.classList.remove('on');
  $('start').focus({ preventScroll: true });
  going = false;
}

// A game stands still while the settings are open: its picture, its clock and its sound. The level page reads cookitaPaused too, in case it is still loading.
function freeze(on) {
  window.cookitaPaused = on;
  $('level')?.contentWindow.Toys?.pause(on);
  if (!on) { tasteEnd(); if (audioContext?.state === 'suspended') audioContext.resume().catch(() => {}); }
}
// The paused game's sound is asleep, so the sliders are heard through a second output.
let spare = null, taster = null, tasting = 0;
function spareSound() {
  if (!spare) { spare = new (window.AudioContext || window.webkitAudioContext)(); soundBus(spare, volume); }
  if (spare.state !== 'running') spare.resume().catch(() => {});
  return spare;
}
function taste() { // a few seconds of the dish's song, as loud as the slider says
  const src = SONGS.dish?.src; if (!src || !window.cookitaPaused) return;
  const ac = spareSound();
  if (taster?.src !== src) { taster?.pause(); taster = new Audio(src); const g = ac.createGain(); g.gain.value = LOUDNESS.songs[FILES.dish]; ac.createMediaElementSource(taster).connect(g).connect(ac.cookita.music); taster.currentTime = SONGS.dish.currentTime; }
  taster.play().catch(() => {});
  clearTimeout(tasting); tasting = setTimeout(() => taster.pause(), 3000);
}
function tasteEnd() { clearTimeout(tasting); taster?.pause(); }

let sheet = null, opener = null, roll = 0;
function openSheet(id, by) {
  if (sheet || leaving && !menu.hidden || going) return;
  sheet = $(id); opener = by;
  if (id === 'options') {
    const inGame = !!$('level');
    if (inGame) freeze(true);
    Offline.open(); $('options').hidden = false; $('feedback').hidden = true;
    $('paused').hidden = !inGame; $('ways').hidden = !menu.hidden; $('shade').hidden = false;
  }
  click('tap');
  sheet.hidden = false; $('buttons').hidden = true;
  sheet.querySelector('.shut').focus();
  if (id !== 'credits') return;
  // The credits roll by themselves until they are touched.
  const box = sheet.querySelector('.roll'); let y = 0, before = 0;
  box.scrollTop = 0; cancelAnimationFrame(roll);
  const go = now => { y += Math.min(.05, (now - before) / 1000 || 0) * 32; before = now; box.scrollTop = y; roll = requestAnimationFrame(go); };
  if (!still.matches) roll = requestAnimationFrame(go);
}
function closeSheet() {
  if (!sheet || going) return;
  cancelAnimationFrame(roll);
  if (sheet.id === 'options') { $('shade').hidden = true; freeze(false); } else sheet.hidden = true;
  click('back'); $('buttons').hidden = false; sheet = null;
  const level = $('level'); if (level) level.contentWindow.document.getElementById('cv')?.focus({ preventScroll: true }); // the space bar plays on
  else opener.focus({ preventScroll: true });
}

const box = $('credits').querySelector('.roll'), add = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; box.append(e); };
add('h3', 'Idea and island drawing'); box.lastChild.id = 'idea'; add('p', 'Henrik', 'big');
for (const [head, lines] of CREDITS) { add('h3', head); lines.forEach(l => add('p', l)); }
add('h3', '¡Buen provecho!');
for (const type of ['pointerdown', 'wheel', 'keydown']) box.addEventListener(type, () => cancelAnimationFrame(roll), { passive: true });

for (const k of ['music', 'fx']) {
  const input = $('vol-' + k), say = () => { input.parentElement.querySelector('output').textContent = input.value + ' %'; };
  input.value = Math.round(volume[k] * 100); say();
  input.oninput = () => { setVolume(k, input.value / 100); if (spare) spare.cookita[k].gain.value = input.value / 100; say(); if (k === 'music') taste(); };
  if (k === 'fx') input.onchange = () => click('tap'); // hear the new loudness
}
// The language: buttons in the settings, and one on the main menu that goes to the next language. Everything marked data-t, the map's own names and a running game change at once.
const NAMES = Object.fromEntries([...$('langs').querySelectorAll('button')].map(b => [b.dataset.l, b.textContent]));
const words = () => {
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = tr(e.dataset.t = e.dataset.t || e.textContent); });
  document.querySelectorAll('.shut').forEach(b => b.setAttribute('aria-label', tr('Close')));
  $('gear').setAttribute('aria-label', tr($('level') ? 'Pause' : 'Settings')); Offline.say(); $('back')?.setAttribute('aria-label', tr('Back to the map'));
  $('lang-next').querySelector('span').textContent = NAMES[tr.lang]; $('lang-next').setAttribute('aria-label', `${tr('Language')}: ${NAMES[tr.lang]}`);
  black.querySelector('b').textContent = tr('Loading…');
  $('idea').textContent = tr('Idea and island drawing');
  $('langs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === tr.lang));
};
$('langs').querySelectorAll('button').forEach(b => { b.onclick = () => speak(b.dataset.l); });
$('lang-next').onclick = () => speak(tr.all[(tr.all.indexOf(tr.lang) + 1) % tr.all.length]);
function speak(l) {
  if (l === tr.lang) return;
  tr.lang = l; const level = $('level')?.contentWindow; if (level?.tr) level.tr.lang = l;
  click('tap'); words(); nameHosts();
}
black.querySelector('svg').innerHTML = portrait('joy', 65, 75, 1);
words();
$('start').onclick = start;
$('to-options').onclick = e => { Offline.open(); openSheet('options', e.currentTarget); };
$('to-credits').onclick = e => openSheet('credits', e.currentTarget);
$('gear').onclick = e => openSheet('options', e.currentTarget);
// Leaving the page in the middle of a level (a call, another app) pauses it; it goes on when the player says so.
document.addEventListener('visibilitychange', () => { if (document.hidden && $('level') && !sheet) openSheet('options', $('gear')); });
$('go-on').onclick = closeSheet; $('to-menu').onclick = toMenu;
document.querySelectorAll('.shut').forEach(b => { b.onclick = closeSheet; });
addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) closeSheet(); });

// First the menu song, then the menu. Browsers only play sound after a tap, so the tap that opens the menu also starts the song.
function firstTap() {
  const box = $('loading'), wake = $('wake'), text = wake.firstChild, note = box.lastChild;
  let state = 'loading', slow = false;
  const say = () => {
    text.textContent = tr(state === 'loading' ? `Loading… ${Math.floor(songPart * 100)} %` : 'Tap to start');
    note.textContent = state === 'silent' ? tr('The music could not be loaded.') : slow && state === 'loading' ? tr('Slow connection. Tap to start without music.') : '';
    wake.style.setProperty('--part', state === 'loading' ? songPart * 100 + '%' : '100%');
    wake.disabled = state === 'loading' && !slow;
  };
  const timer = setInterval(say, 150), late = setTimeout(() => { slow = true; }, 10000);
  songReady.then(() => { state = 'ready'; }, () => { state = 'silent'; }).then(() => { clearTimeout(late); say(); clearInterval(timer); });
  // A tap anywhere counts: the song starts with it, so the menu has to open with it too.
  const go = () => { if (wake.disabled) return; menu.removeEventListener('click', go); clearInterval(timer); clearTimeout(late); box.remove(); $('buttons').hidden = false; $('start').focus({ preventScroll: true }); };
  menu.addEventListener('click', go);
  say();
}
if (SKIP_MENU) { menu.hidden = true; document.documentElement.classList.remove('menu'); scrollToStop(at, 'auto'); Moving.run(true); }
else {
  firstTap();
  build();
  document.fonts.load('78px Chango', 'Cocinita').then(() => { if (!menu.hidden) build(); }).catch(() => {}); // measured again once the logo font is there
  addEventListener('resize', () => { if (!menu.hidden) build(); });
  frame = requestAnimationFrame(tick);
}
if (parent !== window) requestAnimationFrame(() => parent.postMessage({ cookita: 'menu' }, '*')); // the menu is drawn: the loading sign of the first page goes (index.html)
}
