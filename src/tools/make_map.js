// Paints the two watercolour maps for About > "Where we are":
//   photos/map/world.png, photos/map/india.png  (artwork, no words)   and   src/where-map.html (heart pins + labels on top)
// Run: mkdir -p /tmp/geo && cd /tmp/geo && npm i world-atlas@2 topojson-client@3 playwright
//      NODE_PATH=/tmp/geo/node_modules node src/tools/make_map.js && python3 src/tools/map_webp.py
// Map data: Natural Earth (public domain). Coastlines via world-atlas; india-official.json is Natural Earth's India edition
// (ne_10m_admin_0_countries_ind), which draws the country's outline as official Indian maps do, with all of Jammu & Kashmir and Ladakh. To add a place, edit WORLD_PINS or INDIA_PINS below.
const fs = require('fs'), path = require('path');
const topo = require('topojson-client');
const { chromium } = require('playwright');
const land = require('world-atlas/land-50m.json'), indiaView = require('./india-official.json');
const ROOT = path.join(__dirname, '..', '..'), ART = path.join(ROOT, 'photos', 'map');

// [lat, lon, label, label side: r l t b, heart nudge x, y in % of map width]
const WORLD_PINS = [
  [36.8, -119.4, 'California, USA', 'b'], [57, -108, 'Canada', 'r'], [52.6, -1.5, 'UK', 'l'], [47.5, 19.04, 'Budapest, Hungary', 'r'],
  [25.3, 51.2, 'Qatar', 'l', -0.7, 0], [24.6, 54.6, 'Dubai &amp; Abu Dhabi, UAE', 'b', 0.7, 0.5], [22, 79, 'India', 'r'], [-25, 134, 'Australia', 'b']];
const INDIA_PINS = [
  [12.97, 77.59, 'Bengaluru', 'r'], [17.39, 78.49, 'Hyderabad', 'r'], [15.49, 73.83, 'Goa (Panaji)', 'l'], [19.03, 73.03, 'Navi Mumbai', 'l'],
  [23.02, 72.57, 'Ahmedabad', 'l'], [25.21, 75.86, 'Kota', 'l'], [30.73, 76.78, 'Chandigarh', 'l'], [30.32, 78.03, 'Dehradun', 'r'],
  [22.57, 88.36, 'Kolkata', 'b'], [28.61, 77.21, 'Delhi', 'r'], [23.26, 77.41, 'Bhopal', 'r'], [22.72, 75.86, 'Indore', 'b']];

// Which part of the world gets which pattern: rough outlines drawn through the sea, [lon, lat]
const REGIONS = {
  asia: null, // everything not covered by the ones below
  europe: [[-32, 85], [-32, 36], [-6, 35.95], [0, 37], [11, 38], [13, 34.5], [25, 34], [27, 35.5], [26.1, 39], [26.2, 40.1], [28, 40.7], [29.1, 41.2], [32, 43], [37, 44.6], [40, 43.6], [47, 42], [49.5, 42], [50, 45], [51, 47], [55, 51], [60, 53], [60, 68], [69, 71], [69, 85]],
  africa: [[-32, 36], [-6, 35.95], [0, 37], [11, 38], [13, 34.5], [25, 34], [32.4, 32], [32.55, 29.9], [34, 27.5], [38, 20], [42.7, 13], [43.4, 12.4], [52, 13], [65, 12], [65, -50], [-32, -50]],
  namerica: [[-172, 85], [-20, 85], [-50, 40], [-50, 12.7], [-72, 12.7], [-77.3, 8.6], [-77.9, 7.2], [-85, 5], [-172, 5]],
  samerica: [[-30, 12.7], [-72, 12.7], [-77.3, 8.6], [-77.9, 7.2], [-95, 5], [-95, -60], [-30, -60]],
  oceania: [[112, -10.8], [130, -10], [141, -9.8], [141, 0], [192, 0], [192, -56], [105, -56]],
};

// repeatable "random", so the same picture comes out every run
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const between = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)], r = n => Math.round(n * 10) / 10;

