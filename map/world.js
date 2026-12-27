// The island: everything that is painted under the stops. World() gives back the ground, which never moves, and the list of things that dance on it.
// moving.js paints the dancers on one canvas: moving a few hundred SVG parts for every picture was too much work for a phone.
// Always daytime (Henrik, 2026-12-22): a night in the middle did not fit the dishes. The version with evening, night and sunrise is in git: d3d6bc1.
// The ground is a row of hills, each in front of the one above it, and every dish has its own place beside its cookie.
// Shapes are SVG strings with their feet at 0 0.
{
const L = '#4A1B0C', INK = `stroke="${L}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const P = (d, f, x = INK) => `<path d="${d}" fill="${f}" ${x}/>`;
const R = (x, y, w, h, f, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${INK}/>`;
const E = (x, y, a, b, f, x2 = INK) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${x2}/>`;
const S = (d, col = L, w = 2.5, o = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const at = (x, y, s, k = 1, flip = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(k * flip).toFixed(2)} ${k.toFixed(2)})">${s}</g>`;
const times = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
const FLAT = 'stroke="none"';
const shadow = (w, x = 0) => `<ellipse cx="${x}" cy="1" rx="${w}" ry="${(w * .2).toFixed(1)}" fill="${L}" opacity=".18"/>`;

// ---------- small things, used many times ----------
const roof = (x, y, w, h, f) => P(`M${x - 4} ${y}L${x + w * .2} ${y - h}H${x + w * .8}L${x + w + 4} ${y}Z`, f) + S(`M${x + w * .25} ${y - h + 4}H${x + w * .6}`, '#FFFFFF', 2.5, .45);
const win = (x, y, w = 8, h = 10) => R(x, y, w, h, '#8ED2F0', 1.5) + S(`M${x + w / 2} ${y}v${h}`, L, 1.5);
const awning = (x, y, w, a, b, n = 6) => times(n, i => { const s = w / n; return P(`M${x + i * s} ${y}h${s}v9q${-s / 2} 9 ${-s} 0Z`, i % 2 ? b : a); });
const flag = (x0, y0, x1, y1, n, lit) => { const mx = (x0 + x1) / 2, my = Math.max(y0, y1) + 9, q = t => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1];
  return S(`M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`, L, 1.5) + times(n, i => { const [x, y] = q((i + .5) / n), c = ['#FF5A4F', '#FFD166', '#4FC3D9', '#FF8FB3'][i % 4]; return lit ? E(x, y + 3, 2.8, 3.4, '#FFE27A', `stroke="${L}" stroke-width="1.5"`) : P(`M${x - 3.5} ${y}h7l-3.5 7Z`, c, `stroke="${L}" stroke-width="1.5"`); }); };
const frond = (x, y, l, a, f) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0Q${l * .5} ${-l * .5} ${l} ${l * .12}Q${l * .5} ${-l * .06} 0 0Z" fill="${f}" ${INK}/>`;
const palm = (h = 46, fruit = '#8A4B2F') => shadow(h * .3) + P(`M-3.5 0Q-1 ${-h * .5} 5 ${-h}H10Q5 ${-h * .5} 4 0Z`, '#B9793F') + S(`M-1 ${-h * .3}h5M1 ${-h * .52}h5M4 ${-h * .74}h4`, L, 1.5)
  + [[158, '#2F9A48'], [205, '#48B85C'], [255, '#2F9A48'], [-62, '#2F9A48'], [-20, '#48B85C'], [24, '#2F9A48']].map(([a, f]) => a > 90 ? `<g transform="translate(15 0) scale(-1 1)">${frond(7.5, -h, h * .56, 180 - a, f)}</g>` : frond(7.5, -h, h * .56, a, f)).join('') + E(5, -h + 4, 3.6, 3.6, fruit) + E(11, -h + 5, 3.6, 3.6, fruit);
const tree = (r, a = '#3FA04A', b = '#5BBE5A') => shadow(r * .8) + R(-r * .13, -r * .8, r * .26, r * .8, '#8A5A33')
  + P(`M${-r} ${-r * .8}a${r * .5} ${r * .5} 0 0 1 ${r * .28} ${-r * .8}a${r * .74} ${r * .7} 0 0 1 ${r * 1.44} 0a${r * .5} ${r * .5} 0 0 1 ${r * .28} ${r * .8}q${-r} ${r * .42} ${-2 * r} 0Z`, a)
  + `<ellipse cx="${-r * .22}" cy="${-r * 1.5}" rx="${r * .42}" ry="${r * .3}" fill="${b}"/>` + S(`M${r * .2} ${-r * .95}q${r * .22} ${r * .2} ${r * .44} 0`, L, 2, .55);
