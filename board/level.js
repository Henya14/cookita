// Starts one dish: the first game stands still behind a tint, 3, 2, 1, then the song and the game start together.
// Shared by the game (play.html) and the phone test page (phone/index.html). Returns a function that stops it.
function playLevel(d, {canvas, count, sound, audio, done}) {
  let alive = true;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  (async () => {
    // M5: bossa shopping loop on the final score.
    Toys.play(canvas, d.ids[d.only || 0], {...d, cook: true, song: {...d.song, url: d.song.url.replace('audio/', audio)}, results: {url: audio + 'M5.mp3'}, done});
    count.innerHTML = ''; count.hidden = false;
    const slow = setTimeout(() => { if (alive) count.innerHTML = `<i>${window.tr ? tr('Loading the song…') : 'Loading the song…'}</i>`; }, 900);
    // Count only once the song is loaded and the menu song has faded out (0.3 s, OUT in the map page).
    await Promise.all([Toys.hold(sound), wait(400)]);
    clearTimeout(slow);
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