const PAPER = '#fdf3e2';
function band(x0, y0, x1, y1, w, color, op) { // one brush stroke: slightly uneven width and strength
  const n = 14, up = [], dn = [], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (let i = 0; i <= n; i++) { const t = i / n, h = w / 2 * between(.82, 1.12); up.push([x0 + dx * t + nx * h, y0 + dy * t + ny * h]); dn.unshift([x0 + dx * t - nx * h, y0 + dy * t - ny * h]); }
  return `<path d="M${up.concat(dn).map(p => p.map(r).join(',')).join('L')}Z" fill="${color}" opacity="${r(op * 10) / 10}"/>`;
}
const vertical = (b, step, w, cols, op = .7) => { let s = ''; for (let x = b[0], i = 0; x < b[2]; x += step * between(.92, 1.08), i++) s += band(x, b[1], x + between(-4, 4), b[3], w * between(.75, 1.2), cols[i % cols.length], op * between(.8, 1.1)); return s; };
const horizontal = (b, step, w, cols, op = .7) => { let s = ''; for (let y = b[1], i = 0; y < b[3]; y += step * between(.92, 1.08), i++) s += band(b[0], y, b[2], y + between(-4, 4), w * between(.75, 1.2), cols[i % cols.length], op * between(.8, 1.1)); return s; };
function dots(b, step, rad, cols) { let s = ''; for (let y = b[1], j = 0; y < b[3]; y += step * .87, j++) for (let x = b[0] + (j % 2) * step / 2; x < b[2]; x += step)
  s += `<ellipse cx="${r(x + between(-3, 3))}" cy="${r(y + between(-3, 3))}" rx="${r(rad * between(.85, 1.15))}" ry="${r(rad * between(.85, 1.15))}" fill="${pick(cols)}" opacity="${r(between(.6, .9))}"/>`; return s; }
function checks(b, step, cols) { let s = ''; for (let y = b[1], j = 0; y < b[3]; y += step, j++) for (let x = b[0], i = 0; x < b[2]; x += step, i++) if ((i + j) % 2 === 0)
  s += `<rect x="${r(x + between(-1, 1))}" y="${r(y + between(-1, 1))}" width="${r(step * .94)}" height="${r(step * .94)}" rx="5" fill="${cols[j % cols.length]}" opacity="${r(between(.65, .9))}"/>`; return s; }

const PATTERN = {
  namerica: b => dots(b, 33, 8, ['#e2705f', '#eda84e', '#9dba6c', '#f0b9a0', '#d98a94', '#c9b458']),
  greenland: b => horizontal(b, 13, 5.5, ['#eb9c62', '#f0be7a', '#df8468'], .75),
  samerica: b => vertical(b, 36, 15, ['#e6a3b8', '#b7a0d6'], .6) + horizontal(b, 36, 15, ['#b7a0d6', '#e6a3b8'], .6) + vertical([b[0] + 18, ...b.slice(1)], 36, 3, ['#8069ad']) + horizontal([b[0], b[1] + 18, b[2], b[3]], 36, 3, ['#8069ad']),
  europe: b => dots(b, 24, 6.5, ['#b39ddb', '#9d8fd0', '#cdb3e2']),
  africa: b => vertical(b, 40, 18, ['#f2b53a', '#f0a04b', '#8fb27c'], .65) + horizontal(b, 40, 18, ['#f2c14e', '#e8a03f'], .6) + vertical([b[0] + 20, ...b.slice(1)], 40, 3.5, ['#c96a3a', '#5e8f63']) + horizontal([b[0], b[1] + 20, b[2], b[3]], 40, 3.5, ['#c96a3a']),
  asia: b => vertical(b, 21, 7.5, ['#d9707f', '#8db98a', '#efc25a', '#b39ddb', '#eaa07a'], .78),
  oceania: b => checks(b, 23, ['#8fc08a', '#efbf57']),
  india: b => vertical(b, 40, 19, ['#f2b53a', '#8dbf8b', '#ef9a62'], .62) + horizontal(b, 40, 19, ['#f4cc6a', '#f2b08a'], .5) + vertical([b[0] + 20, ...b.slice(1)], 40, 3.5, ['#c96a3a', '#4f8a62']) + horizontal([b[0], b[1] + 20, b[2], b[3]], 40, 3.5, ['#4f8a62', '#c96a3a']),
};

