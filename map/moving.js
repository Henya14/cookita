// The moving parts of the map: the sea behind the island and the clouds in front of it, each on one canvas.
// They used to be about 550 separately animated SVG parts, too much work for a phone, and they kept moving behind an open level.
// Each canvas is a bit taller than the screen and scrolls with the page, so fast scrolling never tears clouds and island apart.
const Moving = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), SPARE = .4; // room above and below the screen, in screen heights
  const MOST = 5e6; // pixels per canvas: big computer screens get a slightly softer picture instead of a slow one
  const world = document.getElementById('world'), layers = ['sea', 'clouds'].map(id => document.getElementById(id).getContext('2d'));
  let map = null, rows = [], sprites = {}, wave = null, scale = 0, unit = 0, tall = 0, top = -1, time = 0, last = 0, frame = 0, on = false;

  // map: {W, SIDE, height, waves: [{y, col, dir, secs}], shapes, shades}, all in the map's own units.
  function setMap(m) {
    map = m; rows = [];
    const from = -200 - Math.ceil(m.SIDE / 100) * 100;
    let d = `M${from} 0Q${from + 25} -12 ${from + 50} 0`;
    for (let x = from + 100; x <= m.W + m.SIDE + 140; x += 50) d += `T${x} 0`;
    wave = new Path2D(`${d}V70H${from}Z`);
    scale = 0; // measured again at the next draw
  }
  function measure() {
    const wide = world.clientWidth;
    if (!map || !wide) return false; // the menu is open: the map has no size yet
    unit = wide / (map.W + 2 * map.SIDE);
    const page = map.height * unit, want = Math.min(page, innerHeight * (1 + 2 * SPARE));
    if (scale && Math.abs(want - tall) < 1) return true;
    tall = want; top = -1;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(MOST / (wide * tall)));
    scale = unit * dpr; sprites = {};
    for (const { canvas } of layers) { canvas.width = Math.round(wide * dpr); canvas.height = Math.round(tall * dpr); canvas.style.height = tall + 'px'; }
    return true;
  }
  // Each kind of cloud is painted once, then only copied.
  const BIG = 1.18; // the largest cloud
  function sprite(shape, shade, mirrored) {
    const key = `${shape} ${shade} ${mirrored}`;
    if (sprites[key]) return sprites[key];
    const puffs = map.shapes[shape], line = 1.6 / unit / BIG; // 1.6 screen pixels
    const x0 = Math.min(...puffs.map(p => p[0] - p[2])) - 2, x1 = Math.max(...puffs.map(p => p[0] + p[2])) + 2;
    const y0 = Math.min(...puffs.map(p => p[1] - p[3])) - 2, y1 = Math.max(...puffs.map(p => p[1] + p[3])) + 2;
    const img = document.createElement('canvas'), c = img.getContext('2d'), k = scale * BIG;
    img.width = Math.ceil((x1 - x0) * k); img.height = Math.ceil((y1 - y0) * k);
    c.setTransform(mirrored ? -k : k, 0, 0, k, mirrored ? x1 * k : -x0 * k, -y0 * k);
    c.fillStyle = shade; c.strokeStyle = '#000000'; c.lineWidth = line;
    for (const [x, y, rx, ry, outlined] of puffs) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); if (outlined) c.stroke(); }
    return sprites[key] = { img, x: mirrored ? -x1 : x0, y: y0, w: img.width / k, h: img.height / k };
  }
  function draw() {
    if (!measure()) return;
    // Move the canvases only when the screen is about to leave them.
    const page = map.height * unit, seen = scrollY - world.offsetTop, slack = (tall - innerHeight) / 4;
    const best = Math.max(0, Math.min(page - tall, seen - (tall - innerHeight) / 2));
    if (top < 0 || Math.abs(best - top) > slack || seen < top || seen + innerHeight > top + tall) {
      top = Math.round(best);
      for (const { canvas } of layers) canvas.style.transform = `translateY(${top}px)`;
    }
    const [sea, sky] = layers, up = top / unit, down = up + tall / unit, { W, SIDE } = map, move = !calm.matches;
    for (const c of layers) c.setTransform(scale, 0, 0, scale, SIDE * scale, -up * scale);
    sea.fillStyle = '#4FAEDB'; sea.fillRect(-SIDE, up, W + 2 * SIDE, down - up);
    for (const { y, col, dir, secs } of map.waves) {
      if (y < up - 72 || y > down + 14) continue;
      const turn = move ? time / secs % 1 : 0, x = 100 * (dir < 0 ? 1 - turn : turn);
      sea.translate(x, y); sea.fillStyle = col; sea.fill(wave); sea.translate(-x, -y);
    }
    sky.clearRect(-SIDE, up, W + 2 * SIDE, down - up);
    for (const row of rows) {
      if (row.y < up - 110 || row.y > down + 130) continue;
      const slide = move ? row.dir * row.length * (time / row.secs % 1) : 0;
      for (const cloud of row.clouds) {
        const { x, y, k, shape, mirrored, start, secs, lift, shade, left } = cloud;
        for (const copy of [0, 1]) {
          let cx = x + slide - copy * row.dir * row.length;
          if (left) {
            const t = Math.max(0, Math.min(1, (time - left.at - .3) / 1.6)), fade = Math.max(0, Math.min(1, (time - left.at - .5) / 1.6));
            left.side[copy] ??= (cx < W / 2 ? -1 : 1) * (mirrored ? -k : k);
            cx += left.side[copy] * (W / 2 + SIDE + 120) * t * t; sky.globalAlpha = 1 - fade * fade;
          }
          if (cx < -SIDE - 130 || cx > W + SIDE + 130) continue;
          const s = sprite(shape, shade, mirrored), bob = move ? -lift * Math.cos(Math.PI * (time / secs + 2 * start)) : 0;
          sky.drawImage(s.img, cx + s.x * k, y + (s.y + bob) * k, s.w * k, s.h * k);
        }
        sky.globalAlpha = 1;
      }
    }
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 12) return; // 60 pictures a second are enough on a 120 Hz screen
    time += Math.min(.05, (now - last) / 1000); last = now;
    draw();
  }
  function run(yes) { // the map moves only while it can be seen
    on = yes; cancelAnimationFrame(frame);
    draw();
    if (on && !calm.matches) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  // Clouds below `edge` drift off to both sides.
  function part(edge) {
    if (calm.matches) rows.forEach(r => { r.clouds = r.clouds.filter(c => c.y <= edge); });
    else {
      const leaving = rows.flatMap(r => r.clouds.filter(c => c.y > edge));
      leaving.forEach(c => { c.left = { at: time, side: [] }; });
      setTimeout(() => rows.forEach(r => { r.clouds = r.clouds.filter(c => !leaving.includes(c)); }), 2600);
    }
    draw();
  }
  calm.addEventListener('change', () => run(on));
  addEventListener('scroll', () => { if (calm.matches || !on) draw(); }, { passive: true });
  addEventListener('resize', () => draw());
  return { setMap, setClouds(r) { rows = r; }, draw, run, part };
})();
