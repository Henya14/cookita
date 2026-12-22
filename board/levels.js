// Written by songs/levels.py. Song and clip loudness, and the game's sound output.
window.LOUDNESS = {"songs": {"M42": 0.955, "M47": 1.445, "M34": 0.575, "M23": 0.437, "M55": 1.514, "M58": 0.624, "M27": 0.355, "M48": 0.537, "M38": 0.359, "M52": 0.724, "M40": 0.543, "M12": 0.407, "M11": 0.417, "M18": 0.417, "M21": 0.412, "M39": 0.767, "M50": 0.822, "M9": 0.55, "M54": 0.891, "M45": 0.617, "M7": 0.832, "M5": 0.513}, "clips": {"blend0": 0.394, "blend1": 0.427, "boil0": 1.023, "boil1": 0.891, "boil2": 0.989, "boil3": 0.804, "bubble0": 1.096, "butter0": 1.161, "butter1": 1.462, "butter2": 1.603, "butter3": 1.334, "chop0": 1.493, "chop1": 1.462, "chop10": 0.977, "chop11": 0.804, "chop2": 1.57, "chop3": 1.49, "chop4": 1.534, "chop5": 1.459, "chop6": 1.334, "chop7": 0.716, "chop8": 0.716, "chop9": 0.813, "crack0": 0.55, "crack1": 1.346, "crack2": 1.471, "crack3": 1.739, "crunch0": 1.429, "cut0": 1.471, "cut1": 1.429, "cut2": 1.471, "cut3": 1.471, "cut4": 1.084, "fold0": 1.096, "fryA0": 1.756, "fryB0": 0.569, "fryC0": 0.422, "fryD0": 0.638, "fryE0": 0.891, "fryF0": 1.202, "kalimba0": 0.861, "peel0": 0.733, "peel1": 0.75, "peel2": 1.084, "plop0": 1.202, "pop0": 0.923, "pop1": 0.822, "pop2": 0.767, "pop3": 0.785, "pop4": 0.776, "pop5": 0.851, "scrape0": 0.923, "scrape1": 1.445, "scrape2": 1.799, "shake0": 1.576, "shake1": 2.163, "shake2": 1.576, "shake3": 1.576, "simmer0": 0.977, "slice0": 1.584, "squeeze0": 1.396, "swirl0": 0.18, "tink0": 0.891, "ui/level-up-short": 0.7, "ui/click-bubble-2": 1.096, "ui/back-4": 0.631}};
// Everything goes through two volume nodes (Options) into one limiter, so loud moments never crackle.
window.soundBus = (ac, volume = {music: 1, fx: 1}) => {
  if (ac.cookita) return ac.cookita;
  const limit = ac.createDynamicsCompressor(), trim = ac.createGain();
  limit.threshold.value = -3; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = .002; limit.release.value = .12;
  trim.gain.value = .82; // takes back the loudness this node adds by itself
  limit.connect(trim).connect(ac.destination);
  const bus = {};
  for (const k of ['music', 'fx']) { bus[k] = ac.createGain(); bus[k].gain.value = volume[k]; bus[k].connect(limit); }
  return ac.cookita = bus;
};
