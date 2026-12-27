// The moving parts of the map: the sea behind the island, everything that dances on it, and the clouds in front, each on one canvas.
// All of it dances to the map song (76 beats a minute), with one clock taken from the song itself. Before the first sound it dances at the same speed in silence.
// They used to be about 550 separately animated SVG parts, too much work for a phone, and they kept moving behind an open level.
// Each canvas is a bit taller than the screen and scrolls with the page, so fast scrolling never tears clouds and island apart.
const Moving = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), SPARE = .4; // room above and below the screen, in screen heights
  const MOST = 5e6; // pixels per canvas: big computer screens get a slightly softer picture instead of a slow one
  const world = document.getElementById('world'), layers = ['sea', 'dance', 'clouds'].map(id => document.getElementById(id).getContext('2d'));
  let seenAt = 0, map = null, rows = [], sprites = {}, wave = null, scale = 0, unit = 0, tall = 0, top = -1, time = 0, last = 0, frame = 0, on = false, sharp = 2, gap = 12, frozen = false, lively = true;
  let things = [], shut = 99, fog = -1e9, next = null, clock = null, pos = 0, beat = 0, cookies = [], posed = false;
  const BPM = 76, LATE = .03; // LATE: the song's first beat and the way to the ear, in seconds
  // From best to lightest: sharpness of the canvases, the shortest time between two pictures, and whether the cookies (SVG) dance too. The last one stands still.
  const pace = makePace('map', [[2, 12, 1], [1.5, 28, 0], [1, 28, 0], [1, 0, 0]], ([s, g, l]) => { sharp = s; gap = g; lively = !!l; frozen = !g; scale = 0; }, 50);

  // How each kind dances. c: left and right, one side per beat. h: height, down on the beat, up between two beats. eight: place in 8 beats, 0 to 2 pi.
  const D = Math.PI / 180, skew = (g, deg) => g.transform(1, 0, Math.tan(deg * D), 1, 0, 0);
  const MOVES = {
    tree: (g, c, h) => { skew(g, -9 * c); g.scale(1, .95 + .08 * h); },
    house: (g, c, h) => { skew(g, 6 * c); g.scale(1.04 - .05 * h, .93 + .12 * h); },
    place: (g, c, h) => { skew(g, 4.5 * c); g.scale(1.025 - .035 * h, .95 + .08 * h); },
    peak: (g, c, h) => { skew(g, 2 * c); g.scale(1, .97 + .05 * h); },
    small: (g, c) => g.rotate(15 * c * D),
    animal: (g, c, h) => { g.translate(0, -5 * h); g.rotate(5 * c * D); },
    boat: (g, c, h, eight, n) => { const a = eight + (n % 2) * Math.PI; g.translate(9 * Math.sin(a), -8 * Math.sin(2 * a)); g.rotate(5 * Math.cos(a) * D); }, // a lying figure of eight
    float: (g, c, h, eight, n) => { g.translate(6 * Math.sin(eight + n), -5 * h); g.rotate(4 * c * D); },
  };

  // map: {W, SIDE, height, waves: [{y, col, dir}], shapes, things: [{x, y, svg, how, n}]}, all in the map's own units.
  // A thing's feet are at x, y. svg can be a list; a part {x, y, svg} turns around that point. A host also has a face and its stop i.
  function setMap(m) {
    map = m; rows = []; things = m.things.map(t => ({...t, parts: [t.svg].flat().map(p => p.svg ? {...stamp(p.svg), at: p} : stamp(p))}));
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
    const dpr = Math.min(devicePixelRatio || 1, sharp, Math.sqrt(MOST / (wide * tall)));
    scale = unit * dpr; sprites = {}; for (const s of stamps.values()) s.pic = null;
    for (const { canvas } of layers) { canvas.width = Math.round(wide * dpr); canvas.height = Math.round(tall * dpr); canvas.style.height = tall + 'px'; }
    return true;
  }
  // A drawing (SVG text) becomes a small picture once, when it first comes near the screen. Equal drawings share it.
  const stamps = new Map(), ruler = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ruler.setAttribute('aria-hidden', 'true'); ruler.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden';
  function stamp(svg) {
    if (!stamps.has(svg)) stamps.set(svg, { svg, img: null, pic: null });
    return stamps.get(svg).self ??= { of: stamps.get(svg) };
  }
  function pictureOf({ of: s }) {
    if (s.pic) return s;
    if (!s.img) {
      if (!ruler.isConnected) document.body.append(ruler);
      ruler.innerHTML = `<g>${s.svg}</g>`;
      const b = ruler.firstChild.getBBox(); ruler.textContent = '';
      s.x = b.x - 5; s.y = b.y - 5; s.w = b.width + 10; s.h = b.height + 10; // 5: room for the outline
      s.img = new Image(); s.img.onload = () => { s.ready = true; if (frozen || calm.matches) requestAnimationFrame(draw); };
      s.img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${s.w * 3}" height="${s.h * 3}" viewBox="${s.x} ${s.y} ${s.w} ${s.h}">${s.svg}</svg>`);
    }
    if (!s.ready) return null;
    s.pic = document.createElement('canvas');
    s.pic.width = Math.ceil(s.w * scale * 1.1); s.pic.height = Math.ceil(s.h * scale * 1.1);
    s.pic.getContext('2d').drawImage(s.img, 0, 0, s.pic.width, s.pic.height);
    return s;
  }
  const faces = {};
  function faceOf(url) {
    if (!faces[url]) { const f = faces[url] = new Image(); f.onload = () => { f.ready = true; if (frozen || calm.matches) requestAnimationFrame(draw); }; f.src = url; }
    return faces[url].ready ? faces[url] : null;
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
    const [sea, floor, sky] = layers, up = top / unit, down = up + tall / unit, { W, SIDE } = map, move = !calm.matches && !frozen;
    const c = Math.cos(Math.PI * beat), h = Math.abs(Math.sin(Math.PI * beat)), eight = beat / 4 * Math.PI, whole = Math.floor(beat), part = beat - whole;
    const surge = move ? (whole + part * part * (3 - 2 * part)) * 12.5 % 100 : 0;
    for (const l of layers) l.setTransform(scale, 0, 0, scale, SIDE * scale, -up * scale);
    sea.fillStyle = '#4FB6E0'; sea.fillRect(-SIDE, up, W + 2 * SIDE, down - up);
    // Waves surge once per beat, one row to the right, the next to the left, and rise between the beats. After 8 beats they are one wave length on.
    for (const { y, col, dir } of map.waves) {
      if (y < up - 72 || y > down + 14) continue;
      const x = dir < 0 ? 100 - surge : surge, lift = move ? y - 7 * (dir < 0 ? h : 1 - h) : y;
      sea.translate(x, lift); sea.fillStyle = col; sea.fill(wave); sea.translate(-x, -lift);
    }
    floor.clearRect(-SIDE, up, W + 2 * SIDE, down - up);
    if (next) { // a ring spreads from the dish that comes next
      const t = move ? time / 1.6 % 1 : 0, q = 1 - (1 - t) ** 2, k = .85 + .5 * q;
      floor.globalAlpha = move ? 1 - q : .9; floor.strokeStyle = '#FFF3D6'; floor.lineWidth = 5; floor.beginPath(); floor.ellipse(next[0], next[1] + 2, 40 * k, 27 * k, 0, 0, Math.PI * 2); floor.stroke(); floor.globalAlpha = 1;
    }
    for (const t of things) {
      if (t.y < up - 20 || t.y > down + 160 || t.y < fog || t.i >= shut) continue; // far away, or under the clouds
      floor.save(); floor.translate(t.x, t.y);
      if (move) MOVES[t.how](floor, c, h, eight, t.n);
      if (t.face) { // the host's head, behind the edge of the boat
        const f = faceOf(t.face);
        if (f) { floor.save(); if (move) { floor.translate(0, -6 * h - 8); floor.rotate(13 * c * D); floor.translate(0, 8); } floor.drawImage(f, -32.5, -54.5, 65, 75); floor.restore(); }
      }
      for (const p of t.parts) {
        const s = pictureOf(p); if (!s) continue;
        if (p.at) { floor.save(); floor.translate(p.at.x, p.at.y); if (move) floor.rotate(time / 24 * 2 * Math.PI); }
        floor.drawImage(s.pic, s.x, s.y, s.w, s.h);
        if (p.at) floor.restore();
      }
      floor.restore();
    }
    // The cookies and Mama are SVG, so they can be tapped and stand in front. Cookies dance only where that costs nothing.
    const dancing = move && lively;
    if (dancing || posed) for (const { el, y, n } of cookies) if (!dancing) el.removeAttribute('transform'); else if (y > up && y < down) el.setAttribute('transform', `translate(0 ${(-4 * h).toFixed(1)}) rotate(${((n % 2 ? 3 : -3) * c).toFixed(2)})`);
    posed = dancing;
    const mama = document.querySelector('#mama > g');
    if (mama) mama.setAttribute('transform', move ? `translate(0 ${(-7 * h).toFixed(1)}) rotate(${(-11 * c).toFixed(1)} 0 -30)` : '');
    sky.clearRect(-SIDE, up, W + 2 * SIDE, down - up);
    for (const row of rows) {
      if (row.y < up - 110 || row.y > down + 130) continue;
      sky.translate(0, move ? 6 * ((row.y / 10 | 0) % 2 ? h : 1 - h) : 0);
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
      sky.setTransform(scale, 0, 0, scale, SIDE * scale, -up * scale);
    }
  }
  function tick(now) {
    pace(now - seenAt); seenAt = now;
    if (frozen && !rows.some(r => r.clouds.some(c => c.left))) { draw(); frame = 0; return; } // still, except while clouds leave
    frame = requestAnimationFrame(tick);
    if (now - last < gap) return; // at most 60 pictures a second, 30 on a slower phone
    const dt = (now - last) / 1000; time += Math.min(.05, dt); last = now; pos += Math.min(.1, dt);
    const song = clock;
    if (song && !song.paused && song.currentTime > 0) { const off = song.currentTime - pos; pos += Math.abs(off) > .12 ? off : off * .08; } // follow the song softly, its own clock moves in small jumps
    beat = Math.max(0, (pos - LATE) * BPM / 60);
    draw();
  }
  function run(yes) { // the map moves only while it can be seen
    on = yes; cancelAnimationFrame(frame);
    draw();
    if (on && !calm.matches) { pace.rest(); last = seenAt = performance.now(); frame = requestAnimationFrame(tick); }
  }
  // Clouds below `edge` drift off to both sides.
  function part(edge) {
    if (calm.matches) rows.forEach(r => { r.clouds = r.clouds.filter(c => c.y <= edge); });
    else {
      const leaving = rows.flatMap(r => r.clouds.filter(c => c.y > edge));
      leaving.forEach(c => { c.left = { at: time, side: [] }; });
      setTimeout(() => rows.forEach(r => { r.clouds = r.clouds.filter(c => !leaving.includes(c)); }), 2600);
      if (frozen && on) run(true);
    }
    draw();
  }
  calm.addEventListener('change', () => run(on));
  addEventListener('scroll', () => { if (calm.matches || !on || frozen) draw(); }, { passive: true });
  addEventListener('resize', () => draw());
  return { setMap, setClouds(r) { rows = r; }, draw, run, part,
    set song(a) { clock = a; }, set next(p) { next = p; }, // next: where the ring is, or null
    close(i, y) { shut = i; fog = y; }, // hosts from stop i on, and everything above y, are under the clouds
    dancers(list) { cookies = list; posed = true; }, get beat() { return beat; }, get count() { return things.length; } };
})();
