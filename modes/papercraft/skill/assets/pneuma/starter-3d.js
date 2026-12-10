// scene.js: this project's world. It starts as the TEST CARD (SKILL.md, workflow step 2): one printed card and one
// slotted cross standing on a printed ground, under the harness's light and lens, so the material can be proved before
// any content exists. Check it in the viewer with Test card on: matte paper, a contact shadow in the world's colour,
// the cut edge (a thin dark line, a pale highlight on the lit side only), quiet fibre, the sharp band and the blur.
// Then replace these placeholder colours, outlines and prints with YOUR subject's (palettes.md section 3,
// procedural-art.md section 3, structures.md), and keep harness.js as it is.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createHarness } from './harness.js';

// ---- palette: placeholders to replace with the brief's own (spec.md PALETTE) -----------------------------------------
const C = { ground: '#d6cdb2', wash: '#cbc19f', washB: '#ddd3b8', lead: '#5f8f6e', accentA: '#e2a43c', accentB: '#c4553a', trunk: '#6e4a2e' };

const H = createHarness({ ground: C.ground, view: { pitch: 47, dist: 34, target: [0, 1.6, 0] }, focus: [0, 2, 0], bounds: { x0: -40, x1: 40, z0: -36, z1: 24 } });
const rnd = P2.rng(11);

H.printGround(({ washes }) => { washes([C.wash, C.washB, C.wash]); });

// a layered print: a base sheet, an inner cut layer, a few big contrasting motifs and the shade (the harness adds the
// cut edge itself: one rim, never a second one in the print)
const bush = (P) => {
  const { box, r, U } = P, cx = (box.x0 + box.x1) / 2;
  P.gradient(P2.shade(C.lead, 0.12), P2.shade(C.lead, -0.14), 0.4); P.felt(0.8);
  const band = P2.shape.mound(r, { w: box.w * 0.7, h: box.h * 0.66, lobes: 5, depth: 0.12 }).map(([x, y]) => [x + cx, y + box.y0]);
  P.layer(band, P2.mix(C.lead, '#efdcae', 0.35), { rim: 0.8, lip: 0.8 });
  P.layer((g) => {
    g.fillStyle = C.accentA;
    for (let k = 0; k < 9; k++) P2.fillLeaf(g, box.x0 + box.w * (0.18 + 0.64 * r()), box.y0 + box.h * (0.25 + 0.55 * r()), U * 0.2, Math.PI / 2 + (k % 2 ? 0.6 : -0.6), 0.32);
  }, C.accentA, { lip: 0.6, depth: 0.7 });
  P.layer((g) => { g.fillStyle = C.accentB; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.2 + 0.6 * r()), box.y0 + box.h * (0.3 + 0.5 * r()), U * 0.05, 0, Math.PI * 2); g.fill(); } }, C.accentB, { lip: 0.5, depth: 0.8 });
  P.innerShade(P2.shade(C.lead, -0.6), { alpha: 0.3, blurPx: 10 });
};
H.popup(P2.shape.mound(rnd, { w: 5.2, h: 3.4, lobes: 6, depth: 0.14 }), bush, { x: -3.2, z: 0.5 });

// a slotted cross: two printed planes at 90 degrees, the way anything upright and round is built
const tree = P2.fromDrawing((g) => { P2.draw2.rect(g, -0.32, 0, 0.64, 2.6); P2.draw2.ell(g, 0, 4.0, 2.3, 2.1); }, { w: 5, h: 6.3 });
const crown = (P) => {
  const { box, r, U } = P;
  P.gradient(P2.shade(C.lead, 0.08), P2.shade(C.lead, -0.18), 0.4); P.felt(0.8);
  P.layer((g) => { g.fillStyle = C.trunk; P2.draw2.rect(g, -0.32, 0, 0.64, 2.9); }, C.trunk, { lip: 0.6 });
  P.layer((g) => { g.fillStyle = C.accentA; for (let k = 0; k < 16; k++) P2.fillLeaf(g, box.x0 + box.w * (0.2 + 0.6 * r()), box.y0 + box.h * (0.5 + 0.42 * r()), U * 0.16, (k % 2 ? 0.5 : Math.PI - 0.5) + (r() - 0.5) * 0.4, 0.3); }, C.accentA, { lip: 0.6, depth: 0.7 });
  P.innerShade(P2.shade(C.lead, -0.6), { alpha: 0.3, blurPx: 10 });
};
H.popup(tree, crown, { x: 3.2, z: -1.2, cross: true, sway: 0.4 });

H.start();
