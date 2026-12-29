// Starts one dish: the first game stands still behind a tint, 3, 2, 1, then the song and the game start together.
// Shared by the game (play.html) and the phone test page (phone/index.html). Returns a function that stops it.
function playLevel(d, {canvas, count, sound, audio, done, leave}) {
  let alive = true;
  const nap = ms => new Promise(r => setTimeout(r, ms));
  const wait = async ms => { await nap(ms); while (alive && Toys.paused) await nap(50); }; // the countdown waits while the settings are open
  (async () => {
    // M5: bossa shopping loop on the final score.
    Toys.play(canvas, d.ids[d.only || 0], {...d, cook: true, song: {...d.song, url: d.song.url.replace('audio/', audio)}, results: {url: audio + 'M5.mp3'}, done, leave});
    count.innerHTML = ''; count.hidden = false;
    const slow = setTimeout(() => { if (alive) count.innerHTML = `<i>${window.tr ? tr('Loading the song…') : 'Loading the song…'}</i>`; }, 900);
    // Count only once the song is loaded and the strips have left the screen (map/strips.js).
    // A download can also hang without ever failing. After 15 seconds a tap starts the dish without music; the song joins in when it arrives.
    let tapped = false; const say = t => { count.innerHTML = `<i>${window.tr ? tr(t) : t}</i>`; };
    const tap = new Promise(r => { count.onclick = () => { if (count.dataset.tap) { tapped = true; r(); } }; });
    const offer = why => { if (alive) { window.problem?.(why); count.dataset.tap = '1'; say('Slow connection. Tap to start without music.'); } };
    const late = setTimeout(offer, 15000, 'song-slow');
    await Promise.all([Promise.race([Toys.hold(sound), tap]), wait(900)]);
    clearTimeout(slow); clearTimeout(late);
    if (!alive) return;
    if (!Toys.ready() && !tapped && navigator.onLine) { offer('song-failed'); await tap; } // the download broke off
    delete count.dataset.tap;
    if (!alive) return;
    if (!Toys.ready() && !tapped) { // no connection, and the song was never saved: say so instead of starting without music
      count.innerHTML = `<i>${window.tr ? tr('This song is not saved yet. Go online once to load it.') : 'This song is not saved yet. Go online once to load it.'}</i>`;
      return;
    }
    const blip = COUNT_SOUNDS.find(s => s.name === 'Pineapple blip'); // picked by Henrik
    for (const n of [3, 2, 1]) {
      if (!alive) return;
      count.innerHTML = `<b>${n}</b>`; if (sound) blip.play(sound, 3 - n);
      await wait(800);
    }
    if (!alive) return; // closed during the countdown: nothing starts any more
    count.hidden = true;
    Toys.go();
  })();
  return () => { alive = false; count.hidden = true; Toys.stop(); };
}
