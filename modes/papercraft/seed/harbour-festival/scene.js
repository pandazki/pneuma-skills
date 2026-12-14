// Lantern Harbour: an original seed world for the Pneuma papercraft mode. A twelve-second, hero-less film of a
// northern fishing harbour at the turn from golden hour to dusk: the page lies flat, the harbour folds up in rows
// (the boats nearest the camera first, the hills last), the camera glides along the quay toward the lighthouse, the
// light falls from gold to violet and a string of paper lanterns comes on, one post at a time.
// Written against the fixed harness (harness.js) and the kit (kit/lib); the paper spec is in spec.md.
import { moorings, boatPrint, canopy, facade, harbourWall, lanternPrint, rig } from './festival.js';
import { current, tide } from './tide.js';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, boxFold, prismFold, platform } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { glideSchedule, polarCameraPos, checkContinuity, smootherstep } from 'papercraft/lib/paper-motion.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';
import { createHarness, MOODS } from './harness.js';

// ---- 1. palette: this harbour's own (painted timber houses, granite quay, tarred wood, a cold sea, paper lanterns) --
const C = {
  ground: '#d3cbb7', groundB: '#c5bda7', groundC: '#ddd4c0', grass: '#a3a27a', grassB: '#8e9268', lane: '#e6dcc4',
  sea: '#00add2', seaDeep: '#142593', foam: '#c1ffff', shingle: '#c9bea6',
  stone: '#86849c', stoneB: '#596482', stoneC: '#f5c686', mortar: '#ddd2bb', weed: '#556339',
  cobble: '#c5a494', wood: '#9a6a46', woodDark: '#6a4a33', woodPale: '#bd9165', tar: '#142142',
  falu: '#e82935', ochre: '#ffb222', mint: '#00b6a6', cream: '#fff0bc', blue: '#207ecb', salmon: '#ff7753',
  trim: '#f2e9d6', slate: '#21589c', tarRoof: '#116374', tile: '#f45325',
  pane: '#ff8e25', glass: '#ffd384', lantern: '#ff2526', lanternB: '#ff5a15', lanternC: '#d80e38',
  hullRed: '#f82838', hullBlue: '#077ed8', hullGreen: '#04c7ac', hullCream: '#fff5cb', sail: '#eee1c3',
  rope: '#c8a46c', net: '#277b89', oil: '#ffc323', ink: '#2f221a',
  pine: '#4d6a4c', pineB: '#3e5843', birch: '#8f9f58', birchB: '#b4a54a', bark: '#ebe3d1',
  hill: '#7b8a70', hillB: '#95a081', heather: '#8a6e8e', gull: '#f4efe5', gullWing: '#a9b1b9',
};
const S = P2.shade, MX = P2.mix, A = P2.rgba, D = P2.draw2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;

// ---- 2. light: the film starts golden and ends at dusk; this world's own haze, vignette and shadow tint ----------
const moods = {
  golden: { ...MOODS.golden, fill: '#b0dcff', fi: 1.2, dir: [-0.86, 0.5, 0.46], post: { ...MOODS.golden.post, haze: '#e2c39c' } },
  dusk: { ...MOODS.dusk, key: '#ffc398', fill: '#8bbaff', sky: '#8ab6ff', glow: 1.36, dir: [-0.88, 0.4, 0.42], fi: 1.56, post: { ...MOODS.dusk.post, saturation: 1.09, exposure: 1.07, haze: '#9a8db6', hazeStart: 30, hazeEnd: 90, vignetteColor: '#191832', shadowTint: '#1b2350' } },
  night: { ...MOODS.night },
};
const URL_MOOD = new URLSearchParams(location.search).get('mood');   // a mood picked in the URL holds: no light change
const H = createHarness({
  ground: C.ground, stock: '#fffaf1', bounds: { x0: -64, x1: 64, z0: -60, z1: 36 },
  view: { pitch: 46, dist: 54, target: [0, 1.5, -3] }, testView: { dist: 38, target: [-1.5, 3, -2.5] },
  autoOpen: false, roam: true, crossTurn: 32, mood: 'golden', moods, subject: [2, -3],
  light: { shadowExtent: 60, distance: 120, maxPenumbra: 0.9 },
  lens: { greenDesat: 0.08, focusBand: 0.36, ramp: 0.32, maxBlur: 14 },
});
const { THREE, flags } = H;
const TEST = flags.TEST;

// ---- 3. the timeline: every piece rises once, by rows from the camera back, a little stagger across each row -----
const queue = [];
const riseAt = (x, z) => 1.0 + 0.48 * Math.floor(clamp((15 - z) / 6, 0, 6)) + (x + 30) * 0.005;
const rise = (h, t) => { queue.push([h, t]); return h; };
const popup = (pts, paint, o = {}) => rise(H.popup(pts, paint, o), riseAt(o.x ?? 0, o.z ?? 0) + (o.later || 0));
let rnd = P2.rng(41);
const between = (a, b) => a + rnd() * (b - a);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

// ---- 4. prints: layered collage, 3-5 inks a piece, a lit lip and a short shadow on every part ----------------------
const sheet = (P, col, k = 0.09, felt = 0.45) => { P.gradient(S(col, k), S(col, -k), 0.4); P.felt(felt); P.marks('dot', { color: S(col, -0.35), alpha: 0.3, size: 0.018, density: 0.45 }); };
// windows: [cx, cy, w, h] in card units: a trim frame and sill, shutters, panes in the warm window colour that glow
function windows(P, list, { trim = C.trim, shutter = null } = {}) {
  if (!list.length) return;
  P.layer((g) => { for (const [x, y, w, h] of list) { g.fillRect(x - w / 2 - 0.11, y - h / 2 - 0.11, w + 0.22, h + 0.22); g.fillRect(x - w / 2 - 0.2, y - h / 2 - 0.24, w + 0.4, 0.13); } }, trim, { depth: 0.7 });
  if (shutter) P.layer((g) => { for (const [x, y, w, h] of list) { g.fillRect(x - w / 2 - 0.13 - w * 0.42, y - h / 2 - 0.06, w * 0.4, h + 0.12); g.fillRect(x + w / 2 + 0.15, y - h / 2 - 0.06, w * 0.4, h + 0.12); } }, shutter, { depth: 0.7 });
  P.layer((g) => { for (const [x, y, w, h] of list) g.fillRect(x - w / 2, y - h / 2, w, h); }, C.pane, { depth: 0.55, lip: 0.4, shadow: 0.7 });
  P.draw((g) => { g.fillStyle = A(C.trim, 0.95); for (const [x, y, w, h] of list) { g.fillRect(x - 0.035, y - h / 2, 0.07, h); g.fillRect(x - w / 2, y - 0.035, w, 0.07); } });
  P.glow((g) => { for (const [x, y, w, h] of list) for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(x + (sx < 0 ? -w / 2 + 0.05 : 0.07), y + (sy < 0 ? -h / 2 + 0.05 : 0.07), w / 2 - 0.12, h / 2 - 0.12); });
}
function cladding(P, base, { seam = 0.4, plinth = 0.5 } = {}) {
  const { box, g } = P;
  sheet(P, base, 0.08, 0.5);
  if (seam > 0) P.draw(() => { g.fillStyle = A(S(base, -0.5), 0.38); for (let x = box.x0 + seam; x < box.x1 - 0.1; x += seam) g.fillRect(x, box.y0, 0.045, box.h); });
  if (plinth) P.layer((gg) => gg.fillRect(box.x0 - 0.1, box.y0 - 0.1, box.w + 0.2, plinth + 0.1), C.stoneB, { depth: 0.8 });
}
const doorAt = (P, x, w, h, col) => {
  P.layer((g) => { g.beginPath(); g.moveTo(x - w / 2, 0.5); g.lineTo(x - w / 2, 0.5 + h - w / 2); g.arc(x, 0.5 + h - w / 2, w / 2, Math.PI, 0, true); g.lineTo(x + w / 2, 0.5); g.closePath(); g.fill(); }, col, { depth: 0.8, rim: 0.4 });
  P.draw((g) => { g.fillStyle = A(S(col, -0.45), 0.5); for (const dx of [-w / 6, w / 6]) g.fillRect(x + dx - 0.025, 0.55, 0.05, h - w / 2); g.fillStyle = C.oil; g.beginPath(); g.arc(x + w * 0.3, 0.5 + h * 0.48, 0.05, 0, 7); g.fill(); });
};
// a pitched roof in its material's rows, each row a cut layer with a pale lower edge
const roofPaint = (col, kind) => (P) => {
  const { box, g } = P;
  P.fill(S(col, -0.05));
  if (kind === 'tar') {   // tarred felt in strips with battens
    P.layer((gg) => { for (let x = box.x0 + 0.1; x < box.x1; x += 0.62) gg.fillRect(x, box.y0, 0.5, box.h); }, col, { depth: 0.6, lip: 0.6 });
    P.draw(() => { g.fillStyle = A(S(col, -0.5), 0.6); for (let x = box.x0 + 0.6; x < box.x1; x += 0.62) g.fillRect(x - 0.05, box.y0, 0.1, box.h); });
  } else P2.scallopTiles(P, { x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y1 }, { color: col, rows: Math.max(4, Math.round(box.h / 0.5)) });
  P.draw(()=>{
    const r=P2.rng(Math.round(box.w*1123));
    for(let i=0;i<66;i++){
      g.fillStyle=i%3?'#ffedbc35':'#061d444d';
      D.ell(g,box.x0+r()*box.w,box.y0+r()*box.h,.04+r()*.093,.04+r()*.16,-.17);
    }
    for(const [dy,c] of [[.03,'#09244b'],[.115,'#ffb04a'],[.18,'#ffe4a2']]){
      g.fillStyle=c;g.fillRect(box.x0,box.y0+dy,box.w,.07);
    }
  });
  P.innerShade(S(col, -0.6), { alpha: 0.3, blurPx: 8 });
};
const brick = (P) => { sheet(P, '#a6533f', 0.08, 0.3); P.marks('brick', { color: '#e3d2b8', alpha: 0.5, size: 0.12 }); P.layer((g) => g.fillRect(P.box.x0 - 0.1, P.box.y1 - 0.2, P.box.w + 0.2, 0.3), C.tar, { depth: 0.6 }); };