const leafy = r => shadow(r) + [[-70, '#2F8F4E'], [70, '#2F8F4E'], [-34, '#48B060'], [34, '#48B060'], [0, '#5CC46C']].map(([a, f]) => `<ellipse transform="rotate(${a})" cx="0" cy="${-r * .95}" rx="${r * .36}" ry="${r * .95}" fill="${f}" stroke="${L}" stroke-width="2"/>`).join('');
const house = (c, r, two) => { const h = two ? 30 : 19; return shadow(17) + R(-14, -h, 28, h, c) + `<rect x="-12.5" y="-6" width="25" height="5" fill="${L}" opacity=".14"/>` + roof(-14, -h, 28, 13, r) + R(-3.5, -11, 7, 11, '#8A4B2F', 3) + win(-11.5, -h + 4, 5.5, 6.5) + win(6, -h + 4, 5.5, 6.5); };
const tuft = f => S('M-5 0q-1-6-4-8M0 0q0-7 0-10M5 0q1-6 4-8', f, 2.5);
const flower = f => S('M0 0v-7', '#3F9A3A', 2.5) + times(5, i => `<circle cx="${Math.cos(i * 1.257) * 3.4}" cy="${-10 + Math.sin(i * 1.257) * 3.4}" r="2.6" fill="${f}"/>`) + '<circle cy="-10" r="2.2" fill="#FFD166"/>';
const rock = P('M-11 0Q-12 -9 -4 -11Q6 -13 11 -4L12 0Z', '#CBBFD9') + S('M-5 -7q4-2 7 0', '#FFFFFF', 2, .7);
const llama = (f = '#FFF6E6') => shadow(12) + P('M-10 0V-10Q-13 -20 -3 -20H4L6 -33Q6 -38 11 -38Q18 -37 17 -31L13 -29Q13 -22 11 -14V0H7V-9H-5V0Z', f) + P('M8 -37l0-5l3 4Z', f) + P('M-7 -20.500H3V-12H-7Z', '#FF5A6E') + S('M-7 -16H3', '#FFD166', 2) + `<circle cx="13" cy="-33" r="1.3" fill="${L}"/>`;
const mount = (w, h, f) => P(`M${-w} 0L${-w * .16} ${-h * .94}Q0 ${-h * 1.06} ${w * .16} ${-h * .94}L${w} 0Z`, f) + `<path d="M${w * .16} ${-h * .94}L${w} 0H${w * .3}Q${w * .34} ${-h * .5} ${w * .03} ${-h * .99}Z" fill="${L}" opacity=".14"/>`
  + P(`M${-w * .42} ${-h * .64}L${-w * .16} ${-h * .94}Q0 ${-h * 1.06} ${w * .16} ${-h * .94}L${w * .42} ${-h * .64}L${w * .22} ${-h * .7}L${w * .08} ${-h * .54}L${-w * .1} ${-h * .7}L${-w * .26} ${-h * .56}Z`, '#FFFFFF');
const tent = (a, b, w = 34) => R(-w / 2 + 3, -20, 3, 20, '#8A4B2F', 0) + R(w / 2 - 6, -20, 3, 20, '#8A4B2F', 0) + R(-w / 2 + 2, -11, w - 4, 11, '#C98A4B') + P(`M${-w / 2 - 2} -20L${-w / 2 + 6} -32H${w / 2 - 6}L${w / 2 + 2} -20Z`, a) + awning(-w / 2 - 2, -20, w + 4, a, b, 4);
const table = (cols) => cols.map((f, i) => E((i - (cols.length - 1) / 2) * 7.5, -13, 3.8, 3.6, f, `stroke="${L}" stroke-width="1.8"`)).join('');