function ringPath(ring, proj, cut) {
  const crosses = ring.some((p, i) => i && Math.abs(p[0] - ring[i - 1][0]) > 180);
  const west = Math.max(...ring.map(p => p[0])) < cut;
  const pts = ring.map(([lo, la]) => proj(crosses && lo < cut || west ? lo + 360 : lo, la));
  return 'M' + pts.map(p => p.map(r).join(',')).join('L') + 'Z';
}
const size = ring => Math.abs(ring.reduce((a, p, i) => { const q = ring[(i + 1) % ring.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2; // square degrees
const polysOf = fc => (fc.features || [fc]).flatMap(f => { const g = f.geometry; return g.type === 'Polygon' ? [g.coordinates] : g.coordinates; });

const FILTERS = (W, H) => `
<filter id="wobble" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="paint" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="4" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 2.4 0 0 -.25" result="m"/><feComposite in="d" in2="m" operator="in" result="p"/><feMerge><feMergeNode in="p"/><feMergeNode in="p"/></feMerge></filter>
<filter id="ragged" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".009" numOctaves="6" seed="12"/><feDisplacementMap in="SourceGraphic" scale="110" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.1"/></filter>
<filter id="ragged2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".007" numOctaves="6" seed="31"/><feDisplacementMap in="SourceGraphic" scale="150" xChannelSelector="G" yChannelSelector="R"/><feGaussianBlur stdDeviation="2"/></filter>
<filter id="bloom" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0042 .0055" numOctaves="6" seed="21"/><feColorMatrix values="0 0 0 0 .16  0 0 0 0 .47  0 0 0 0 .70  2.6 0 0 0 -1.02"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="lift" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .008" numOctaves="6" seed="58"/><feColorMatrix values="0 0 0 0 .93  0 0 0 0 .97  0 0 0 0 .97  0 3 0 0 -1.35"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="3" result="n"/><feDiffuseLighting in="n" lighting-color="#fff" surfaceScale=".9" diffuseConstant="1.05"><feDistantLight azimuth="45" elevation="62"/></feDiffuseLighting></filter>`;

function sheet(W, H, landSvg, defs) {
  const m = W * .03, blot = [];
  for (let i = 0; i < 26; i++) blot.push(`<ellipse cx="${r(between(.08, .92) * W)}" cy="${r(between(.1, .9) * H)}" rx="${r(between(.05, .14) * W)}" ry="${r(between(.05, .16) * H)}" fill="${pick(['#5aa3d6', '#84bfe6', '#4d95cc', '#9bd0ea'])}" opacity="${r(between(.12, .3))}"/>`);
  const sea = (i, fill, op, f) => `<rect x="${i}" y="${i}" width="${W - 2 * i}" height="${H - 2 * i}" rx="40" fill="${fill}" opacity="${op}" filter="url(#${f})"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${FILTERS(W, H)}${defs}</defs>
<rect width="${W}" height="${H}" fill="${PAPER}"/>
<g style="mix-blend-mode:multiply">${sea(m, '#bfdff2', .8, 'ragged2')}${sea(m * 1.5, '#9ccdec', .75, 'ragged')}</g>
<g filter="url(#ragged)" style="mix-blend-mode:multiply">${blot.join('')}</g>
<g opacity=".55"><g filter="url(#ragged)"><rect x="${m * 1.5}" y="${m * 1.5}" width="${W - m * 3}" height="${H - m * 3}" filter="url(#bloom)"/></g></g>
<g opacity=".5" filter="url(#ragged)"><rect x="${m * 2}" y="${m * 2}" width="${W - 4 * m}" height="${H - 4 * m}" filter="url(#lift)"/></g>
${landSvg}
<rect width="${W}" height="${H}" filter="url(#grain)" style="mix-blend-mode:multiply" opacity=".5"/></svg>`;
}
const outline = (d, w = 1) => `<path d="${d}" fill="none" stroke="#5f7fc0" stroke-width="${5.5 * w}" opacity=".45"/><path d="${d}" fill="none" stroke="#34508f" stroke-width="${2 * w}" stroke-linejoin="round" opacity=".9"/>`;

function world() {
  const W = 2200, lo0 = -172, lo1 = 192, k = W / (lo1 - lo0) * 180 / Math.PI, mil = la => 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * la * Math.PI / 180));
  const top = mil(85), H = Math.round((top - mil(-59)) * k), proj = (lo, la) => [(lo - lo0) * W / (lo1 - lo0), (top - mil(la)) * k];
  const inside = (ring, [x, y]) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if ((ring[i][1] > y) !== (ring[j][1] > y) && x < (ring[j][0] - ring[i][0]) * (y - ring[i][1]) / (ring[j][1] - ring[i][1]) + ring[i][0]) c = !c; return c; };
  let all = '', green = '';
  for (const p of polysOf(topo.feature(land, land.objects.land))) {
    if (p[0].every(q => q[1] < -57) || size(p[0]) < .35 || p[0].every(q => q[1] > 79.5 && q[0] > 0)) continue; // skip Antarctica and specks
    const d = p.map(g => ringPath(g, proj, -168.9)).join('');
    if (inside(p[0], [-40, 72])) green += d; else all += d;
  }
  const full = [0, 0, W, H]; let defs = `<clipPath id="c-all"><path d="${all}" clip-rule="evenodd"/></clipPath><clipPath id="c-green"><path d="${green}"/></clipPath>`, fills = '';
  for (const [name, poly] of Object.entries(REGIONS)) {
    let b = full, clip = '';
    if (poly) { const q = poly.map(p => proj(...p)); defs += `<clipPath id="r-${name}"><path d="M${q.map(p => p.map(r).join(',')).join('L')}Z"/></clipPath>`; clip = ` clip-path="url(#r-${name})"`;
      b = [Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))]; }
    else b = [proj(24, 0)[0], 0, W, H];
    fills += `<g${clip}><rect width="${W}" height="${H}" fill="${PAPER}"/><g filter="url(#paint)">${PATTERN[name](b)}</g></g>`;
  }
  const [gx0, gy0] = proj(-75, 83), [gx1, gy1] = proj(-10, 58);
  const landSvg = `<path d="${all}${green}" fill="none" stroke="#2f69ad" stroke-width="16" opacity=".55" filter="url(#soft)"/>
<g filter="url(#wobble)"><g clip-path="url(#c-all)">${fills}</g><g clip-path="url(#c-green)"><rect width="${W}" height="${H}" fill="${PAPER}"/><g filter="url(#paint)">${PATTERN.greenland([gx0, gy0, gx1, gy1])}</g></g>${outline(all + green)}</g>`;
  return { W, H, proj, svg: sheet(W, H, landSvg, defs) };
}