// ---- 5. the quay: three raised granite segments (box folds: a block face, a level cobbled deck), bent twice --------
// The front edge of the quay is the leading line: it runs from the lower left up to the lighthouse, bending at Q1 and Q2.
const Q = [[-34, 10.6], [-10, 4.6], [6, -1.4], [17.5, -7.6]];
function quayFace(w, h) {
  return (P) => {
    const { box, g, r } = P;
    sheet(P, C.stoneB, 0.06, 0.35);
    const rows = 3, rh = (h - 0.22) / rows;
    for (let k = 0; k < rows; k++) P.layer((gg) => {
      let x = box.x0 - r() * 0.8;
      while (x < box.x1) { const bw = 0.7 + r() * 0.75; gg.fillStyle = [C.stone, S(C.stone, -0.1), S(C.stone, 0.08)][Math.floor(r() * 3)]; D.rect(gg, x + 0.04, k * rh + 0.04, bw - 0.08, rh - 0.08, 0.06); x += bw; }
    }, C.stone, { depth: 0.6, lip: 0.8 });
    P.layer((gg) => gg.fillRect(box.x0 - 0.1, h - 0.24, box.w + 0.2, 0.3), C.stoneC, { depth: 0.8, rim: 0.6 });   // granite coping
    P.draw(() => {   // the tide line: weed and a dark wet band at the foot, iron rings and a ladder here and there
      g.fillStyle = A(C.weed, 0.55); g.beginPath(); g.moveTo(box.x0, 0); for (let x = box.x0; x <= box.x1; x += 0.25) g.lineTo(x, 0.16 + 0.1 * Math.sin(x * 2.3) + r() * 0.06); g.lineTo(box.x1, 0); g.fill();
      g.fillStyle = A('#2c3a3a', 0.25); g.fillRect(box.x0, 0, box.w, 0.34);
      g.strokeStyle = A('#3a2f28', 0.8); g.lineWidth = 0.05;
      for (let x = box.x0 + 3 + r() * 2; x < box.x1 - 1; x += 5 + r() * 3) { g.beginPath(); g.arc(x, h * 0.62, 0.13, 0, 7); g.stroke(); }
    });
    harbourWall(P,w,h);
    P.innerShade('#3a2e24', { alpha: 0.3, blurPx: 6 });
  };
}
function cobbles(w, d) {
  return (P) => {
    const { box, g, r } = P;
    sheet(P, C.cobble, 0.05, 0.3);
    P.layer((gg) => {
      for (let y = 0.85; y < box.y1; y += 0.4) {
        let x = box.x0 + ((y * 7) % 0.5);
        while (x < box.x1) { const cw = 0.36 + r() * 0.22; gg.fillStyle = [C.cobble, S(C.cobble, -0.09), S(C.cobble, 0.07), MX(C.cobble, C.stone, 0.5)][Math.floor(r() * 4)]; D.rect(gg, x, y, cw - 0.07, 0.32, 0.1); x += cw; }
      }
    }, C.cobble, { depth: 0.45, lip: 0.6, shade: 0.5 });
    P.layer((gg) => gg.fillRect(box.x0 - 0.1, -0.1, box.w + 0.2, 0.78), C.stoneC, { depth: 0.8, rim: 0.5 });   // the coping seen from above
    moorings(P,w);
    P.draw(() => {   // puddles (dark, with a warm dash of reflected light) and a worn cart track
      for (let k = 0; k < Math.round(w * d / 30); k++) { const x = box.x0 + r() * box.w, y = 1.4 + r() * (d - 3); g.fillStyle = A('#5d6670', 0.28); D.ell(g, x, y, 0.5 + r() * 0.5, 0.22 + r() * 0.12); g.fillStyle = A(C.glass, 0.35); D.ell(g, x + 0.1, y, 0.16, 0.05); }
      g.fillStyle = A(S(C.cobble, -0.3), 0.18); g.fillRect(box.x0, 3.6, box.w, 0.5); g.fillRect(box.x0, 4.6, box.w, 0.5);
    });
  };
}
const plainStone = (P) => { sheet(P, C.stoneB, 0.06, 0.3); };
const segs = Q.slice(0, -1).map((A0, i) => {
  const B0 = Q[i + 1], dx = B0[0] - A0[0], dz = B0[1] - A0[1], L = Math.hypot(dx, dz), tx = dx / L, tz = dz / L, nx = -tz, nz = tx;
  const mx = (A0[0] + B0[0]) / 2, mz = (A0[1] + B0[1]) / 2, yaw = Math.atan2(nx, nz);
  return { i, L, tx, tz, nx, nz, mx, mz, yaw, w: L + 2.6, d: 12.5, h: 1.15 - i * 0.04, toWorld: (lx, lz) => [mx + tx * lx + nx * lz, mz + tz * lx + nz * lz] };
});
function buildQuay(seg) {
  const node = platform({ w: seg.w, d: seg.d, h: seg.h, paper: H.paper, seed: 300 + seg.i * 17, paints: { face: quayFace(seg.w, seg.h), deck: cobbles(seg.w, seg.d), support: plainStone }, print: H.cardOpts(seg.mx, seg.mz) });
  node.name = 'quay-' + 'abc'[seg.i];
  seg.node = node; seg.deck = node.userData.deck;
  seg.hinge = popup(null, null, { node, height: seg.h, x: seg.mx, z: seg.mz, yaw: seg.yaw, level: true });
  seg.t = riseAt(seg.mx, seg.mz);
  return seg;
}
// a piece standing on a quay deck (x along the quay, z toward the water: the deck spans z 0 .. -d); it rises after the deck
function onDeck(seg, lx, lz, pts, paint, o = {}) {
  const [wx, wz] = seg.toWorld(lx, lz);
  const h = H.popup(pts, paint, { ...o, parent: seg.deck, x: lx, z: lz, order: seg.hinge.order + 0.5 - lz * 0.01 });
  return rise(h, Math.max(riseAt(wx, wz), seg.t + 0.35) + (o.later || 0));
}
const faceCam = (seg, k = 0.6) => -seg.yaw * k;   // a prop on the deck turned part of the way back toward the camera