// ---------- one place per dish ----------
const PLACES = [
  // 1 Piña colada: beach bar with a pineapple on the roof
  () => shadow(42) + at(-37, 2, palm(58)) + R(-24, -38, 4, 38, '#A8693A', 1) + R(24, -38, 4, 38, '#A8693A', 1) + R(-27, -19, 58, 19, '#D98E4A') + S('M-22 -11H26M-22 -5H26', L, 1.5, .4) + E(-10, -22, 4, 5, '#FFD23F') + P('M4 -29h10l-3 7h-4Z', '#FFF6D8') + S('M10 -29l4-7', '#FF5A6E', 2.5) + E(21, -22, 4, 4, '#FF7F50')
    + P('M-34 -35Q-22 -58 -10 -62H14Q26 -58 38 -35L30 -31L22 -35L14 -31L6 -35L-2 -31L-10 -35L-18 -31L-26 -35Z', '#F0C35A') + S('M-20 -40l6-14M-4 -40l3-17M12 -40l-2-17M27 -40l-7-13', L, 1.5, .5)
    + E(2, -73, 9, 12, '#FFB92E') + S('M-4 -78l12 10M-5 -71l9 8M8 -79l-12 11M9 -72l-9 8', L, 1.3, .55) + P('M2 -83Q-9 -90 -8 -98Q-1 -96 2 -90Q5 -99 12 -98Q13 -89 2 -83Z', '#43B05C'),
  // 2 Limonada: juice kiosk under a giant lime
  () => shadow(34) + at(-33, 0, `${S('M0 0V-40', '#FFF3D6', 3)}${P('M-20 -36Q0 -62 20 -36Q13 -40 7 -36Q0 -41 -7 -36Q-13 -40 -20 -36Z', '#FF6F61')}${P('M-7 -36Q0 -60 7 -36Q0 -41 -7 -36Z', '#FFF3D6')}`) + R(-22, -40, 46, 40, '#FFE07A') + R(-17, -30, 36, 14, '#5A3A2A') + table(['#A9D64B', '#FFD23F', '#A9D64B', '#FF8A4B'].map(f => f)).replace(/cy="-13"/g, 'cy="-19"') + R(-26, -16, 54, 6, '#FFF3D6') + awning(-26, -42, 54, '#3FB36B', '#FFF6E0', 6)
    + E(1, -60, 19, 19, '#7CC243') + E(1, -60, 14.5, 14.5, '#EAF7B4', FLAT) + times(8, i => `<path transform="translate(1 -60) rotate(${i * 45})" d="M0 -2L4.200 -11.500Q0 -14.500 -4.200 -11.500Z" fill="#B7DE58"/>`) + S('M-10 -70q4-5 9-5', '#FFFFFF', 3, .8),
  // 3 Bolón de verde: garden house between plantains
  () => shadow(38) + [-30, 33].map((x, k) => at(x, 2, R(-3, -30, 6, 30, '#9FB85A') + [[-20, 34], [-60, 36], [-100, 34]].map(([a, l], i) => frond(0, -28, l, a, i % 2 ? '#3FA653' : '#59C268')).join('') + `<g transform="scale(-1 1)">${frond(0, -28, 32, -12, '#3FA653')}</g>` + times(3, i => P(`M${2 + i * 3.500} -25q5 6 1 13q-4-5-1-13Z`, '#B9DB4E')), 1, k ? 1 : -1)).join('')
    + R(-19, -30, 40, 30, '#FFF0D0') + roof(-20, -30, 42, 20, '#E9673F') + R(-5, -19, 12, 19, '#3D8F8A', 5) + win(-15, -22, 8, 9) + win(9.5, -22, 8, 9) + E(1, -56, 11, 10.5, '#D6A13C') + `<path d="M-4 -58h.1M3 -61h.1M4 -53h.1M-2 -51h.1" stroke="#8A5A1C" stroke-width="3" stroke-linecap="round"/>` + S('M-5 -61q2-3 5-4', '#FFFFFF', 2.5, .7),
  // 4 Arepa: yellow street corner with a griddle
  () => shadow(42) + R(-38, -46, 30, 46, '#58B7D9') + roof(-38, -46, 30, 12, '#E9673F') + win(-33, -38, 8, 11) + win(-21, -38, 8, 11) + R(-27, -17, 10, 17, '#8A4B2F', 4) + R(-8, -56, 44, 56, '#FFC93F') + roof(-9, -56, 46, 15, '#D9533A') + win(-1, -46, 9, 13) + win(20, -46, 9, 13) + R(-4, -31, 36, 4, '#FFF3D6') + S('M0 -31v-6M7 -31v-6M14 -31v-6M21 -31v-6M28 -31v-6M-2 -37H31', L, 1.6) + R(0, -20, 12, 20, '#3D8F8A', 5)
    + R(16, -11, 26, 11, '#5A4A6A') + E(29, -12, 15, 4.500, '#3C3350') + E(23, -14, 5.500, 2.800, '#FFF0C4') + E(34, -14, 5.500, 2.800, '#FFE09A') + S('M24 -21q-3-4 0-7M33 -21q-3-4 0-7', '#FFFFFF', 2.500, .8),
  // 5 Alfajores: pink sweet shop, a huge alfajor on top
  () => shadow(38) + R(-32, -42, 64, 42, '#FF9FBB') + `<path d="M-30 -7H30V-1H-30Z" fill="${L}" opacity=".13"/>` + R(-26, -24, 21, 17, '#D5F3FA') + E(-20, -11, 4, 2.500, '#C98A4B') + E(-11, -11, 4, 2.500, '#C98A4B') + E(-15.500, -15, 4, 2.500, '#FFF3D6') + R(6, -24, 16, 24, '#B8447A', 7) + `<circle cx="18" cy="-11" r="1.600" fill="#FFD166"/>` + awning(-35, -42, 70, '#FFFFFF', '#E8568C', 7) + P('M-30 -42Q-26 -56 0 -56Q26 -56 30 -42Z', '#FFC4D6')
    + E(0, -58, 24, 8, '#E3AE68') + P('M-24 -66V-59Q0 -46 24 -59V-66Z', '#A8622E') + S('M-22 -61q4 5 8 3q5 5 10 1q5 5 10 0q5 3 14-3', '#C97B36', 3) + E(0, -68, 24, 9, '#EFC384') + E(0, -69, 17, 5.500, '#FFF9EC', FLAT) + times(7, i => `<circle cx="${-13 + i * 4.400}" cy="${-69 + (i % 2) * 2.500}" r="1.200" fill="#FFFFFF"/>`),
  // 6 Empanadas: market under the mountains, with a llama
  () => at(-34, 3, tent('#E8443A', '#FFF3D6')) + at(-34, 3, table(['#FFB627', '#FF7F2A', '#A9D64B'])) + at(4, 8, tent('#6B4AA0', '#FFD166')) + at(4, 8, table(['#D9487D', '#FFD166', '#D9487D'])) + at(36, 6, llama()),
  // 7 Maito: hut on stilts with a fish on a leaf
  () => shadow(34) + S('M-22 0V-16M-7 0V-16M9 0V-16M24 0V-16', '#7A4A28', 5) + R(-29, -21, 60, 6, '#A8693A') + S('M31 -18L42 0M27 -15L37 1M33 -12l5 0M36 -6l5 0', '#7A4A28', 2.500) + R(-21, -40, 44, 20, '#D9A05A') + S('M-21 -33H23M-21 -27H23', L, 1.300, .4) + R(-5, -35, 11, 15, '#5A3420', 1) + win(11, -35, 8, 8) + P('M-32 -37Q-14 -68 1 -70Q18 -68 34 -37L26 -40L18 -36L9 -40L1 -36L-8 -40L-16 -36L-24 -40Z', '#8DBB4B') + S('M-14 -44l6-15M1 -44v-19M16 -44l-6-15', L, 1.500, .45)
    + frond(-22, -66, 48, -12, '#3FA653') + P('M-10 -74Q2 -85 14 -74L22 -80V-68L14 -73Q2 -64 -10 -74Z', '#FF9A5A') + `<circle cx="-3" cy="-75.500" r="1.500" fill="${L}"/>`,
  // 8 Ceviche: blue beach stand with a shrimp
  () => shadow(36) + R(-29, -34, 60, 34, '#3BA7D6') + R(-24, -28, 50, 13, '#1D5C80') + table(['#FF8A6B', '#A9D64B', '#FFF3D6', '#FF8A6B']).replace(/cy="-13"/g, 'cy="-18"') + R(-33, -15, 68, 6, '#FFF3D6') + awning(-33, -37, 68, '#FFFFFF', '#2E8FC4', 7)
    + P('M14 -49Q24 -72 4 -76Q-16 -77 -19 -60Q-20 -48 -7 -46Q-12 -52 -8 -58Q-3 -65 5 -61Q10 -57 5 -47Z', '#FF8063') + P('M5 -47L-2 -40L8 -42L15 -38L14 -49Z', '#FF9F80') + S('M-8 -58L-15 -66M-2 -63L-5 -74M6 -60L12 -70', L, 1.800, .6) + `<circle cx="-13" cy="-57" r="1.700" fill="${L}"/>` + S('M-18 -55q-10 2-12 10M-16 -51q-7 4-7 10', L, 1.800),
  // 9 Açaí: tall palms full of purple berries
  () => [[-25, 62, -1], [22, 72, 1], [-2, 50, 1]].map(([x, h, f]) => at(x, 2, palm(h, '#5B2E8C'), 1, f) + at(x + f * 6, 2 - h + 13, times(8, i => E((i % 3) * 5 - 5, Math.floor(i / 3) * 5.500, 3.600, 3.600, i % 2 ? '#7B3FB0' : '#5B2E8C', `stroke="${L}" stroke-width="1.600"`)))).join('') + P('M-13 -9H15L11 5H-9Z', '#D99A4B') + S('M-11 -4H13M-10 1H12', L, 1.300, .5) + times(5, i => E(-8 + i * 4.600, -11 - (i % 2) * 2, 3.600, 3.600, i % 2 ? '#7B3FB0' : '#5B2E8C', `stroke="${L}" stroke-width="1.600"`)),
  // 10 Colada morada: white church, a steaming purple pot
  () => shadow(38) + [-28, 12].map(x => R(x, -60, 16, 60, '#FFF6E6') + P(`M${x - 2} -60Q${x + 8} -80 ${x + 18} -60Z`, '#8A62C9') + S(`M${x + 8} -72v-8M${x + 5} -77h6`, L, 2) + win(x + 4.500, -53, 7, 11) + win(x + 4.500, -34, 7, 9)).join('') + R(-13, -44, 26, 44, '#FFE9C9') + P('M-15 -44L0 -58L15 -44Z', '#8A62C9') + E(0, -34, 5.500, 5.500, '#FFD95E') + R(-6.500, -20, 13, 20, '#8A4B2F', 7)
    + at(38, 3, S('M-4 -21q-4-5 0-9M4 -21q-4-5 0-9', '#FFFFFF', 2.500, .8) + P('M-11 -14H11Q12 0 0 0Q-12 0 -11 -14Z', '#C0563A') + E(0, -14, 11.500, 3.500, '#7B2F9A')),
  // 11 Brigadeiro: party pavilion with balloons
  () => shadow(38) + [[-36, -62, '#FF5A6E'], [-25, -74, '#4FC3D9'], [36, -64, '#FFD166'], [27, -77, '#FF8FB3']].map(([x, y, f]) => S(`M${x} ${y + 9}Q${x * .8} ${y + 26} ${x * .7} -34`, L, 1.300) + E(x, y, 8, 9.500, f) + S(`M${x - 4} ${y - 3}q1-3 3-3`, '#FFFFFF', 2, .8)).join('') + R(-28, -5, 56, 7, '#FFE0B8') + S('M-22 -5V-32M-8 -5V-32M8 -5V-32M22 -5V-32', '#FFF6E6', 5) + P('M-32 -32Q-24 -56 0 -60Q24 -56 32 -32Z', '#E8568C') + P('M-11 -32Q-9 -54 0 -60Q9 -54 11 -32Z', '#FFF3D6') + flag(-30, -31, 30, -31, 8, 1)
    + E(0, -66, 7.500, 7.500, '#6B3420') + S('M-4 -69l2 2M1 -71l1 2M3 -66l2 1M-3 -64l2-1', '#FFD166', 2) + P('M-11 -8h22l-3-6h-16Z', '#FFFFFF') + times(3, i => E(-6 + i * 6, -16, 3.200, 3.200, '#6B3420', `stroke="${L}" stroke-width="1.500"`)),
  // 12 Encebollado: lighthouse over the fishing boats
  () => shadow(30) + P('M-13 0L-8 -68H8L13 0Z', '#FFF6E6') + P('M-12 -13L-10.800 -28H10.800L12 -13Z', '#F0524A') + P('M-9.700 -43L-8.700 -57H8.700L9.700 -43Z', '#F0524A') + R(-12, -72, 24, 5, '#5A4A6A') + R(-7, -88, 14, 16, '#FFE27A') + P('M-10 -88Q0 -102 10 -88Z', '#F0524A') + R(-4, -11, 8, 11, '#8A4B2F', 4)
    + at(-34, 4, S('M2 -10V-34', L, 2.500) + P('M4 -32Q18 -24 16 -12H4Z', '#FFF3D6') + P('M-17 -9H19L13 2H-11Z', '#2E8FC4') + S('M-13 -5H15', '#FFFFFF', 2)),
  // 13 Pão de queijo: bakery with a glowing oven
  () => shadow(38) + R(16, -74, 11, 26, '#8A4B4F') + [[21, -82, 6], [27, -92, 8]].map(([x, y, r]) => E(x, y, r, r * .85, '#FFF6E6')).join('') + R(-32, -46, 64, 46, '#C9683F') + times(9, i => `<rect x="${-27 + (i * 23) % 52}" y="${-41 + (i % 5) * 8}" width="8" height="3" fill="#A34E30"/>`) + P('M-37 -46L-22 -62H22L37 -46Z', '#5A3D7A') + R(-26, -34, 30, 21, '#FFD95E') + S('M-26 -23H4', L, 2) + [-20, -11, -2].map(x => E(x, -26, 3.800, 3, '#F0A838', `stroke="${L}" stroke-width="1.600"`) + E(x, -16, 3.800, 3, '#F0A838', `stroke="${L}" stroke-width="1.600"`)).join('') + R(12, -27, 14, 27, '#7A3E1D', 7) + awning(-30, -37, 38, '#FFF3D6', '#5FA8A0', 5)
    + E(-6, -64, 13, 9.500, '#FFC352') + S('M-13 -67q5-4 11-3', '#FFFFFF', 2.500, .8) + S('M-6 -61q4 1 7-2', L, 1.500, .5),
  // 14 Coxinha: festival with a Ferris wheel
  () => [shadow(38) + S('M-20 0L-3 -46L14 0', '#FFF6E6', 5) + S('M-20 0L-3 -46L14 0', L, 1.500, .5), {x: -3, y: -48, svg: `<circle r="33" fill="none" stroke="${L}" stroke-width="6"/><circle r="33" fill="none" stroke="#FF8FB3" stroke-width="2.600"/>${times(4, i => `<path transform="rotate(${i * 45})" d="M-33 0H33" stroke="${L}" stroke-width="2"/>`)}${times(8, i => { const a = i * Math.PI / 4, x = Math.cos(a) * 33, y = Math.sin(a) * 33; return E(x, y, 6.500, 6.500, ['#FFD95E', '#FF6F91', '#5FD6E8', '#A9E05A'][i % 4]); })}`}, // the wheel turns by itself
    `<circle cx="-3" cy="-48" r="5" fill="#FFD95E" ${INK}/>` + at(30, 3, R(-12, -17, 24, 17, '#FF7F50') + awning(-14, -19, 28, '#FFF3D6', '#D6336C', 4) + P('M-6 -20Q-9 -31 0 -40Q9 -31 6 -20Q0 -17 -6 -20Z', '#E89A3C'))],
  // 15 Tacos al pastor: stand with a giant taco, and a cactus
  () => shadow(40) + at(-36, 1, P('M-5 0V-17H-9Q-15 -17 -15 -24V-29H-10V-23H-5V-37Q0 -43 5 -37V-15H9V-24H14V-17Q14 -9 8 -9H5V0Z', '#4FA85A') + S('M-1 -34V-6M2 -28V-10', '#FFFFFF', 1.300, .5)) + R(-20, -36, 56, 36, '#2C9AA8') + R(-15, -30, 46, 15, '#FFD95E') + P('M-7 -30h12l-3 14h-6Z', '#D8552B') + S('M-1 -34v20', L, 2) + E(-1, -30, 6, 2.500, '#FFB627') + E(18, -19, 4, 3.500, '#A9D64B') + E(25, -19, 4, 3.500, '#E8443A') + R(-24, -15, 64, 6, '#FFF3D6') + awning(-24, -39, 64, '#E8443A', '#FFD166', 7)
    + P('M-10 -44Q-12 -72 10 -72Q32 -70 30 -44Z', '#FFD98A') + P('M-8 -46Q-13 -52 -8 -57Q-6 -65 1 -66Q6 -73 13 -69Q22 -71 25 -62Q32 -58 28 -51Q31 -46 27 -44L24 -44Q24 -62 9 -64Q-6 -62 -6 -44Z', '#7CC243') + P('M-7 -42Q-7 -63 9 -63Q25 -63 25 -42Z', '#FFC352') + S('M0 -50h.1M8 -55h.1M16 -49h.1M9 -47h.1', '#C98A2B', 3),
  // 16 Mofongo: a row of bright old houses on the wall by the sea
  () => shadow(46) + [[-44, 20, 44, '#FF7F6B', '#B8443A'], [-24, 22, 60, '#FFD166', '#C9683F'], [-2, 20, 50, '#6FD0BE', '#3D8F8A'], [18, 24, 66, '#FF9FBB', '#B8447A']].map(([x, w, h, f, r]) => R(x, -h, w, h, f) + R(x - 2, -h - 5, w + 4, 6, r) + win(x + 3, -h + 7, 6, 9) + win(x + w - 9, -h + 7, 6, 9) + (h > 48 ? win(x + 3, -h + 24, 6, 9) + win(x + w - 9, -h + 24, 6, 9) : '') + R(x + w / 2 - 4, -17, 8, 13, '#7A3E1D', 4)).join('') + P('M-48 -6H46V6H-48Z', '#E0C49A') + S('M-36 -6v6M-20 0v6M-4 -6v6M12 0v6M28 -6v6M-48 0H46', L, 1.500, .5),
  // 17 Moqueca: a big clay pot over the fire, the end of the trip
  () => at(34, 0, palm(64)) + at(-36, 0, palm(50), 1, -1) + shadow(30) + P('M-20 0Q-24 -11 -14 -16Q-13 -9 -8 -7Q-9 -19 0 -23Q1 -12 7 -8Q12 -10 13 -17Q24 -9 19 0Z', '#FF7F2A') + P('M-10 0Q-12 -7 -4 -11Q0 -5 4 -10Q12 -6 9 0Z', '#FFE27A') + S('M-22 1L20 -4M22 1L-20 -4', '#7A4A28', 5) + P('M-27 -42H27Q29 -15 0 -14Q-29 -15 -27 -42Z', '#B5532E') + S('M-20 -34q1 10 9 14', '#FFFFFF', 3, .35) + E(0, -42, 28, 8.500, '#8A3A20') + E(0, -42, 23, 6, '#FFA63D') + E(-9, -43, 5, 2.800, '#FFF3D6') + E(5, -41, 5, 2.800, '#FF6F5A') + E(12, -44, 3.500, 2, '#5FB84A') + S('M-10 -54q-5-6 0-12t0-12M4 -56q-5-6 0-12t0-12', '#FFFFFF', 3, .85),
];

