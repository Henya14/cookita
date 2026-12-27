// Henrik's screen transition "grow and fade" (sandbox/animations/transition.html, the left one; picked by him 2026-12-22):
// 8 strips cover the screen from top to bottom, then leave the same way.
// Use: Strips.run(swap): covers the screen, calls swap() while nothing can be seen (it may return a promise), then uncovers. Runs once at a time.
// Changed from the sandbox: cocoa instead of grey, and covering takes one beat of the map song (0.79 s instead of 1.0 s).
{
const N = 8, BEAT = 60000 / 76, MS = 300, STEP = (BEAT - MS) / (N - 1), still = matchMedia('(prefers-reduced-motion: reduce)');
const AWAY = {opacity: 0, transform: 'scale(.8)'}, THERE = {opacity: 1, transform: 'scale(1)'};
const box = document.createElement('div'); box.id = 'strips'; box.hidden = true; box.innerHTML = '<i></i>'.repeat(N); document.body.append(box);
const strips = [...box.children], rest = ms => new Promise(r => setTimeout(r, ms));
let busy = false;
async function move(from, to) {
  const old = strips.flatMap(e => e.getAnimations());
  strips.forEach((e, i) => e.animate([from, to], {duration: MS, delay: i * STEP, easing: 'ease', fill: 'both'}));
  old.forEach(a => a.cancel());
  await rest(BEAT + 30);
}
window.Strips = {
  get busy() { return busy; },
  async run(swap) {
    if (busy) return; // a double tap runs it once
    if (still.matches) return swap();
    busy = true; box.hidden = false;
    try { await move(AWAY, THERE); await Promise.race([swap(), rest(3000)]); await move(THERE, AWAY); } // never waits longer than 3 seconds behind the strips
    finally { box.hidden = true; strips.forEach(e => e.getAnimations().forEach(a => a.cancel())); busy = false; }
  },
};
}