// ---- 6. the houses: painted timber, gables, slate and tar roofs, lit windows; a chimney on most ------------------
const chimneys = [];
function house(seg, lx, { w, d = 3.6, wallH, roofH, base, roof, roofKind = 'slate', shutter = null, doorCol = C.woodDark, sign = null, lz = -7.6, ground = false }) {
  const [wx, wz] = seg.toWorld(lx, lz), opts = H.cardOpts(wx, wz, 1, ground ? null : seg.deck);
  const floors = wallH > 5 ? 2 : 1, cols = Math.max(2, Math.round((w - 0.4) / 1.45)), doorX = (rnd() < 0.5 ? -1 : 1) * (w / 2 - 0.95);
  const list = [];
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const x = -w / 2 + (c + 0.5) * w / cols, y = 1.75 + f * 2.15;
    if (f === 0 && Math.abs(x - doorX) < 0.85) continue;
    list.push([x, y, f || ground ? 0.74 : 1.04, f || ground ? 1.02 : 1.16]);
  }
  const accent = base===C.salmon ? '#224bb3' : base===C.ochre ? '#157160'
    : base===C.falu ? '#00bac6' : base===C.blue ? '#ff9624' : '#fa3035';
  const front = (P) => {
    cladding(P, base);
    P.layer((g) => { g.fillRect(P.box.x0, 0.5, 0.24, P.box.h); g.fillRect(P.box.x1 - 0.24, 0.5, 0.24, P.box.h); g.fillRect(P.box.x0, P.box.y1 - 0.22, P.box.w, 0.22); }, C.trim, { depth: 0.75 });
    windows(P, list, { shutter });
    doorAt(P, doorX, 0.86, 1.75, doorCol);
    if (sign) {   // a hanging board with a printed fish: the fish shop, the chandler
      P.layer((g) => { D.rect(g, doorX - 0.75, 2.65, 1.5, 0.62, 0.08); }, sign, { depth: 0.8, rim: 0.4 });
      P.draw((g) => { g.fillStyle = A(C.trim, 0.9); D.ell(g, doorX - 0.05, 2.96, 0.38, 0.14); D.poly(g, [[doorX + 0.3, 2.96], [doorX + 0.5, 3.12], [doorX + 0.5, 2.8]]); g.fillStyle = C.ink; D.ell(g, doorX - 0.3, 2.99, 0.03, 0.03); });
    }
    const fb = list.find(([, y]) => y < 2);   // one flower box under a ground-floor window
    if (ground && fb) { P.layer((g) => g.fillRect(fb[0] - 0.48, fb[1] - 0.86, 0.96, 0.22), C.woodDark, { depth: 0.7 }); P.layer((g) => { for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#d9584a' : '#f1e3c4'; D.ell(g, fb[0] - 0.4 + k * 0.13, fb[1] - 0.6 + (k % 3) * 0.04, 0.09, 0.09); } }, '#d9584a', { depth: 0.5 }); }
    if (!ground) facade(P,w,wallH,doorX,accent,sign);
    P.innerShade(S(base, -0.6), { alpha: 0.32, blurPx: 10 });
  };
  const gable = (P) => {
    cladding(P, base);
    const cx = (P.box.x0 + P.box.x1) / 2;
    windows(P, [[cx, wallH + roofH * 0.32, 0.56, 0.7]].concat(floors > 1 ? [[cx, 3.9, 0.7, 0.98]] : []), {});
    P.innerShade(S(base, -0.6), { alpha: 0.36, blurPx: 10 });
  };
  const node = boxFold({ w, d, wallH, roofH, overhang: 0.28, paper: H.paper, seed: Math.floor(rnd() * 1e4), paints: { front, gable, roof: roofPaint(roof, roofKind) }, print: opts });
  if (!ground) canopy(node,w,doorX,accent,opts);
  if (rnd() < 0.8) {
    const ch = makeCard(P2.shape.rect(0.6, 1.9), { paint: brick, ...opts, seed: Math.floor(rnd() * 1e4) });
    ch.position.set((rnd() < 0.5 ? -1 : 1) * w * 0.27, -0.55, 0.02); node.userData.ridge.add(ch); chimneys.push(ch);
  }
  H.glowing(node);
  node.name = 'house';
  if (ground) return popup(null, null, { node, height: wallH + roofH, x: wx, z: wz, yaw: seg.yaw, level: true });
  return onDeck(seg, lx, lz, null, null, { node, height: wallH + roofH });
}

// ---- 7. pieces drawn and printed in one go (drawnPiece: every fill its own cut layer) -----------------------------
const piece = (draw, o) => P2.drawnPiece(draw, o);
const withGlow = ([pts, paint], glow) => [pts, (P) => { paint(P); P.glow(glow); }];
const K = {
  bollard: () => piece((g, ink) => { g.fillStyle = ink('#3e4a43'); D.rect(g, -0.26, 0, 0.52, 0.62, 0.12); D.ell(g, 0, 0.66, 0.32, 0.12); D.rect(g, -0.36, 0, 0.72, 0.14, 0.04); g.fillStyle = ink('#c9b98f'); D.ell(g, -0.04, 0.68, 0.18, 0.06); }, { w: 0.8, h: 0.85, name: 'bollard' }),
  crates: () => piece((g, ink) => {
    for (const [x, y, w, h, c] of [[-0.75, 0, 1.0, 0.75, C.woodPale], [0.3, 0, 1.0, 0.75, S(C.woodPale, -0.08)], [-0.25, 0.75, 1.0, 0.7, C.wood]]) {
      g.fillStyle = ink(c); D.rect(g, x, y, w, h, 0.03); g.fillStyle = ink(S(c, -0.4), 'print'); D.rect(g, x + 0.06, y + h * 0.45, w - 0.12, 0.05); D.rect(g, x + 0.06, y + 0.06, 0.06, h - 0.12); D.rect(g, x + w - 0.12, y + 0.06, 0.06, h - 0.12);
    }
    g.fillStyle = ink('#c9d2d6'); for (let k = 0; k < 5; k++) D.ell(g, -0.6 + k * 0.17, 0.78, 0.12, 0.05, 0.3);   // fish on ice
  }, { w: 2.8, h: 1.7, name: 'crates' }),
  barrel: () => piece((g, ink) => { g.fillStyle = ink(C.wood); D.rect(g, -0.42, 0, 0.84, 1.15, 0.26); g.fillStyle = ink(C.tar, 'print'); for (const y of [0.22, 0.88]) D.rect(g, -0.42, y, 0.84, 0.07); g.fillStyle = ink(S(C.wood, 0.25), 'print'); D.rect(g, -0.2, 0.1, 0.05, 0.95); }, { w: 1.0, h: 1.2, name: 'barrel' }),
  pots: () => piece((g, ink) => {   // lobster pots: netted half-barrels stacked, with a coil of rope
    for (const [x, y, c] of [[-0.5, 0, C.net], [0.36, 0, S(C.net, 0.1)], [-0.08, 0.52, S(C.net, -0.08)]]) { g.fillStyle = ink(c); D.rect(g, x - 0.46, y, 0.92, 0.66, 0.26); g.fillStyle = ink(C.trim, 'print'); for (let k = -2; k <= 2; k++) D.rect(g, x + k * 0.16 - 0.015, y + 0.06, 0.03, 0.5); }
    g.fillStyle = ink(C.rope); D.ell(g, 1.0, 0.16, 0.36, 0.16); g.fillStyle = ink(S(C.rope, -0.3), 'print'); D.ell(g, 1.0, 0.18, 0.15, 0.06);
  }, { w: 3.0, h: 1.4, name: 'pots' }),
  netRack: () => piece((g, ink) => {   // fishing nets hung to dry between two posts, cork floats along the top
    g.fillStyle = ink(C.woodDark); D.rect(g, -1.6, 0, 0.14, 2.4); D.rect(g, 1.46, 0, 0.14, 2.4); D.rect(g, -1.7, 2.25, 3.4, 0.14);
    g.fillStyle = ink(C.net); D.poly(g, [[-1.5, 2.25], [1.5, 2.25], [1.38, 0.9], [0.6, 0.62], [-0.3, 0.8], [-1.1, 0.55], [-1.46, 0.9]]);
    g.strokeStyle = ink(MX(C.net, C.trim, 0.55), 'print'); g.lineWidth = 0.03;
    for (let k = -8; k <= 8; k++) { g.beginPath(); g.moveTo(k * 0.2, 2.25); g.lineTo(k * 0.2 + 0.5, 0.6); g.stroke(); g.beginPath(); g.moveTo(k * 0.2, 2.25); g.lineTo(k * 0.2 - 0.5, 0.6); g.stroke(); }
    g.fillStyle = ink(C.oil); for (let k = 0; k < 7; k++) D.ell(g, -1.3 + k * 0.43, 2.2, 0.11, 0.08);
  }, { w: 3.6, h: 2.6, name: 'net rack' }),
  bench: () => piece((g, ink) => { g.fillStyle = ink(C.woodDark); D.rect(g, -0.9, 0, 0.12, 0.5); D.rect(g, 0.78, 0, 0.12, 0.5); g.fillStyle = ink(C.wood); D.rect(g, -1.0, 0.45, 2.0, 0.14, 0.03); D.rect(g, -1.0, 0.75, 2.0, 0.24, 0.03); D.rect(g, -0.85, 0.55, 0.1, 0.25); D.rect(g, 0.75, 0.55, 0.1, 0.25); }, { w: 2.2, h: 1.1, name: 'bench' }),
  fisher: () => piece((g, ink) => {   // a fisherman in an oilskin and a sou'wester, carrying a basket of fish
    g.fillStyle = ink(C.tar); D.rect(g, -0.32, 0, 0.26, 0.95, 0.06); D.rect(g, 0.06, 0, 0.26, 0.95, 0.06);
    g.fillStyle = ink(C.oil); D.poly(g, [[-0.48, 0.8], [0.48, 0.8], [0.36, 2.0], [-0.36, 2.0]]); D.rect(g, 0.32, 1.1, 0.2, 0.75, 0.08);
    g.fillStyle = ink(C.woodPale); D.rect(g, 0.38, 0.7, 0.62, 0.45, 0.1); g.fillStyle = ink('#c8d0d4', 'print'); D.ell(g, 0.62, 1.12, 0.22, 0.06);
    g.fillStyle = ink('#e7b590'); D.ell(g, 0, 2.27, 0.27, 0.3);
    g.fillStyle = ink(C.oil); D.poly(g, [[-0.45, 2.35], [0.45, 2.42], [0.3, 2.62], [-0.2, 2.68]]);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, 0.1, 2.27, 0.035, 0.035); g.fillStyle = ink('#f2efe6', 'print'); D.ell(g, -0.02, 2.06, 0.2, 0.08);
  }, { w: 2.2, h: 2.8, name: 'fisher' }),
  woman: () => piece((g, ink) => {   // a net-mender in a blue dress and a red scarf
    g.fillStyle = ink(C.blue); D.poly(g, [[-0.55, 0], [0.55, 0], [0.32, 1.85], [-0.32, 1.85]]);
    g.fillStyle = ink(C.trim); D.poly(g, [[-0.34, 0.1], [0.34, 0.1], [0.22, 1.1], [-0.22, 1.1]]);
    g.fillStyle = ink('#e7b590'); D.ell(g, 0, 2.12, 0.26, 0.3); g.fillStyle = ink(C.lantern); D.poly(g, [[-0.33, 2.1], [0, 2.52], [0.33, 2.1], [0.36, 1.8], [-0.36, 1.8]]);
    g.fillStyle = ink(C.ink, 'print'); D.ell(g, 0.09, 2.1, 0.035, 0.035);
    g.fillStyle = ink(C.woodPale); D.ell(g, -0.62, 0.95, 0.4, 0.26); g.fillStyle = ink(C.net, 'print'); D.rect(g, -0.95, 0.95, 0.66, 0.06);
  }, { w: 2.2, h: 2.6, name: 'woman' }),
  cat: () => piece((g, ink) => { g.fillStyle = ink('#3d3533'); D.ell(g, 0, 0.4, 0.5, 0.32); D.ell(g, 0.48, 0.72, 0.24, 0.22); D.poly(g, [[0.32, 0.86], [0.38, 1.1], [0.48, 0.9]]); D.poly(g, [[0.52, 0.9], [0.64, 1.1], [0.68, 0.86]]); D.rect(g, -0.62, 0.32, 0.18, 0.62, 0.08); g.fillStyle = ink('#f2e8d4', 'print'); D.ell(g, 0.5, 0.62, 0.1, 0.06); g.fillStyle = ink('#e8c14a', 'print'); D.ell(g, 0.56, 0.76, 0.04, 0.04); }, { w: 1.5, h: 1.2, name: 'cat' }),
  pile: () => piece((g, ink) => { g.fillStyle = ink(C.woodDark); D.rect(g, -0.2, 0, 0.4, 2.0, 0.08); g.fillStyle = ink(A(C.weed, 1)); D.rect(g, -0.22, 0, 0.44, 0.45, 0.04); g.fillStyle = ink(S(C.woodDark, 0.3), 'print'); D.rect(g, -0.1, 0.5, 0.04, 1.4); g.fillStyle = ink(C.rope); D.rect(g, -0.24, 1.3, 0.48, 0.12); }, { w: 0.6, h: 2.1, name: 'pile' }),
  pileGull: () => piece((g, ink) => { g.fillStyle = ink(C.woodDark); D.rect(g, -0.2, 0, 0.4, 2.0, 0.08); g.fillStyle = ink(C.weed); D.rect(g, -0.22, 0, 0.44, 0.45, 0.04); g.fillStyle = ink(C.rope); D.rect(g, -0.24, 1.3, 0.48, 0.12); g.fillStyle = ink(C.gullWing); D.poly(g, [[-0.5, 2.38], [0.1, 2.56], [0.24, 2.36], [-0.28, 2.27]]); g.fillStyle = ink(C.gull); D.ell(g, 0, 2.36, 0.38, 0.18); D.ell(g, 0.32, 2.55, 0.15, 0.14); g.fillStyle = ink(C.oil); D.poly(g, [[0.44, 2.57], [0.66, 2.53], [0.44, 2.5]]); D.rect(g, -0.06, 1.98, 0.05, 0.22); D.rect(g, 0.06, 1.98, 0.05, 0.22); g.fillStyle = ink(C.ink, 'print'); D.ell(g, 0.36, 2.59, 0.028, 0.028); }, { w: 1.4, h: 2.8, name: 'pile and gull' }),
  buoy: (c) => piece((g, ink) => { g.fillStyle = ink(c); D.ell(g, 0, 0.42, 0.4, 0.42); g.fillStyle = ink(C.trim); D.rect(g, -0.4, 0.34, 0.8, 0.18); g.fillStyle = ink(C.tar); D.rect(g, -0.05, 0.8, 0.1, 0.45); D.ell(g, 0, 1.28, 0.12, 0.08); }, { w: 1.0, h: 1.45, name: 'buoy' }),
  upturned: () => piece((g, ink) => {   // a dinghy upturned on two trestles for tarring
    g.fillStyle = ink(C.woodDark); for (const x of [-0.9, 0.9]) { D.poly(g, [[x - 0.4, 0], [x - 0.28, 0], [x, 0.75], [x + 0.28, 0], [x + 0.4, 0], [x + 0.06, 0.85], [x - 0.06, 0.85]]); }
    g.fillStyle = ink(C.hullGreen); D.poly(g, [[-1.6, 0.8], [1.7, 0.8], [1.3, 1.45], [-1.2, 1.45]]); g.fillStyle = ink(C.hullCream); D.rect(g, -1.55, 0.8, 3.2, 0.14);
    g.fillStyle = ink(S(C.hullGreen, -0.3), 'print'); for (const y of [1.1, 1.3]) D.rect(g, -1.3, y, 2.6, 0.03);
  }, { w: 3.6, h: 1.6, name: 'upturned boat' }),
  cart: () => piece((g, ink) => {   // a handcart with a crate of fish and a coil of rope
    g.fillStyle = ink(C.woodDark); D.rect(g, 0.8, 0.5, 1.0, 0.1); D.rect(g, -1.0, 0.45, 1.9, 0.12);
    g.fillStyle = ink(C.woodPale); D.rect(g, -0.95, 0.55, 1.6, 0.55, 0.03); g.fillStyle = ink(C.rope); D.ell(g, -0.35, 1.18, 0.38, 0.14);
    g.fillStyle = ink('#c9d2d6'); for (let k = 0; k < 4; k++) D.ell(g, 0.12 + k * 0.13, 1.14, 0.1, 0.045, 0.4);
    g.fillStyle = ink(C.tar); D.ell(g, -0.2, 0.38, 0.38, 0.38); g.fillStyle = ink(C.woodPale, 'print'); D.ell(g, -0.2, 0.38, 0.08, 0.08);
  }, { w: 3.8, h: 1.5, name: 'cart' }),
  stairs: (hgt) => {   // a flight of granite steps down the quay face to the water, standing just in front of the face
    const n = 5, run = 0.55, rise = hgt / n, pts = [[0, 0], [n * run + 0.4, 0]];
    for (let k = n; k >= 1; k--) pts.push([k * run + 0.4, (n - k + 1) * rise], [(k - 1) * run + 0.4, (n - k + 1) * rise]);
    pts.push([0, hgt]);
    return [pts.map(([x, y]) => [x - (n * run + 0.4) / 2, y]), (P) => { sheet(P, C.stone, 0.06, 0.3); P.layer((g) => { for (let k = 1; k <= n; k++) g.fillRect(-(n * run + 0.4) / 2 + (n - k) * run + 0.4 - 0.05, k * rise - 0.09, run * k + 0.1, 0.09); }, C.stoneC, { depth: 0.6, rim: 0.4 }); P.draw((g) => { g.fillStyle = A(C.weed, 0.55); g.fillRect(P.box.x0, 0, P.box.w, 0.14); }); P.innerShade('#3a2e24', { alpha: 0.3, blurPx: 5 }); }];
  },
  tuft: () => [P2.roughen(P2.shape.mound(rnd, { w: 2.2, h: 1.3, lobes: 9, depth: 0.45 }), rnd), (P) => { sheet(P, C.grassB, 0.1, 0.4); P.layer((g) => { for (let k = 0; k < 9; k++) { const x = P.box.x0 + 0.2 + k * 0.22, hh = 0.7 + rnd() * 0.5; D.poly(g, [[x - 0.07, 0], [x + 0.07, 0], [x + 0.18 * (rnd() - 0.5), hh]]); } }, MX(C.grass, C.trim, 0.25), { depth: 0.5 }); P.innerShade(S(C.grassB, -0.6), { alpha: 0.4, blurPx: 6 }); }],
};
// boats: a hull with a gunwale stripe, a wheelhouse with lit windows, a mast; seen from the side, a beam view behind
function trawler(hull, cabin, roofC, scale = 1) {
  const [pts, paint] = withGlow(piece((g, ink) => {
    g.fillStyle = ink(C.woodDark); D.rect(g, 0.9, 1.0, 0.1, 2.9); D.poly(g, [[0.95, 3.7], [-1.6, 1.6], [-1.5, 1.5], [0.95, 3.5]]);   // mast and boom
    g.fillStyle = ink(C.net); D.poly(g, [[-1.55, 1.55], [-1.1, 1.0], [-0.4, 1.05], [-0.2, 2.2]]);                               // the net on the boom
    g.fillStyle = ink(hull); D.poly(g, [[-2.3, 1.1], [2.5, 1.32], [2.0, 0.0], [-1.85, 0.0]]);
    g.fillStyle = ink(C.hullCream); D.poly(g, [[-2.28, 1.1], [2.48, 1.32], [2.42, 1.08], [-2.22, 0.88]]);
    g.fillStyle = ink(cabin); D.rect(g, 0.1, 1.05, 1.35, 1.05, 0.05);
    g.fillStyle = ink(roofC); D.rect(g, -0.02, 2.05, 1.6, 0.2, 0.04);
    g.fillStyle = ink(C.pane); D.rect(g, 0.25, 1.48, 0.42, 0.4); D.rect(g, 0.88, 1.48, 0.42, 0.4);
    g.fillStyle = ink(C.lantern); D.ell(g, -1.2, 0.62, 0.22, 0.22); g.fillStyle = ink(C.trim, 'print'); D.ell(g, -1.2, 0.62, 0.1, 0.1);
    g.fillStyle = ink(C.trim, 'print'); D.rect(g, 1.6, 0.55, 0.5, 0.06);
  }, { w: 5.2, h: 4.0, name: 'trawler' }), (g) => { g.fillRect(0.28, 1.51, 0.36, 0.34); g.fillRect(0.91, 1.51, 0.36, 0.34); });
  const second = { pts: P2.fromDrawing((g) => { D.poly(g, [[-0.9, 1.1], [0.9, 1.1], [0.62, 0], [-0.62, 0]]); D.rect(g, -0.5, 1.0, 1.0, 1.1); }, { w: 2.0, h: 2.3, name: 'beam' }), paint: (P) => { sheet(P, hull, 0.08, 0.3); P.layer((g) => D.rect(g, -0.5, 1.0, 1.0, 1.1), cabin, { depth: 0.7 }); }, ymax: 2.2, scale: 0.8 };
  return { pts, paint, second, scale };
}
const rowboat = (hull, coat = C.oil) => piece((g, ink) => {   // a skiff with high sides and someone at the oars
  g.fillStyle = ink(C.tar); D.rect(g, -0.32, 0.7, 0.5, 0.62, 0.12);
  g.fillStyle = ink(coat); D.poly(g, [[-0.38, 0.62], [0.26, 0.62], [0.16, 1.32], [-0.3, 1.32]]);
  g.fillStyle = ink('#e7b590'); D.ell(g, -0.06, 1.52, 0.2, 0.22); g.fillStyle = ink(S(coat, -0.15)); D.poly(g, [[-0.34, 1.6], [0.24, 1.64], [0.14, 1.8], [-0.18, 1.82]]);
  g.fillStyle = ink(hull); D.poly(g, [[-1.35, 0.82], [1.42, 0.96], [1.0, 0], [-0.98, 0]]);
  g.fillStyle = ink(C.hullCream); D.poly(g, [[-1.35, 0.82], [1.42, 0.96], [1.38, 0.78], [-1.3, 0.66]]);
  g.fillStyle = ink(S(hull, -0.3), 'print'); D.rect(g, -0.9, 0.32, 1.85, 0.04);
}, { w: 3.2, h: 2.0, name: 'skiff' });
const sailboat = () => piece((g, ink) => {
  g.fillStyle = ink(C.woodDark); D.rect(g, -0.06, 0.6, 0.12, 4.0);
  g.fillStyle = ink(C.sail); D.poly(g, [[0.08, 4.4], [0.08, 0.95], [1.9, 0.95]]); g.fillStyle = ink(MX(C.sail, C.salmon, 0.35)); D.poly(g, [[-0.03, 3.9], [-0.03, 1.1], [-1.5, 1.05]]);
  g.fillStyle = ink(C.hullGreen); D.poly(g, [[-1.8, 0.85], [2.0, 0.95], [1.5, 0], [-1.4, 0]]);
  g.fillStyle = ink(C.hullCream); D.poly(g, [[-1.78, 0.85], [1.98, 0.95], [1.93, 0.75], [-1.72, 0.66]]);
  g.fillStyle = ink(C.lantern); D.poly(g, [[0, 4.6], [0.55, 4.45], [0, 4.3]]);
}, { w: 4.2, h: 4.8, name: 'sailboat' });

// lantern string: one post (a lamp on top) and the rope sagging to the next post, paper lanterns hanging from it
function lanternUnit(span, postH, seed, endPost = false) {
  const lr = P2.rng(seed), n = Math.round(span / 1.15), sag = 0.55, cols = [C.lantern, C.lanternB, C.lanternC, C.lanternB];
  const ropeY = (x) => postH - 0.3 - sag * (1 - ((2 * x) / span) ** 2);
  const L = [];
  for (let k = 0; k < n; k++) { const x = -span / 2 + (k + 0.5) * span / n; L.push([x, ropeY(x) - 0.52 - lr() * 0.12, cols[(k + seed) % cols.length]]); }
  const post = (x) => (g, ink) => { g.fillStyle = ink(C.tar); D.rect(g, x - 0.08, 0, 0.16, postH); D.rect(g, x - 0.2, 0, 0.4, 0.22, 0.04); D.rect(g, x - 0.22, postH - 0.04, 0.44, 0.1); g.fillStyle = ink(C.glass); D.rect(g, x - 0.16, postH + 0.06, 0.32, 0.4, 0.04); g.fillStyle = ink(C.tar); D.poly(g, [[x - 0.26, postH + 0.44], [x, postH + 0.7], [x + 0.26, postH + 0.44]]); };
  const [pts, paint] = piece((g, ink) => {
    post(-span / 2)(g, ink); if (endPost) post(span / 2)(g, ink);
    g.fillStyle = ink(C.rope); g.beginPath();   // the rope as a thin filled band (so it is part of the cut)
    for (let x = -span / 2; x <= span / 2 + 1e-6; x += span / 24) g.lineTo(x, ropeY(x) + 0.04);
    for (let x = span / 2; x >= -span / 2 - 1e-6; x -= span / 24) g.lineTo(x, ropeY(x) - 0.04);
    g.fill();
    for (const [x, y, c] of L) {
      g.fillStyle=ink(C.tar);D.rect(g,x-.038,y+.31,.076,ropeY(x)-y-.27);
      g.fillStyle=ink(c);D.ell(g,x,y,.42,.48);
      g.fillStyle=ink(C.tar);D.rect(g,x-.22,y+.38,.44,.12);D.rect(g,x-.22,y-.5,.44,.12);
      g.fillStyle=ink(C.lantern);D.poly(g,[[x-.063,y-.46],[x+.063,y-.46],[x+.115,y-.83],[x-.115,y-.83]]);
    }
  }, { w: span + 0.8, h: postH + 0.8, res: 70, name: 'lanterns' });
  const glow = (g) => { for (const [x, y] of L) D.ell(g, x, y, 0.165, 0.29); g.fillRect(-span / 2 - 0.12, postH + 0.1, 0.24, 0.32); if (endPost) g.fillRect(span / 2 - 0.12, postH + 0.1, 0.24, 0.32); };
  return [pts, (P) => { paint(P); lanternPrint(P,L); P.glow(glow); },L];
}
const lanterns = [];   // A span shares a light cue with its pennants and gilded water marks.
let lampN = 0;
const addLamp = (x, y, z, k, d) => { H.lamp(x, y, z, k, d); return lampN++; };
function lanternString(seg, lx0, lx1, lz, t0) {
  const n = Math.max(1, Math.round((lx1 - lx0) / 5.2)), span = (lx1 - lx0) / n, postH = 3.5;
  for (let k = 0; k < n; k++) {
    const lx = lx0 + (k + 0.5) * span, [wx, wz] = seg.toWorld(lx, lz), [pts, paint, lights] = lanternUnit(span, postH, 7 + seg.i * 11 + k, k === n - 1);
    const mesh = makeCard(pts, { paint, ...H.cardOpts(wx, wz, 1, seg.deck), edgeWidth:.035, glowColor: '#ffb432', glow: 0.1 });
    onDeck(seg, lx, lz, null, null, { node: mesh, height: postH });
    const [px, pz] = seg.toWorld(lx - span / 2, lz + 0.3);
    const lamp = k % 2 === 0 ? addLamp(px, seg.h + postH + 0.3, pz, 0.6, 9) : -1;
    const flutter=rig(mesh,span,H,7+seg.i*11+k,lights,k===n-1);
    lanterns.push({mesh,tl:t0+(wx+30)*.075,li:lamp,seg,lx,lights,flutter,on:0});
  }
}

// a crane on the quay: an A-frame mast, a boom that luffs slowly, a crate hanging from it that swings like a pendulum
const movers = [];
function crane(seg, lx, lz) {
  const [wx, wz] = seg.toWorld(lx, lz), o = H.cardOpts(wx, wz, 1, seg.deck), wood = (P) => { sheet(P, C.woodDark, 0.08, 0.3); P.marks('hatch', { color: S(C.woodDark, -0.4), alpha: 0.35, size: 0.04 }); };
  const g = new THREE.Group();
  const mast = makeCard(P2.fromDrawing((gg) => { D.rect(gg, -0.15, 0, 0.3, 4.65, 0.04); D.rect(gg, -1.0, 0, 2.0, 0.3, 0.05); D.poly(gg, [[-0.15, 0.28], [-0.75, 0.28], [-0.15, 1.2]]); D.poly(gg, [[0.15, 0.28], [0.75, 0.28], [0.15, 1.2]]); D.rect(gg, -0.3, 4.3, 0.6, 0.3, 0.05); }, { w: 2.2, h: 4.8, name: 'crane' }), { paint: wood, ...o, seed: 901 });
  const boomPivot = new THREE.Group(); boomPivot.position.set(0, 4.45, 0.09);
  const boom = makeCard([[0, -0.12], [4.6, -0.06], [4.6, 0.08], [0, 0.14]].map(([x, y]) => [x, y]), { paint: wood, ...o, seed: 902, folds: [] });
  const tip = new THREE.Group(); tip.position.set(4.45, 0, 0.09);
  const hook = makeCard(P2.fromDrawing((gg) => { D.rect(gg, -0.03, 0.6, 0.06, 1.8); D.rect(gg, -0.42, 0, 0.84, 0.68, 0.04); }, { w: 1.0, h: 2.5, name: 'hook' }).map(([x, y]) => [x, y - 2.4]), { paint: (P) => { sheet(P, C.woodPale, 0.08, 0.3); P.layer((gg) => gg.fillRect(-0.04, -1.8, 0.08, 1.8), C.tar, { depth: 0.5 }); P.layer((gg) => gg.fillRect(-0.42, -2.05, 0.84, 0.12), C.lantern, { depth: 0.5 }); }, ...o, seed: 903, folds: [] });
  boomPivot.add(boom); boom.add(tip); tip.add(hook); g.add(mast, boomPivot);
  onDeck(seg, lx, lz, null, null, { node: g, height: 4.6, yaw: faceCam(seg, 0.4) });
  movers.push((t) => { const a = 0.32 + 0.1 * Math.sin(t * 0.42); boomPivot.rotation.z = a; tip.rotation.z = -a + 0.09 * Math.sin(t * 1.55 + 0.4); });
}
// the fish stall: a striped awning on posts and a back board, then the counter with fish on ice in front of it
function stall(seg, lx, lz) {
  const [wx, wz] = seg.toWorld(lx, lz), o = H.cardOpts(wx, wz, 1, seg.deck);
  const back = piece((g, ink) => {
    g.fillStyle = ink(C.woodDark); D.rect(g, -1.5, 0, 0.14, 2.3); D.rect(g, 1.36, 0, 0.14, 2.3);
    g.fillStyle = ink(C.cream); D.poly(g, [[-1.75, 2.1], [1.75, 2.1], [1.55, 2.75], [-1.55, 2.75]]);
    g.fillStyle = ink(C.lantern, 'print'); for (let k = 0; k < 7; k += 2) D.poly(g, [[-1.75 + k * 0.5, 2.1], [-1.25 + k * 0.5, 2.1], [-1.3 + k * 0.45, 2.75], [-1.55 + k * 0.45, 2.75]]);
    g.fillStyle = ink(C.cream); for (let k = 0; k < 7; k++) D.ell(g, -1.5 + k * 0.5, 2.1, 0.25, 0.16);
  }, { w: 3.8, h: 2.9, name: 'stall back' });
  const front = piece((g, ink) => {
    g.fillStyle = ink(C.blue); D.rect(g, -1.4, 0, 2.8, 0.95, 0.04);
    g.fillStyle = ink('#d3dade'); D.rect(g, -1.35, 0.95, 2.7, 0.2, 0.05);
    for (let k = 0; k < 9; k++) { g.fillStyle = ink(k % 3 ? '#9fb0b8' : '#d89a6a'); D.ell(g, -1.15 + k * 0.29, 1.2, 0.17, 0.07, 0.25); }
    g.fillStyle = ink(C.trim, 'print'); D.rect(g, -1.1, 0.42, 2.2, 0.05);
  }, { w: 3.0, h: 1.4, name: 'stall front' });
  const node = layeredCard([{ pts: back[0], paint: back[1], z: 0 }, { pts: front[0], paint: front[1], z: 0.65 }], { ...o, seed: 950 });
  onDeck(seg, lx, lz, null, null, { node, height: 2.8, yaw: faceCam(seg, 0.5) });
}

// ---- 8. the lighthouse on its rocks, at the end of the breakwater; rocks as V-folds; the church and the hills ------
const rockOutline = (w, h) => P2.roughen(P2.shape.mound(rnd, { w, h, lobes: 3, depth: 0.12 }), rnd);
const rockPaint = (P) => {
  sheet(P, '#8f887c', 0.1, 0.5);
  P.layer((g) => { const { box } = P; D.poly(g, [[box.x0 + box.w * 0.55, 0], [box.x1, 0], [box.x1, box.h * 0.4], [box.x0 + box.w * 0.62, box.h]]); }, '#77716a', { depth: 0.8 });
  P.layer((g) => { const { box } = P; D.poly(g, [[box.x0, 0], [box.x0 + box.w * 0.38, 0], [box.x0 + box.w * 0.45, box.h * 0.95], [box.x0, box.h * 0.45]]); }, '#aaa295', { depth: 0.6 });
  P.draw((g) => { const { box } = P; g.fillStyle = A(C.weed, 0.75); g.beginPath(); g.moveTo(box.x0, 0); for (let x = box.x0; x <= box.x1; x += 0.2) g.lineTo(x, 0.25 + 0.12 * Math.sin(x * 3.1)); g.lineTo(box.x1, 0); g.fill(); g.fillStyle = A('#d9cf9a', 0.5); for (let k = 0; k < 9; k++) D.ell(g, box.x0 + rnd() * box.w, box.h * (0.5 + rnd() * 0.4), 0.12, 0.08); });
  P.innerShade('#2e2a26', { alpha: 0.4, blurPx: 8 });
};
function rock(x, z, w = 3.6, h = 2.0, later = 0) { return popup(rockOutline(w, h), rockPaint, { x, z, cross: 'quarter', angle: 126, later }); }
let beacon;
const LH = [19.8, -0.8];
function lighthouse() {
  const [x, z] = LH, opts = H.cardOpts(x, z), hT = 8.2;
  const band = (P) => { const { box } = P; sheet(P, C.cream, 0.06, 0.4); P.layer((g) => { g.fillRect(box.x0 - 0.1, 2.0, box.w + 0.2, 1.7); g.fillRect(box.x0 - 0.1, 5.4, box.w + 0.2, 1.7); }, C.falu, { depth: 0.8, rim: 0.4 }); P.layer((g) => g.fillRect(box.x0 - 0.1, -0.1, box.w + 0.2, 0.7), C.stone, { depth: 0.8 }); P.layer((g) => g.fillRect(box.x0 - 0.1, hT - 0.35, box.w + 0.2, 0.4), C.tar, { depth: 0.6 }); P.draw(g=>{
    for(const y of [1.86,3.71,5.26,7.12,7.67]) {
      g.fillStyle='#183059';g.fillRect(box.x0,y,box.w,.11);
      g.fillStyle='#ffc24a';g.fillRect(box.x0,y+.1,box.w,.056);
    }
    const x=box.x0+box.w/2;
    g.fillStyle='#162954';D.ell(g,x,2.88,.22,.28);
    g.fillStyle='#ffd368';D.ell(g,x,2.88,.129,.182);
  }); P.innerShade('#4a2b20', { alpha: 0.35, blurPx: 8 }); };
  const door = (P) => { band(P); const cx = (P.box.x0 + P.box.x1) / 2; doorAt(P, cx, 0.62, 1.2, C.woodDark); windows(P, [[cx, 4.6, 0.4, 0.6]]); };
  const tower = prismFold(P2.shape.ngon(10, 1.55), { h: hT, roof: 'flat', center: true, paper: H.paper, seed: 777, paints: { wall: [door, band, band, band, band, band, band, band, band, band], roof: (P) => sheet(P, C.stoneB, 0.05, 0.3) }, print: opts });
  tower.name = 'lighthouse';
  const th = popup(null, null, { node: tower, height: hT, x, z, level: true, yaw: 0.2 });
  const glass = (P) => { const { box } = P; P.fill(C.tar); P.layer((g) => g.fillRect(box.x0 + 0.08, 0.15, box.w - 0.16, box.h - 0.3), C.glass, { depth: 0.5 }); P.draw((g) => { g.fillStyle = A(C.tar, 0.8); g.fillRect((box.x0 + box.x1) / 2 - 0.03, 0, 0.06, box.h); }); P.glow((g) => g.fillRect(box.x0 + 0.1, 0.18, box.w - 0.2, box.h - 0.36)); };
  const room = prismFold(P2.shape.ngon(8, 0.95), { h: 1.25, roof: 'pyramid', roofH: 1.0, center: true, paper: H.paper, seed: 778, paints: { wall: glass, roof: (P) => { sheet(P, C.falu, 0.08, 0.3); P.innerShade('#3a1a10', { alpha: 0.3, blurPx: 6 }); } }, print: H.cardOpts(x, z, 1, tower.userData.top) });
  H.glowing(room);
  const rh = H.popup(null, null, { node: room, height: 2.2, parent: tower.userData.top, x: 0, z: 0, order: th.order + 0.5 });
  rise(rh, riseAt(x, z) + 0.5);
  beacon=rh;
  addLamp(x, hT + 1.4, z, 1.2, 14);
  for (const [dx, dz, w, h] of [[-2.6, 0.6, 3.8, 2.0], [2.4, 1.0, 3.4, 1.8], [-0.4, 2.4, 4.2, 1.7], [-3.0, -2.6, 3.4, 2.2]]) rock(x + dx, z + dz, w, h, -0.1);
}
function church(x, z) {
  const o = H.cardOpts(x, z);
  const white = (P) => { cladding(P, '#ece5d6', { seam: 0, plinth: 0.6 }); windows(P, [[0, 3.4, 0.7, 1.4]]); P.innerShade('#4a3a2a', { alpha: 0.3, blurPx: 10 }); };
  const hall = boxFold({ w: 6.2, d: 4.2, wallH: 4.2, roofH: 2.6, paper: H.paper, seed: 600, paints: { front: (P) => { cladding(P, '#ece5d6', { seam: 0, plinth: 0.6 }); windows(P, [[-1.8, 2.6, 0.7, 1.4], [0, 2.6, 0.7, 1.4], [1.8, 2.6, 0.7, 1.4]]); P.innerShade('#4a3a2a', { alpha: 0.3, blurPx: 10 }); }, gable: white, roof: roofPaint(C.slate, 'tar') }, print: o });
  H.glowing(hall);
  popup(null, null, { node: hall, height: 6.8, x: x + 4.6, z: z - 0.6, level: true });
  const tower = prismFold(P2.shape.rect(2.4, 2.4).map(([px, py]) => [px, -py + 1.2]), { h: 8.2, roof: 'pyramid', roofH: 4.6, center: true, paper: H.paper, seed: 601, paints: { wall: (P) => { cladding(P, '#ece5d6', { seam: 0, plinth: 0.6 }); windows(P, [[(P.box.x0 + P.box.x1) / 2, 6.6, 0.6, 1.0]]); P.innerShade('#4a3a2a', { alpha: 0.3, blurPx: 10 }); }, roof: (P) => { sheet(P, C.slate, 0.1, 0.3); P.marks('scale', { color: S(C.slate, -0.3), alpha: 0.5, size: 0.12 }); } }, print: o });
  H.glowing(tower);
  popup(null, null, { node: tower, height: 12, x, z, level: true, yaw: 0.12 });
}
const pine = (h) => {
  const w = h * 0.55, tiers = 5, pts = [[-0.22, 0], [0.22, 0]];
  const tierPts = [];
  for (let k = 0; k < tiers; k++) { const y0 = h * (0.1 + k * 0.15), tw = w * (1 - k * 0.17) / 2, y1 = y0 + h * 0.3; tierPts.push([y0, tw, y1]); }
  const outline = P2.shape.fromDrawing((g) => { g.fillRect(-0.22, 0, 0.44, h * 0.3); for (const [y0, tw, y1] of tierPts) D.poly(g, [[-tw, y0], [tw, y0], [0, y1]]); }, { w: w + 0.2, h: h + 0.1, res: 30 });
  return [outline, (P) => { P.fill(C.pineB); P.layer((g) => g.fillRect(-0.22, 0, 0.44, h * 0.3), '#6b4a34', { depth: 0.6 }); tierPts.forEach(([y0, tw, y1], k) => P.layer((g) => { D.poly(g, [[-tw, y0], [tw, y0], [0, y1]]); }, k % 2 ? C.pine : S(C.pine, 0.08), { rim: 0.7, depth: 0.8 })); P.marks('tick', { color: S(C.pine, 0.4), alpha: 0.35, size: 0.04 }); P.innerShade('#1e2a1e', { alpha: 0.4, blurPx: 8 }); }];
};
const birch = (h) => {
  const w = h * 0.62;
  const crown = P2.shape.radial(rnd, { cx: 0, cy: h * 0.62, rx: w / 2, ry: h * 0.38, lobes: 7, depth: 0.16, stalk: { w: 0.4, base: 0 } });
  return [crown, (P) => {
    const { box, g } = P;
    P.gradient(S(C.birch, 0.12), S(C.birch, -0.12), 0.5); P.felt(0.5);
    P.layer((gg) => { gg.fillRect(-0.2, 0, 0.4, h * 0.62); P2.fillLimb(gg, 0, h * 0.4, -w * 0.2, h * 0.55, -w * 0.32, h * 0.72, 0.16, 0.05); P2.fillLimb(gg, 0, h * 0.45, w * 0.18, h * 0.62, w * 0.3, h * 0.8, 0.15, 0.05); }, C.bark, { depth: 0.6 });
    P.draw(() => { g.fillStyle = A(C.ink, 0.6); for (let y = 0.4; y < h * 0.6; y += 0.5 + rnd() * 0.4) g.fillRect(-0.2, y, 0.16 + rnd() * 0.12, 0.06); });
    P.layer((gg) => { for (let k = 0; k < 22; k++) { const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * 0.85; gg.fillStyle = k % 3 ? C.birchB : S(C.birch, -0.18); P2.fillLeaf(gg, Math.cos(a) * w * 0.45 * rr, h * 0.62 + Math.sin(a) * h * 0.36 * rr, w * 0.16, rnd() * 3, 0.32); } }, C.birchB, { depth: 0.6 });
    P.innerShade('#2a2a12', { alpha: 0.4, blurPx: 10 });
  }];
};
const hillPaint = (col) => (P) => { sheet(P, col, 0.1, 0.5); P.layer((g) => { const { box } = P; g.beginPath(); g.moveTo(box.x0, box.h * 0.55); for (let x = box.x0; x <= box.x1; x += 0.5) g.lineTo(x, box.h * (0.6 + 0.12 * Math.sin(x * 0.4))); g.lineTo(box.x1, box.y1 + 1); g.lineTo(box.x0, box.y1 + 1); g.fill(); }, S(col, 0.1), { depth: 1.2, rim: 0.5 }); P.layer((g) => { for (let k = 0; k < 14; k++) D.ell(g, P.box.x0 + rnd() * P.box.w, P.box.h * (0.2 + rnd() * 0.3), 0.5 + rnd() * 0.6, 0.25, 0); }, C.heather, { depth: 0.6 }); P.innerShade('#26281e', { alpha: 0.35, blurPx: 12 }); };
const ridge = (w, h, lean = 0) => { const p = [[w / 2, 0]]; for (let i = 1; i < 30; i++) { const t = i / 30, x = w / 2 - t * w, k = Math.abs(x / (w / 2) - lean); p.push([x, h * Math.max(0.05, 1 - Math.pow(Math.min(1, k), 1.6)) * (0.94 + 0.06 * Math.sin(t * 13))]); } p.push([-w / 2, 0]); return P2.roughen(p, rnd); };

// ---- 9. the printed page: a cold sea against the granite quay, a shingle breakwater, lanes and grass on the land ---
const quayLine = (x) => { for (let i = 0; i < Q.length - 1; i++) if (x <= Q[i + 1][0] || i === Q.length - 2) { const t = (x - Q[i][0]) / (Q[i + 1][0] - Q[i][0]); return lerp(Q[i][1], Q[i + 1][1], t); } return 0; };
const BREAK = [[17.5, -7.6], [19.0, -5.2], [19.9, -2.4], [20.0, 0.6], [19.2, 2.8]];
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, water, bandOf, drifts }) => {
  washes([C.ground, C.groundB, C.groundC, C.grass]);
  // the land behind the quay: lanes up to the church and patches of salt grass
  torn([[-40, -30], [-6, -16], [12, -26], [40, -40], [40, -60], [-40, -60]], A(C.grass, 0.55));
  torn(bandOf(P2.pathLine([[-30, -9], [-14, -14], [-6, -17], [4, -24], [16, -30]]).pts, 0.9), C.lane);
  // the sea: past the quay faces to the frame's lower and right edges; a deeper channel out past the breakwater
  const shore = [[-70, quayLine(-70) + 0.05]];
  for (let x = -60; x <= 17.5; x += 0.5) shore.push([x, quayLine(x) + 0.12]);
  const sea = [...shore, [24, -12], [70, -22], [70, 40], [-70, 40]];
  water(sea, { colors: [C.sea, null], rim: null, edge: 'cut', marks: 'none' });
  torn([[-70, 22], [-20, 12], [4, 7], [26, 9], [70, -6], [70, 40], [-70, 40]], A(C.seaDeep, 0.5), 'rgba(0,0,0,0)');
  current(g,X,Z,ppu,sea,quayLine);
  // the breakwater: a strip of shingle from the quay's end out to the lighthouse rock
  torn([...bandOf(BREAK, 1.8)], C.shingle);
  for (let k = 0; k < 160; k++) { const i = Math.floor(r() * (BREAK.length - 1)), t = r(), x = lerp(BREAK[i][0], BREAK[i + 1][0], t) + (r() - 0.5) * 3, z = lerp(BREAK[i][1], BREAK[i + 1][1], t) + (r() - 0.5) * 3; g.fillStyle = A(r() < 0.5 ? '#8f887c' : '#eee6d4', 0.55); g.beginPath(); g.ellipse(X(x), Z(z), 0.12 * ppu, 0.08 * ppu, r() * 3, 0, 7); g.fill(); }
  // ripples: long pale lens slivers in staggered rows along the swell, sparse near the quay; foam where the sea meets rock
  g.lineCap = 'round';
  for (let k = 0; k < 1500; k++) {
    const x = -50 + r() * 110, z = -20 + r() * 55; if (z < quayLine(Math.min(x, 17.5)) + 1.2 || (x > 15 && Math.hypot(x - 19.6, z + 2) < 6)) continue;
    const l = (0.6 + r() * 1.3) * ppu, pale = r() < 0.7;
    g.strokeStyle = pale ? A(C.foam, 0.26 + r() * 0.25) : A(C.seaDeep, 0.6); g.lineWidth = (pale ? 0.1 : 0.08) * ppu;
    g.beginPath(); g.moveTo(X(x) - l / 2, Z(z)); g.quadraticCurveTo(X(x), Z(z) - 0.1 * ppu, X(x) + l / 2, Z(z)); g.stroke();
  }
  for (const [x, z, rr] of [[LH[0], LH[1], 4.0], [19.0, -5.2, 2.4], [20.0, 1.6, 2.8]]) for (let k = 0; k < 26; k++) { const a = r() * 6.28, d = rr * (1 + r() * 0.25); g.strokeStyle = A(C.foam, 0.7); g.lineWidth = 0.12 * ppu; g.beginPath(); g.arc(X(x + Math.cos(a) * d), Z(z + Math.sin(a) * d * 0.8), 0.35 * ppu, a, a + 1.2); g.stroke(); }
  // the lanterns' light printed on the water: warm dashes below the quay, broken by the swell
  for (let k = 0; k < 120; k++) { const x = -26 + r() * 40, z = quayLine(x) + 1 + r() * 4.5; g.fillStyle = A(k % 3 ? C.foam : C.glass, 0.25 + r() * 0.25); g.fillRect(X(x), Z(z), (0.25 + r() * 0.5) * ppu, 0.09 * ppu); }
  // the ground's own marks: grass ticks and sea-pinks in drifts on the land only
  drifts((x, y) => { const wz = y / ppu + H.bounds.z0; if (wz > quayLine(x / ppu + H.bounds.x0) - 1) return; g.strokeStyle = A(r() < 0.5 ? C.grassB : '#7f8a5c', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 4 - r() * 4); g.stroke(); if (r() < 0.2) { g.fillStyle = '#e3a3b0'; g.beginPath(); g.arc(x + 2, y - 2, 1.5, 0, 7); g.fill(); } });
});