// ---------- ground ----------
const GROUND = [[-9, '#FBEBB8', '#F5DFA0'], [1.5, '#C3E97F', '#B0DD6B'], [4.5, '#CDBDF2', '#BBA8E8'], [5.5, '#7CC763', '#69B757'], [8.5, '#FFC9A8', '#FBB893'], [10.5, '#FBEBB8', '#F5DFA0'], [11.5, '#FFB9C6', '#F8A6B7'], [14.5, '#FBEBB8', '#F5DFA0']];

window.World = ({W, K, H, SIDE, PAD, GAP, yOf, pts, land, coast, legs, clamp, inner}) => {
  const hour = y => (yOf(0) - y) / GAP; // which stop this height belongs to
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // The island stands in shallow water, on a low cliff.
  let art = `<g stroke-linejoin="round"><path d="${coast}" fill="none" stroke="#FFFFFF" stroke-width="64" opacity=".16"/><path d="${coast}" fill="none" stroke="#FFFFFF" stroke-width="40" opacity=".3"/>
    <path d="${coast}" transform="translate(0 11)" fill="#C98F55" stroke="${L}" stroke-width="5"/><path d="${coast}" fill="#FFE0A0" stroke="${L}" stroke-width="5"/></g><clipPath id="isle"><path d="${coast}"/></clipPath><g clip-path="url(#isle)">`;
  // Hills from the far end to the near end, each one in front of the last.
  const xs = Array.from({length: Math.ceil(W / 12) + 1}, (_, i) => i * 12);
  let before = null;
  for (let y = -20, n = 0; y < H + 30; y += 34, n++) {
    const p = hour(y + 17), g = GROUND.filter(k => k[0] <= p).pop(), crest = xs.map(x => `${x} ${(y + Math.sin(x / (33 + n % 3 * 9) + n * 2.1) * 9).toFixed(1)}`).join('L');
    const border = before && before !== g; before = g;
    art += `<path d="M${crest}L${W} ${H + 40}H0Z" fill="${g[1 + n % 2]}"${border ? ` stroke="${L}" stroke-width="2.5"` : ''}/>` + `<path d="M${crest}" transform="translate(0 3)" fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".32"/>`;
  }
  // The beach all around, with a wet edge.
  art += `<path d="${coast}" fill="none" stroke="#E9BC72" stroke-width="${inner * 2 + 5}" stroke-linejoin="round"/><path d="${coast}" fill="none" stroke="#FFE0A0" stroke-width="${inner * 2}" stroke-linejoin="round"/></g><path d="${coast}" fill="none" stroke="${L}" stroke-width="3"/>`;

  // A river through the jungle, between stops 7 and 8.
  const ry = (yOf(6) + yOf(7)) / 2 - 4, [rl, rr] = land(ry), river = `M${rl + 38} ${ry - 16}C${rl + (rr - rl) * .35} ${ry - 34} ${rl + (rr - rl) * .5} ${ry + 24} ${rr - 34} ${ry + 6}T${rr + 40} ${ry + 10}`;
  art += '<g clip-path="url(#isle)">' + S(river, L, 31) + S(river, '#EBCB85', 26) + S(river, '#5CC4E6', 19) + S(river, '#A9E6F5', 3.5).replace('/>', ' stroke-dasharray="16 22"/>') + E(rl + 40, ry - 15, 22, 13, '#5CC4E6') + E(rl + 33, ry - 16, 6, 3, '#6FCB5F', `stroke="${L}" stroke-width="1.8"`) + E(rl + 48, ry - 11, 5, 2.600, '#6FCB5F', `stroke="${L}" stroke-width="1.8"`) + `<circle cx="${rl + 34}" cy="${ry - 19}" r="2.600" fill="#FF8FB3"/></g>` + S(`M${rr - 9} ${ry + 9}H${rr + 12}`, '#5CC4E6', 19) + S(`M${rr + 6} ${ry + 3}q9 -2 14 2M${rr + 6} ${ry + 15}q9 3 15 0`, '#FFFFFF', 3, .9);

  // The trail, trodden before anyone travels it. The red line of the journey is painted on it later.
  legs.forEach((d, i) => { art += `<path d="${d}" fill="none" stroke="${L}" stroke-width="17" stroke-linecap="round" opacity=".2"/>` + `<path d="${d}" fill="none" stroke="#F7DFAE" stroke-width="13" stroke-linecap="round"/>`; });
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  probe.setAttribute('d', legs[6]); // a bridge where the trail meets the river
  let best = 0, near = 1e9; for (let i = 0; i <= 80; i++) { const q = probe.getPointAtLength(probe.getTotalLength() * i / 80), dy = Math.abs(q.y - ry); if (dy < near) { near = dy; best = i; } }
  const q = probe.getPointAtLength(probe.getTotalLength() * best / 80), q2 = probe.getPointAtLength(probe.getTotalLength() * Math.min(1, best / 80 + .02));
  art += `<g transform="translate(${q.x} ${q.y}) rotate(${Math.atan2(q2.y - q.y, q2.x - q.x) * 180 / Math.PI})">${R(-25, -10, 50, 20, '#B9793F', 3)}${S('M-17 -10v20M-9 -10v20M-1 -10v20M7 -10v20M15 -10v20', L, 1.500, .6)}${S('M-27 -11H27M-27 11H27', '#E0A868', 4)}${S('M-27 -13H27M-27 9H27', L, 1.200, .5)}</g>`;

  // Up to here nothing moves: this is a layer of its own, painted once. The places and boats above it dance.

  // Places and scenery stand on the ground; what is further down stands in front.
  const things = [], spots = pts.map(([x, y]) => [x, y, 44]).concat(pts.map(([x, y]) => [x, y + 40, 40]));
  const put = (x, y, svg, how) => things.push({x, y, svg, how, n: things.length});
  pts.forEach(([x, y], i) => {
    const [l, r] = land(y - 10), left = x > (l + r) / 2, px = left ? Math.max(l + 52, l + (r - l) * .24) : Math.min(r - 52, r - (r - l) * .24), py = y + 12;
    if (i === 5) { const mid = (l + r) / 2; [[mid + 74, -26, 46, 62], [mid - 72, -30, 50, 70], [mid + 4, -40, 74, 100]].forEach(([mx, dy, w, h], j) => put(clamp(mx, l + w * .75, r - w * .75), y + dy, mount(w, h, ['#A48BD3', '#9A80CC', '#B09ADD'][j]), 'peak')); spots.push([mid, y - 60, 70], [mid - 60, y - 40, 50], [mid + 60, y - 40, 50]); }
    put(px, py, PLACES[i](), 'place');
    spots.push([px, py - 8, 44], [px, py - 48, 36]);
  });
  const way = document.createElementNS('http://www.w3.org/2000/svg', 'path'); way.setAttribute('d', legs.join(''));
  const wayLong = way.getTotalLength(); // asked once: asking for every point took seconds on a phone
  const steps = Array.from({length: 700}, (_, i) => way.getPointAtLength(wayLong * i / 699));
  const riverPath = document.createElementNS('http://www.w3.org/2000/svg', 'path'); riverPath.setAttribute('d', river);
  for (let i = 0; i <= 14; i++) { const v = riverPath.getPointAtLength(riverPath.getTotalLength() * i / 14); steps.push(v, {x: v.x, y: v.y + 9}); }
  const free = (x, y, r, edge) => { const [l, rt] = land(y); return x - r > l + edge && x + r < rt - edge && steps.every(s => Math.abs(s.y - y) > 2 * r + 9 || Math.hypot(s.x - x, s.y - y) > r + 9 && Math.hypot(s.x - x, s.y - y + r) > r + 6) && spots.every(s => Math.hypot(s[0] - x, s[1] - y + r * .5) > s[2] + r * .7); };
  const pick = list => list[Math.floor(rnd() * list.length)];
  const scatter = (how, from, to, n, r, draw, edge = 24) => { const bot = Math.min(H - 40, yOf(from - .5)), top = yOf(to - .5); let got = 0;
    for (let t = 0; t < 900 * K && got < Math.round(n * K); t++) { const x = rnd() * W, y = Math.max(100, top + 12) + rnd() * (bot - Math.max(100, top + 12) - 4); if (!free(x, y, r, edge)) continue; spots.push([x, y, r * .8]); put(x, y, draw(), how); got++; } };
  const WALLS = ['#FFF3D6', '#8FD3F4', '#FF9FBB', '#FFD75E', '#A8E08A'], ROOFS = ['#E9673F', '#D9533A', '#C9683F'];
  scatter('tree', -1, 2, 5, 15, () => palm(38 + rnd() * 16), 22); scatter('small', -1, 2, 5, 6, () => pick([tuft('#C9B25A'), at(0, 0, P('M0 -8l2 5h5l-4 3l2 5l-5-3l-5 3l2-5l-4-3h5Z', '#FF8A5A')), at(0, 0, rock, .6)]), 8);
  scatter('house', 2, 5, 12, 15, () => house(pick(WALLS), pick(ROOFS), rnd() < .3)); scatter('tree', 2, 5, 9, 13, () => tree(12 + rnd() * 3, '#58B04E', '#7CCB62')); scatter('small', 2, 5, 16, 5, () => pick([tuft('#6BAA2E'), flower('#FF7FA0'), flower('#FFFFFF')]));
  scatter('animal', 5, 6, 4, 12, () => pick([rock, llama('#D9A36B'), rock])); scatter('small', 5, 6, 6, 5, () => pick([tuft('#8A72C9'), flower('#FFF3D6')]));
  scatter('tree', 6, 9, 26, 15, () => tree(14 + rnd() * 6, pick(['#2F8F43', '#3FA04A', '#27803F']), pick(['#4FB356', '#5BBE5A']))); scatter('tree', 6, 9, 14, 8, () => leafy(8 + rnd() * 3)); scatter('small', 6, 9, 10, 5, () => pick([flower('#FF6F91'), flower('#FFB627'), tuft('#3F8A3A')]));
  scatter('house', 9, 11, 10, 15, () => house(pick(WALLS), pick(ROOFS), rnd() < .5)); scatter('tree', 9, 11, 6, 11, () => tree(12, '#5B9C5E', '#7CB86E')); scatter('small', 9, 11, 6, 5, () => flower('#FF7FA0'));
  scatter('tree', 11, 12, 4, 14, () => palm(44)); scatter('small', 11, 12, 3, 6, () => at(0, 0, rock, .7), 8);
  scatter('house', 12, 15, 22, 14, () => house(pick(WALLS), pick(['#8A62C9', '#C9683F', '#3D8F8A']), rnd() < .65)); scatter('tree', 12, 15, 7, 11, () => tree(12, '#4E9A6E', '#6DB884')); scatter('small', 12, 15, 8, 5, () => S('M0 0V-15', L, 3) + E(0, -18, 4, 4.500, '#FFE27A'));
  scatter('tree', 15, 18, 7, 15, () => palm(42 + rnd() * 14), 22); scatter('small', 15, 18, 5, 6, () => pick([at(0, 0, rock, .6), tuft('#C9B25A')]), 8);
  things.sort((a, b) => a.y - b.y);

  // Life in the water: only where there is room.
  const bob = (x, y, svg, n) => { things.push({x, y, svg, how: 'float', n}); };
  const whale = P('M-34 0Q-36 -26 -6 -27Q22 -27 28 -8Q34 -10 36 -20Q29 -24 27 -31Q36 -32 40 -26Q45 -32 54 -30Q51 -22 44 -19Q43 -2 30 0Z', '#4A78C9') + P('M-34 0Q-34 -8 -30 -10Q-14 -1 6 0Z', '#EAF4FF') + `<circle cx="-22" cy="-13" r="2.200" fill="${L}"/>` + S('M-10 -31q0-9-7-11M-10 -31q0-9 7-11', '#FFFFFF', 3.500) + S('M-44 1q6-4 12 0t12 0t12 0t12 0t12 0t12 0', '#FFFFFF', 3, .9);
  const compass = E(0, 0, 33, 33, '#FFF6E6') + E(0, 0, 25, 25, '#FFFFFF', `stroke="#F0B36A" stroke-width="2.5"`) + P('M0 -21Q7 -5 4 3H-4Q-7 -5 0 -21Z', '#EC3B3B') + P('M-4 3H4Q5 12 0 20Q-5 12 -4 3Z', '#4FA85A') + S('M-4 3Q0 -1 4 3', L, 2) + S('M-46 -14v9a5 5 0 0 0 10 0v-9M-41 -14V18', '#FFF6E6', 3) + P('M39 18V-15Q48 -10 46 3H39Z', '#FFF6E6', `stroke="#FFF6E6" stroke-width="2"`);
  bob(W * .26, H + PAD * .42, whale, 2.6); bob(W * .77, H + PAD * .4, compass, 5);
  if (SIDE > 60) { // wide screens have a lot of open sea
    const sail = f => S('M0 -6V-46', L, 3) + P('M3 -44Q26 -30 24 -10H3Z', '#FFF6E6') + P('M-3 -38Q-18 -26 -18 -10H-3Z', f) + P('M-26 -6H30L20 9H-17Z', '#B9693F') + S('M-32 11q6-4 12 0t12 0t12 0t12 0t12 0', '#FFFFFF', 3, .8);
    const islet = shadow(1) + E(0, 6, 40, 13, '#FFFFFF', 'stroke="none" opacity=".35"') + E(0, 3, 32, 9, '#FFE0A0') + at(-4, 0, palm(46)) + at(14, 2, rock, .7);
    [[-.55, 1.2, sail('#FF6F61')], [1.5, 3.4, islet], [-.5, 5.6, islet], [1.55, 7.5, sail('#FFD166')], [-.6, 9.4, whale], [1.5, 11, sail('#A9D64B')], [-.5, 13, islet], [1.5, 15, whale]].forEach(([f, p, s], i) => {
      const x = f < 0 ? -SIDE * -f : W + SIDE * (f - 1), y = yOf(p); if (s === islet) art += at(x, y, s, 1.2); else bob(x, y, `<g transform="scale(1.200)">${s}</g>`, 2.4 + i % 3 * .4); });
  }
  return {ground: art, things};
};
// The host of an area dances in a small boat, in figures of eight. No name on it (Henrik, 2026-12-22); only screen readers hear it.
window.boatHull = n => P('M-28 0H28L20 20H-20Z', ['#FF8A5C', '#FFD166', '#FF9FBB', '#8FDDB0'][n % 4]) + S('M-25 5H25', '#FFFFFF', 2.500, .6) + S('M-34 21q5-4 10 0t10 0t10 0t10 0t10 0t10 0t10 0', '#FFFFFF', 3, .9);
}