function india() {
  const W = 1300, lo0 = 63.5, lo1 = 99.5, la0 = 5, la1 = 38.2, k = W / (lo1 - lo0), H = Math.round((la1 - la0) * k * 1.06);
  const proj = (lo, la) => [(lo - lo0) * k, (la1 - la) * k * 1.06];
  const fc = indiaView, near = ['586', '524', '050', '064', '144', '104', '156', '004', '364', '762', '860', '417', '398', '764', '360', '795'];
  const d = f => polysOf({ geometry: f.geometry }).map(p => p.map(g => ringPath(g, proj, -999)).join('')).join('');
  const home = d(fc.features.find(f => f.id === '356')), others = fc.features.filter(f => near.includes(f.id)).map(d).join('');
  const landSvg = `<path d="${others}${home}" fill="none" stroke="#2f69ad" stroke-width="18" opacity=".5" filter="url(#soft)"/>
<g filter="url(#wobble)"><path d="${others}" fill="#f8ead2" stroke="#b9a98c" stroke-width="1.6"/><g clip-path="url(#c-in)"><rect width="${W}" height="${H}" fill="${PAPER}"/><g filter="url(#paint)">${PATTERN.india([0, 0, W, H])}</g></g>${outline(home, 1.5)}</g>`;
  return { W, H, proj, svg: sheet(W, H, landSvg, `<clipPath id="c-in"><path d="${home}"/></clipPath>`) };
}

const HEART = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 30C9 23 2 17 2.500 10 3 4 11 1.500 15.500 8.500 19 1 28.500 2.500 29.500 9.500 30.200 16.500 22 23 16 30Z" fill="#d81f2a" stroke="#8f1018" stroke-width="1.600" stroke-linejoin="round"/><path d="M7 10.500C7 7.500 9 6.300 11 6.800" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".75"/></svg>';
function overlay(m, pins, name, alt) {
  const marks = pins.map(([la, lo, label, side, nx = 0, ny = 0]) => { const [x, y] = m.proj(lo, la);
    return `<span class="wm-pin wm-${side}" style="left:${r(x / m.W * 100 * 10 + nx * 10) / 10}%;top:${r((y + ny * m.W / 100) / m.H * 1000) / 10}%">${HEART}<b>${label}</b></span>`; }).join('\n  ');
  return `<div class="wm-art wm-${name}"><img src="img/map/${name}.webp" alt="${alt}" width="${m.W}" height="${m.H}" loading="lazy">\n  ${marks}</div>`;
}

(async () => {
  fs.mkdirSync(ART, { recursive: true });
  const w = world(), i = india(), browser = await chromium.launch();
  for (const [name, m] of [['world', w], ['india', i]]) {
    const page = await browser.newPage({ viewport: { width: m.W, height: m.H } });
    await page.setContent(`<style>body{margin:0}svg{display:block}</style>${m.svg}`);
    await page.screenshot({ path: path.join(ART, name + '.png') });
  }
  await browser.close();
  const plain = p => p.map(x => x[2].replace('&amp;', 'and')).join(', ');
  fs.writeFileSync(path.join(__dirname, '..', 'where-map.html'), `<!-- generated by src/tools/make_map.js -->\n${overlay(w, WORLD_PINS, 'world', 'Watercolour world map with hearts on: ' + plain(WORLD_PINS))}\n<!-- split -->\n${overlay(i, INDIA_PINS, 'india', 'Watercolour map of India with hearts on: ' + plain(INDIA_PINS))}\n`);
})();