// ---- 10. build ------------------------------------------------------------------------------------------------
const wakes=[];
const boats = [];   // [handle, phase, roll amplitude]
const boat = (b, x, z, o = {}) => {
  const kind=b.second?'trawler':P2.bbox(b.pts).h>3?'sail':'skiff';
  const h=popup(b.pts,P=>{b.paint(P);boatPrint(P,kind)},{
    x,z,cross:b.second?'half':false,second:b.second,scale:b.scale??1,...o
  });
  wakes.push({h,x,z,size:({trawler:2.28,sail:1.78,skiff:1.24})[kind]*(b.scale??1)});
  boats.push([h, between(0, 6.28), o.roll ?? 0.05]);
  return h;
};
function buildTest() {
  const seg = buildQuay({ ...segs[1], w: 12, d: 9, toWorld: segs[1].toWorld });
  house(seg, -1.5, { w: 4.6, wallH: 5.4, roofH: 2.5, base: C.falu, roof: C.slate, shutter: C.trim, sign: C.blue });
  lanternString(seg, -5.5, 5.5, -1.3, 1.5);
  crane(seg, 3.6, -4.2);
  boat(trawler(C.hullRed, C.cream, C.falu), seg.mx + 2, seg.mz + 4.5);
  rock(seg.mx + 7, seg.mz + 3);
  H.cue(0.1, () => H.setOpen(true));
}
function buildFilm() {
  for (const seg of segs) buildQuay(seg);
  const [sa, sb, sc] = segs;
  // houses along the back of the quay, eaves to the water, colours never repeated side by side
  const looks = [
    { base: C.ochre, roof: C.slate, shutter: C.trim }, { base: C.falu, roof: C.tarRoof, roofKind: 'tar', shutter: C.trim, sign: C.blue },
    { base: C.cream, roof: C.tile, shutter: C.mint }, { base: C.blue, roof: C.slate, shutter: C.trim }, { base: C.mint, roof: C.tarRoof, roofKind: 'tar' },
    { base: C.salmon, roof: C.slate, shutter: C.cream }, { base: C.falu, roof: C.slate, shutter: C.trim }, { base: C.cream, roof: C.tarRoof, roofKind: 'tar', shutter: C.blue, sign: C.falu },
    { base: C.ochre, roof: C.tile }, { base: C.blue, roof: C.tarRoof, roofKind: 'tar', shutter: C.cream }, { base: C.mint, roof: C.slate, shutter: C.trim },
  ];
  let li = 0;
  const row = (seg, from, to) => { let x = from; while (x < to - 3) { const w = between(3.7, 5.0), wallH = pick([4.2, 5.6, 6.0, 4.6]); house(seg, x + w / 2, { w, wallH, roofH: between(2.2, 2.9), ...looks[li++ % looks.length] }); x += w + between(0.25, 0.7); } };
  row(sa, -6, sa.w / 2 - 0.4); row(sb, -sb.w / 2 + 1.6, sb.w / 2 - 0.4); row(sc, -sc.w / 2 + 1.8, sc.w / 2 - 1.0);
  // the back row: smaller houses on the ground behind the quay, their roofs showing over the front row
  const backLooks = [{ base: '#8f4a3c', roof: C.slate }, { base: C.cream, roof: C.tarRoof, roofKind: 'tar' }, { base: '#c9a15a', roof: C.slate }, { base: '#5f7f8e', roof: C.tile }, { base: C.mint, roof: C.slate }, { base: C.salmon, roof: C.tarRoof, roofKind: 'tar' }];
  let bi = 0;
  for (const [seg, from, to] of [[sa, 0, sa.w / 2], [sb, -sb.w / 2, sb.w / 2], [sc, -sc.w / 2, sc.w / 2 - 2]]) { let x = from + between(0.5, 2); while (x < to - 2.5) { const w = between(3.4, 4.2); house(seg, x + w / 2, { w, d: 3.2, wallH: pick([3.6, 4.0, 4.4]), roofH: between(2.0, 2.5), ...backLooks[bi++ % backLooks.length], lz: -15.6, ground: true }); x += w + between(1.2, 3.0); } }
  // the promenade: bollards on the edge, the lantern string, a crane, the fish stall, nets, crates and people
  for (const seg of segs) for (let lx = -seg.w / 2 + 1.5 + (seg.i === 0 ? 8 : 0); lx < seg.w / 2 - 0.8; lx += 4.6) onDeck(seg, lx, -0.65, ...K.bollard(), { yaw: faceCam(seg), scale: 0.9 });
  lanternString(sa, 0, sa.w / 2 - 0.2, -1.6, 6.4); lanternString(sb, -sb.w / 2 + 1.0, sb.w / 2 - 0.2, -1.6, 6.4); lanternString(sc, -sc.w / 2 + 1.0, sc.w / 2 - 2.6, -1.6, 6.4);
  crane(sb, 2.4, -3.6);
  for (const [seg, lx] of [[sb, -5.6], [sc, 3.4], [sa, 12.0]]) { const [x, z] = seg.toWorld(lx, 0.16); popup(...K.stairs(seg.h), { x, z, yaw: seg.yaw, level: true, later: 0.15 }); }
  onDeck(sb, -7.8, -3.2, ...K.upturned(), { yaw: faceCam(sb, 0.5) });
  onDeck(sc, -0.6, -2.9, ...K.cart(), { yaw: faceCam(sc) });
  onDeck(sa, 7.6, -2.8, ...K.pots(), { yaw: faceCam(sa) });
  stall(sa, 5.2, -4.8);
  onDeck(sa, 9.6, -5.0, ...K.netRack(), { yaw: faceCam(sa, 0.4) });
  onDeck(sa, 1.8, -4.2, ...K.crates(), { yaw: faceCam(sa) });
  onDeck(sa, 3.2, -3.0, ...K.barrel(), { yaw: faceCam(sa) });
  onDeck(sb, -5.6, -4.6, ...K.pots(), { yaw: faceCam(sb) });
  onDeck(sb, -3.4, -5.6, ...K.bench(), { yaw: faceCam(sb, 0.3) });
  onDeck(sb, -1.2, -4.0, ...K.fisher(), { yaw: faceCam(sb) });
  onDeck(sb, 6.0, -4.6, ...K.crates(), { yaw: faceCam(sb) });
  onDeck(sb, 7.2, -5.6, ...K.barrel(), { yaw: faceCam(sb) });
  onDeck(sc, -3.6, -4.4, ...K.woman(), { yaw: faceCam(sc) });
  onDeck(sc, -2.0, -5.2, ...K.netRack(), { yaw: faceCam(sc, 0.4) });
  onDeck(sc, 1.6, -3.6, ...K.pots(), { yaw: faceCam(sc) });
  onDeck(sc, 3.8, -5.4, ...K.cat(), { yaw: faceCam(sc) });
  for (const [seg, lx] of [[sa, 4.2], [sb, -6.6], [sb, 8.4], [sc, 4.6]]) onDeck(seg, lx, -6.9, ...K.tuft(), { yaw: faceCam(seg), sway: 0.4 });
  // the landing stages: open timber decks on posts in the water, gangways to the quay, boats moored along them
  const posts = (w, h) => P2.fromDrawing((gg) => { D.rect(gg, -w / 2, h - 0.16, w, 0.16); const n = Math.max(1, Math.round(w / 0.9)); for (let i = 0; i <= n; i++) D.rect(gg, -w / 2 + (i * (w - 0.18)) / n, 0, 0.18, h); }, { w: w + 0.1, h: h + 0.05, name: 'posts' });
  const planks = (n) => (P) => { const { box, g } = P; sheet(P, C.woodPale, 0.06, 0.3); P.layer((gg) => { for (let k = 0; k < n; k++) gg.fillRect(box.x0 + k * box.w / n + 0.03, box.y0, box.w / n - 0.06, box.h); }, C.woodPale, { depth: 0.5, lip: 0.6 }); P.draw(() => { g.fillStyle = A(S(C.woodPale, -0.45), 0.5); for (let k = 0; k < n; k++) for (const y of [box.y0 + 0.2, box.y1 - 0.2]) D.ell(g, box.x0 + (k + 0.5) * box.w / n, y, 0.03, 0.03); }); };
  const tarred = (P) => { sheet(P, C.woodDark, 0.08, 0.3); P.draw((g) => { g.fillStyle = A(C.weed, 0.6); g.fillRect(P.box.x0, 0, P.box.w, 0.22); }); };
  for (const [seg, lx, w] of [[sa, 7.4, 8.5], [sb, 0.6, 9.0]]) {
    const JH = 0.6, JD = 2.4, F = 5.4;
    const [px, pz] = seg.toWorld(lx, F), [gx, gz] = seg.toWorld(lx - w / 2 + 1.4, F - JD);
    const pont = platform({ w, d: JD, h: JH, paper: H.paper, seed: 500 + seg.i, facePts: posts(w, JH), supportPts: posts(w * 0.92, JH).map(([a, b]) => [a, b - JH]), paints: { face: tarred, deck: planks(Math.round(w / 0.42)), support: tarred }, print: H.cardOpts(px, pz) });
    pont.name = 'landing stage';
    const ph = popup(null, null, { node: pont, height: JH, x: px, z: pz, yaw: seg.yaw, level: true });
    const gang = platform({ w: 1.5, d: F - JD + 0.2, h: JH, paper: H.paper, seed: 520 + seg.i, facePts: posts(1.5, JH), supportPts: posts(1.4, JH).map(([a, b]) => [a, b - JH]), paints: { face: tarred, deck: planks(4), support: tarred }, print: H.cardOpts(gx, gz) });
    popup(null, null, { node: gang, height: JH, x: gx, z: gz, yaw: seg.yaw, level: true, order: ph.order - 0.3 });
    for (const dx of [-w / 2 + 0.3, w / 2 - 0.3]) rise(H.popup(...K.pile(), { parent: pont.userData.deck, x: dx, z: 0.1, order: ph.order + 0.5, scale: 0.8 }), riseAt(px, pz) + 0.3);
  }
  // moored and working boats; buoys and piles in the open water; gulls on two of the piles
  const [b1x, b1z] = sa.toWorld(5.4, 7.3), [b2x, b2z] = sb.toWorld(-1.4, 7.6), [b3x, b3z] = sb.toWorld(4.2, 7.0), [b4x, b4z] = sc.toWorld(1.6, 3.4), [b5x, b5z] = sa.toWorld(10.6, 2.2);
  boat(trawler(C.hullBlue, C.cream, C.falu, 1.05), b1x, b1z, { roll: 0.05, yaw: sa.yaw });
  boat(trawler(C.hullRed, C.trim, C.slate, 1.0), b2x, b2z, { roll: 0.06, yaw: sb.yaw });
  const sail = sailboat(), rowG = rowboat(C.hullGreen), rowB = rowboat(C.hullBlue, C.falu);
  boat({ pts: sail[0], paint: sail[1], scale: 1.05 }, b3x, b3z, { roll: 0.07 });
  boat({ pts: rowG[0], paint: rowG[1], scale: 1.15 }, b4x, b4z, { roll: 0.05, yaw: sc.yaw - 0.2 });
  boat({ pts: rowB[0], paint: rowB[1], scale: 1.1 }, b5x, b5z, { roll: 0.06 });
  boat(trawler(C.hullGreen, C.cream, C.tile, 0.95), 12.5, 7.4, { roll: 0.05 });
  { const [x, z] = sc.toWorld(-3.4, 1.9); boat(trawler(C.hullCream, C.blue, C.falu, 0.9), x, z, { roll: 0.04, yaw: sc.yaw }); }
  { const [x, z] = sb.toWorld(-5.4, 1.5); const r2 = rowboat(C.hullRed, C.blue); boat({ pts: r2[0], paint: r2[1], scale: 1.1 }, x, z, { roll: 0.06, yaw: sb.yaw - 0.15 }); }
  for (const [x, z, c] of [[-2, 11.5, C.lantern], [8.5, 11, C.trim], [15.5, 3.4, C.lantern], [-12, 15.5, C.oil]]) boats.push([popup(...K.buoy(c), { x, z, sway: 0.3 }), between(0, 6.28), 0.12]);
  for (const [x, z, gull] of [[9.8, 3.6, true], [10.8, 4.2, false], [14.6, 0.2, true], [-6.5, 9.8, false]]) popup(...(gull ? K.pileGull() : K.pile()), { x, z });
  // the lighthouse on the breakwater, rocks along it and at the quay's end
  lighthouse();
  for (const [x, z, w, h] of [[18.6, -6.4, 4.0, 2.4], [20.9, -4.2, 3.2, 1.8], [19.6, -9.6, 4.4, 2.8], [23.5, -7.6, 4.0, 2.4], [24.6, -2.0, 3.6, 2.0]]) rock(x, z, w, h);
  for (const [x, z] of [[21.6, -2.6], [22.6, -5.6], [17.4, -2.4]]) popup(...K.tuft(), { x, z, sway: 0.5 });
  { const [x, z] = [24.5, -12.5]; const shed = boxFold({ w: 4.4, d: 3.0, wallH: 3.0, roofH: 1.8, paper: H.paper, seed: 640, paints: { front: (P) => { cladding(P, '#7d3f35', { plinth: 0.3 }); P.layer((g) => { D.rect(g, -0.9, 0.3, 1.8, 2.1, 0.05); }, C.tar, { depth: 0.8, rim: 0.4 }); P.draw((g) => { g.fillStyle = A(C.woodPale, 0.6); g.fillRect(-0.03, 0.3, 0.06, 2.1); }); P.innerShade('#2a1410', { alpha: 0.35, blurPx: 8 }); }, gable: (P) => { cladding(P, '#7d3f35', { plinth: 0.3 }); P.innerShade('#2a1410', { alpha: 0.35, blurPx: 8 }); }, roof: roofPaint(C.tarRoof, 'tar') }, print: H.cardOpts(x, z) });
    popup(null, null, { node: shed, height: 4.8, x, z, yaw: -0.25, level: true }); popup(...K.pots(), { x: x - 2.6, z: z + 2.2 }); popup(...K.upturned(), { x: x + 1.2, z: z + 3.0 }); rock(28.5, -9.5, 3.8, 2.2); }
  // behind the houses: the church, pines and birches, the headland in nested flats
  church(-5.0, -21.5);
  rnd = P2.rng(77);
  for (const [x, z, k] of [[-22, -16, 'p'], [-17.5, -20, 'b'], [-12, -17.5, 'p'], [-9, -23, 'b'], [6, -21, 'b'], [10, -24, 'p'], [14, -21.5, 'b'], [19.5, -18.5, 'p'], [23, -15, 'p'], [26, -11, 'b'], [-27, -21, 'b'], [1, -26, 'p'], [27, -19, 'b'], [17, -26, 'p'], [-2, -29, 'b'], [-15, -26, 'p']]) {
    const hh = between(8.5, 11); popup(...(k === 'p' ? pine(hh) : birch(hh)), { x, z, cross: true, sway: 0.35 });
  }
  for (const [x, z, n, w0] of [[-24, -31, 3, 30], [4, -33, 4, 34], [30, -28, 3, 26]]) {
    const layers = []; for (let k = 0; k < n; k++) layers.push({ pts: ridge(w0 - k * 4, 12 - k * 2.2, between(-0.25, 0.25)), paint: hillPaint(S(k % 2 ? C.hillB : C.hill, -0.12 + k * 0.08)), d: k * 2.2 });
    for (const h of H.stack(x, z, layers, { res: 0.8 })) rise(h, riseAt(x, z) + 0.2);
  }
  return {};
}

