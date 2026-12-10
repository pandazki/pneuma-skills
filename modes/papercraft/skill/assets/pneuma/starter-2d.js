// scene.js: this project's world on the fixed 2D harness. It starts as the TEST CARD (SKILL.md, workflow step 2): a
// printed card, a slotted tree and a stand-in hero on a printed ground, so the material can be proved before any
// content exists (the 2D harness needs a hero). Check the cut edge, the shadow colour, the fibre and the lens blur in the
// viewer; then replace these placeholder colours, outlines and prints with YOUR subject's (palettes.md section 3,
// procedural-art.md section 3, web-2d.md sections 2-3), and keep harness-2d.js as it is.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createHarness2D } from './harness-2d.js';

// ---- palette: placeholders to replace with the brief's own (spec.md PALETTE) -----------------------------------------
const C = { ground: '#d6cdb2', wash: '#cbc19f', washB: '#ddd3b8', lead: '#5f8f6e', accentA: '#e2a43c', accentB: '#c4553a', trunk: '#6e4a2e', shadow: '#5a3a1a' };

const H = createHarness2D({ ground: C.ground, shadow: C.shadow, view: { pitch: 40, dist: 70, across: 30 }, subject: [0, 2] });
const D = P2.draw2;
let rnd = P2.rng(11);

H.printGround(({ washes }) => { washes([C.wash, C.washB, C.wash]); });

// a layered print (the harness adds the cut edge itself)
const bush = (P) => {
  const { box, r, U } = P, cx = (box.x0 + box.x1) / 2;
  P.gradient(P2.shade(C.lead, 0.12), P2.shade(C.lead, -0.14), 0.4); P.felt(0.8);
  const band = P2.shape.mound(r, { w: box.w * 0.7, h: box.h * 0.66, lobes: 5, depth: 0.12 }).map(([x, y]) => [x + cx, y + box.y0]);
  P.layer(band, P2.mix(C.lead, '#efdcae', 0.35), { rim: 0.8, lip: 0.8 });
  P.layer((g) => { g.fillStyle = C.accentA; for (let k = 0; k < 9; k++) P2.fillLeaf(g, box.x0 + box.w * (0.18 + 0.64 * r()), box.y0 + box.h * (0.25 + 0.55 * r()), U * 0.2, Math.PI / 2 + (k % 2 ? 0.6 : -0.6), 0.32); }, C.accentA, { lip: 0.6, depth: 0.7 });
  P.innerShade(P2.shade(C.lead, -0.6), { alpha: 0.3, blurPx: 10 });
};
H.piece(P2.shape.mound(rnd, { w: 4.6, h: 3.0, lobes: 6, depth: 0.14 }), bush, { x: -3.5, z: 0 });

const tree = P2.fromDrawing((g) => { D.rect(g, -0.3, 0, 0.6, 2.4); D.ell(g, 0, 3.7, 2.1, 1.9); }, { w: 4.6, h: 5.8 });
const crown = (P) => {
  const { box, r, U } = P;
  P.gradient(P2.shade(C.lead, 0.08), P2.shade(C.lead, -0.18), 0.4); P.felt(0.8);
  P.layer((g) => { g.fillStyle = C.trunk; D.rect(g, -0.3, 0, 0.6, 2.7); }, C.trunk, { lip: 0.6 });
  P.layer((g) => { g.fillStyle = C.accentA; for (let k = 0; k < 14; k++) P2.fillLeaf(g, box.x0 + box.w * (0.2 + 0.6 * r()), box.y0 + box.h * (0.5 + 0.42 * r()), U * 0.16, (k % 2 ? 0.5 : Math.PI - 0.5) + (r() - 0.5) * 0.4, 0.3); }, C.accentA, { lip: 0.6, depth: 0.7 });
  P.innerShade(P2.shade(C.lead, -0.6), { alpha: 0.3, blurPx: 10 });
};
H.piece(tree, crown, { x: 3.5, z: -1.5, slotted: true, sway: 0.4 });

// a stand-in hero (the 2D harness needs one): a plain puppet card; design your own (mechanisms.md section 12)
const hero = H.piece(...P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#6d5a8a'); D.rect(g, -0.38, 0.7, 0.76, 1.3, 0.22);
  g.fillStyle = ink('#f1d9b8'); D.ell(g, 0, 2.3, 0.36, 0.38);
  g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.12, 2.27, 0.04, 0.05); D.ell(g, 0.12, 2.27, 0.04, 0.05);
}, { w: 1.2, h: 2.8, name: 'hero body' }), { x: 0, z: 2, sway: 0.2, sharp: true });
const leg = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3c4a5a'); D.rect(g, -0.1, 0.18, 0.2, 0.66, 0.05); g.fillStyle = ink('#3a2412'); D.rect(g, -0.12, 0, 0.28, 0.22, 0.08); }, { w: 0.4, h: 0.86, name: 'leg' });
const parts = [[-0.12, -0.02, 0], [0.12, -0.03, 1]].map(([dx, dz, legIndex]) => ({ p: H.piece(...leg(), { x: hero.x + dx, z: hero.z + dz, sharp: true, float: true }), dx, dy: 0, dz, leg: legIndex }));
H.setHero(hero, { parts, step: 0.9 });

H.start();
