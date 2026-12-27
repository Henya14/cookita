// Playing without a connection: starts sw.js and runs "Save all songs" in the Options. Not in the phone app, which has every file already.
const Offline = (() => {
  const box = document.getElementById('offline'), button = box.querySelector('button'), note = box.querySelector('p');
  const SIZE = 67; // MB, all songs together
  const songOf = i => new URL('../board/' + DISHES[LEVELS[i]].song.url, location.href).href;
  const all = [...new Set([...LEVELS.map((_, i) => songOf(i)), ...[...Object.values(FILES), 'M5'].map(id => new URL(`../board/audio/${id}.mp3`, location.href).href)])];
  let state = '', have = 0, busy = false;
  let can = 'serviceWorker' in navigator && 'caches' in window && location.protocol.startsWith('http') && !window.Capacitor?.isNativePlatform?.();
  const missing = async () => { const c = await caches.open('cookita-music'), there = await Promise.all(all.map(u => c.match(u))); have = there.filter(Boolean).length; return all.filter((_, i) => !there[i]); };
  function say() {
    button.textContent = tr(`Save all songs (${SIZE} MB)`);
    button.hidden = busy || have === all.length;
    note.textContent = have === all.length ? tr('All songs are saved. You can play offline.')
      : busy ? tr(`Saving songs: ${have} of ${all.length}`)
      : state === 'full' ? tr(`Not enough space. ${have} of ${all.length} songs are saved.`)
      : state === 'network' ? tr(`No connection. ${have} of ${all.length} songs are saved.`)
      : tr('To play without internet. The songs of open dishes save themselves.');
  }
  const save = (worker, url) => new Promise(done => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = e => done(e.data);
    setTimeout(done, 600000, 'network'); // the browser may stop the worker without an answer
    worker.postMessage({ type: 'save', url }, [port2]);
  });
  async function saveAll() {
    if (busy) return; // a double tap starts it once
    busy = true; state = ''; say();
    try {
      navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear the songs by itself
      const { active } = await navigator.serviceWorker.ready;
      for (const url of await missing()) { // one after the other; what is saved stays, so a new try goes on from here
        let answer = await save(active, url);
        if (answer === 'network') answer = await save(active, url); // it may have joined a download that was just breaking off
        if (answer !== 'saved') { state = answer; break; }
        await missing(); say(); // counts what is really stored: other songs may be saving at the same time
      }
      await missing(); // what is really there
    } catch { state = 'network'; }
    busy = false; say();
  }
  // The worker, or null if it is not there within 8 seconds. Asked again every time: on a slow phone it may only come later.
  const worker = () => can ? Promise.race([navigator.serviceWorker.ready.then(r => r.active), new Promise(r => setTimeout(r, 8000, null))]) : Promise.resolve(null);
  // One song, stored on the phone where that is possible, otherwise kept by the browser as usual. Answers 'saved', 'loaded', 'full' or 'network'.
  async function keep(url, load = true) {
    try {
      const w = await worker();
      if (w) return await (await caches.open('cookita-music')).match(url) ? 'saved' : await save(w, url);
      if (load) await (await fetch(url)).arrayBuffer();
      return 'loaded';
    } catch { return 'network'; }
  }
  // The songs of all open dishes, one after the other: the newest dish first, that is the one played next.
  // Then the menu's own songs, which were loaded before sw.js was there on a first visit.
  // One download that breaks off must not end this for the whole visit: it is tried again a little later, a few times.
  const AGAIN = [5, 20, 60]; // seconds
  let running = false, again = false, tries = 0, timer = 0;
  async function round() {
    if (running) { again = true; return; }
    running = true; clearTimeout(timer);
    let failed = false;
    do {
      again = failed = false;
      const open = [...LEVELS.keys()].filter(i => i <= done).reverse().map(songOf), own = all.filter(u => [...Object.values(FILES), 'M5'].some(id => u.endsWith(`/${id}.mp3`)));
      const list = navigator.connection?.saveData ? open.slice(0, 1) : [...new Set([...open, ...own])];
      for (const url of list) {
        if (again) break; // a new dish has opened: its song goes first
        const answer = await keep(url, !can && open.includes(url)); // worker still on its way: wait for it, or the song would be loaded twice
        if (answer === 'full') break; // no space: trying again would not help
        if (answer === 'network' || can && answer !== 'saved') { failed = true; break; }
      }
    } while (again);
    running = false;
    if (failed && tries < AGAIN.length) timer = setTimeout(round, AGAIN[tries++] * 1000);
  }
  const aheadOpen = () => { tries = 0; return round(); };
  songReady.catch(() => {}).then(aheadOpen); // after the menu song, so they don't slow it down
  addEventListener('online', aheadOpen);
  if (can) {
    button.onclick = saveAll;
    navigator.serviceWorker.register('../sw.js').then(async () => {
      box.hidden = false;
      (await navigator.serviceWorker.ready).active.postMessage({ type: 'refresh' });
      await missing(); say();
    }).catch(() => { can = box.hidden ? false : can; }); // not allowed here, for example inside another site's frame: the game works as before, online
  }
  return {
    say,
    open() { if (can) missing().then(say).catch(() => {}); },
    ahead: i => keep(songOf(i)), // while the scene is open the song is already on its way
    aheadOpen,
  };
})();