// ---- 11. life: gulls crossing, smoke from the chimneys, perched gulls turning, boats rolling on the swell -----------
const built = TEST ? (buildTest(), {}) : buildFilm();
const shimmer = !TEST && tide(H,wakes,lanterns,LH,beacon);
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 23, wind: [0.9, -0.35], box: { w: 18, d: 14, h: 6 } });
if (!TEST) {
  life.flock({ size: 5, every: 6.5, cross: 7.5, height: 2.5, span: 22, wing: 0.3, flap: 4.2, colors: ['#e9e4d8', '#d6d3cb'], night: 1 });
  life.puffs({ at: chimneys.filter((ch, i) => i % 2 === 0).map((ch) => ({ object: ch, offset: [0, 1.9, 0] })), perEmitter: 2, life: 3.6, rise: 0.36, size: [0.15, 0.28], colors: ['#efe6d6', '#e1d7c6'], night: 1 });
}
const filmTarget = new THREE.Vector3();
H.onStep((t, dt) => {
  life.update(dt, filmTarget.copy(H.target));
  for (const [h, ph, amp] of boats) { const card = h.pivot.children[0]; card.rotation.z = amp * Math.sin(t * 1.15 + ph); h.group.position.y = 0.02 + 0.035 * (1 + Math.sin(t * 1.3 + ph * 1.7)); }
  for (const fn of movers) fn(t);
});
H.onRestart(() => life.reset(H.target));

