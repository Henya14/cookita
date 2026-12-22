// Countdown sounds, made in code. play(ac, i): i = 0, 1, 2 for the 3, the 2, the 1.
(() => {
  // One note: pitch may slide from f to f2, then dies away over d seconds.
  function tone(ac, f, d, v, type = 'sine', f2 = f, wait = 0) {
    const t = ac.currentTime + .01 + wait, o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d * .6);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect((ac.cookita?.fx || ac.destination)); o.start(t); o.stop(t + d + .05);
  }
  // A short hiss around one pitch: the slap of a hand or the crack of wood.
  function noise(ac, f, d, v, q = 1.5) {
    const t = ac.currentTime + .01, n = ac.createBufferSource(), b = ac.createBuffer(1, Math.ceil(ac.sampleRate * d), ac.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2;
    const band = ac.createBiquadFilter(), g = ac.createGain();
    band.type = 'bandpass'; band.frequency.value = f; band.Q.value = q; g.gain.value = v; n.buffer = b;
    n.connect(band).connect(g).connect((ac.cookita?.fx || ac.destination)); n.start(t);
  }
  window.COUNT_SOUNDS = [
    {name: 'Wood blocks', say: 'Dry knock, like a spoon on a board. The 1 is higher.', play(ac, i) { const f = [820, 820, 1100][i]; tone(ac, f, .11, .5, 'triangle', f * .92); noise(ac, f * 2.4, .03, .5); }},
    {name: 'Bubble pops', say: 'Soft cartoon plop, rising.', play(ac, i) { const f = [260, 340, 460][i]; tone(ac, f, .16, .55, 'sine', f * 2.6); }},
    {name: 'Marimba', say: 'Warm mallet notes going up a chord.', play(ac, i) { const f = [392, 494, 587][i]; tone(ac, f, .6, .45); tone(ac, f * 4, .12, .12); }},
    {name: 'Steel drum', say: 'Beach sound, fits the islands.', play(ac, i) { const f = [523, 659, 784][i]; tone(ac, f * 1.04, .55, .3, 'sine', f); tone(ac, f * 2, .35, .18, 'sine', f * 2.01); tone(ac, f * 3.01, .18, .08); }},
    {name: 'Conga', say: 'Hand drum, Latin kitchen party. The 1 is a double slap.', play(ac, i) { const hit = wait => { tone(ac, 260, .22, .6, 'sine', 180, wait); }; hit(0); noise(ac, 900, .05, .45); if (i === 2) hit(.13); }},
    {name: 'Pot lids', say: 'Bright metal ting from the kitchen.', play(ac, i) { const f = [1180, 1180, 1570][i]; for (const [k, v] of [[1, .22], [2.76, .12], [5.4, .06]]) tone(ac, f * k, .5 / Math.sqrt(k), v); noise(ac, 6000, .04, .25); }},
    {name: 'Cowbell', say: 'Salsa count-in, cheeky.', play(ac, i) { const f = [540, 540, 680][i]; tone(ac, f, .25, .22, 'square', f); tone(ac, f * 1.48, .2, .16, 'square'); }},
    {name: 'Pineapple blip', say: 'The sound from the slicing game, when the dotted line pops up.', play(ac) { tone(ac, 520, .12, .45, 'triangle', 780 * 1.2); }},
  ];
})();
