// Smooth on old phones too: watches how long the pictures take and steps down to a lighter drawing when they come too slowly.
// steps: from best to lightest. use(step) is called for every change. Call the returned function once per picture with the time since the last one.
// last: the lightest step is only taken above this many ms a picture.
function makePace(name, steps, use, last = 0) {
  const FAST = 26, CRAWL = 100, WINDOW = 1200; // under 26 ms a picture is smooth enough; judged over 1.2 s at a time
  const key = 'cookita-pace-' + name;
  let now = 0, sum = 0, n = 0, slow = 0, before = 0, settled = false;
  // Start one step better than last time: that visit may only have had a bad moment.
  try { now = Math.max(0, Math.min(steps.length - 1, (+localStorage.getItem(key) || 0) - 1)); } catch {}
  const keep = () => { try { localStorage.setItem(key, now); } catch {} };
  const go = i => { now = i; keep(); use(steps[i]); };
  use(steps[now]);
  const tick = ms => {
    if (settled || !(ms > 0)) return;
    sum += Math.min(ms, 1000); n++;
    if (sum < WINDOW) return;
    const each = sum / n; sum = n = 0;
    // No faster after the last step: something else sets the speed (an iPhone in low power mode shows 30 a second). Take the better picture back.
    if (before && each > before * .92 && each < 50) { settled = true; go(now - 1); return; }
    before = 0;
    if (each > CRAWL && now < steps.length - 1) { slow++; if (slow > 1) go(steps.length - 1); return; } // far too slow: straight to the lightest
    if (each <= FAST) { slow = 0; keep(); return; } // smooth: the next visit tries one step better
    if (++slow < 2 || now === steps.length - 1 || (now === steps.length - 2 && each < last)) return; // one slow moment is not a slow phone
    slow = 1; before = each; go(now + 1);
  };
  tick.rest = () => { sum = n = slow = before = 0; }; // after a break
  return tick;
}