// ---- 12. the film: one committed glide along the quay, the light falling from gold to dusk, the lanterns coming on --
const FILM = 12;
if (!TEST) H.cue(0.9, (time) => { for (const [h, t] of queue) H.fold(h, true, Math.max(0, t - time)); });
const glide = glideSchedule({ duration: FILM, fps: 60, holdStart: 0.9, easeIn: 2.6, easeOut: 2.4, holdEnd: 0.8 });
const cam = (t, tall = false) => {
  const u = glide(t);
  const tgt = tall ? [lerp(-5.5, 12.6, u), lerp(1.6, 2.4, u), lerp(-3.6, -4.6, u)] : [lerp(-4.5, 6.8, u), lerp(1.4, 2.2, u), lerp(-2.4, -4.2, u)];
  const azim = lerp(-0.17, 0.21, u), pitchDeg = lerp(55, 43.5, u) + (tall ? 3 : 0), dist = lerp(60, 44, u) * (tall ? 1.08 : 1);
  return { tgt, yaw: azim, dist, pitchDeg, pos: polarCameraPos({ target: tgt, azim, pitchDeg, dist, time: t, drift: 0.08 }) };
};
if (!TEST) {
  for (const tall of [false, true]) { const check = checkContinuity((t) => cam(t, tall), { duration: FILM, fps: 30 }); if (!check.ok) console.warn('papercraft: the camera path jumps', check.issues.slice(0, 4)); }
  H.setCameraController((t, dt, ctx) => {
    const c = cam(t, ctx.frame.aspect < 1);
    ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target);
    ctx.setFocus(c.tgt[0], c.tgt[1], c.tgt[2]);
    const k = URL_MOOD ? (URL_MOOD === 'golden' ? 0 : 1) : smootherstep(4.0, 9.6, t);
    if (!URL_MOOD) H.mixMood('golden', 'dusk', k);
    // the lanterns: each string post lights in turn as the dusk comes, with a short flicker; the lamp pools follow
    for (const string of lanterns) {
      const {mesh,tl,li}=string;
      const on = URL_MOOD ? (URL_MOOD === 'golden' ? 0 : 1) : clamp((t - tl) / 0.35, 0, 1), flick = on > 0 && on < 1 ? 0.6 + 0.4 * Math.sin(t * 60 + tl * 9) : 1;
      string.on=on*flick; string.flutter(t,string.on);
      mesh.userData.setGlow(0.1 + 0.8 * on * flick);
      if (li >= 0 && H.lampLights[li]) H.lampLights[li].intensity *= on;
    }
    shimmer(t,k);
    ctx.fitShadow(ctx.lights, ctx.target);
  });
}

// ---- 13. the score: a short felt-piano piece, G - Em - C - D, a harp run as the page opens, bells at the lanterns --
const broken = (ch) => [[0, ch[0], 0.3], [0.5, ch[1], 0.16], [1, ch[2], 0.16], [1.5, ch[3], 0.15], [2.5, ch[2], 0.15], [3.5, ch[1], 0.14]];
const SCORE = {
  bpm: 72, seed: 5, gain: 0.55, wet: 0.36, reverbDuration: 2.6, fadeIn: 0.3, fadeOut: 1.8,
  bars: [
    { beats: 4, bass: broken([43, 50, 55, 59]), melody: [[0.5, 62, 0.22], [2, 59, 0.18], [3, 62, 0.16]] },
    { beats: 4, bass: broken([40, 47, 52, 55]), melody: [[0.5, 64, 0.22], [2, 62, 0.18]] },
    { beats: 4, bass: broken([36, 43, 52, 55]), melody: [[0.5, 60, 0.2], [1.5, 64, 0.2], [3, 67, 0.18]] },
    { beats: 4, bass: broken([38, 45, 50, 54]), melody: [[0.5, 66, 0.22], [2, 64, 0.18], [3, 62, 0.16]] },
  ],
  flourishes: [{ t: 1.0, notes: [67, 71, 74, 79], step: 0.08, vel: 0.09 }],
  bells: [{ t: 6.5, midi: 79, vel: 0.06, dur: 3 }, { t: 8.9, midi: 74, vel: 0.05, dur: 3 }],
};
H.setMusicRenderer((sec, sr, from) => renderScoreOffline(SCORE, sec, { sampleRate: sr, from }));
H.start();
