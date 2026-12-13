// Vector plate, in printer's order. Sample paths locally at twice plate size.
import { writeFileSync } from "node:fs";
import { deflateSync, crc32 } from "node:zlib";
const W = 3200,
  H = 1800,
  B = Buffer.alloc((W * 3 + 1) * H),
  tau = Math.PI * 2,
  { sin, cos } = Math;
let seed = 345,
  R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900">',
  id = 0;
function grad(colors, mode = "x", cx = 0.5, cy = 0.5, r = 0.5) {
  let stops = colors.split(" "),
    c = stops.map((s) => s.match(/../g).map((h) => parseInt(h, 16))),
    n = c.length - 1;
  let tag = mode == "r" ? "radialGradient" : "linearGradient",
    name = "g" + id++;
  svg +=
    "<defs><" +
    tag +
    ' id="' +
    name +
    '" ' +
    (mode == "r" ? `cx="${cx}" cy="${cy}" r="${r}"` : mode == "y" ? 'x2="0" y2="1"' : "") +
    ">" +
    stops.map((s, i) => `<stop offset="${i / n}" stop-color="#${s}"/>`).join("") +
    "</" +
    tag +
    "></defs>";
  return {
    name,
    mode,
    cx,
    cy,
    r,
    lut: Array.from({ length: 1025 }, (_, i) => {
      let v = (i * n) / 1024,
        j = Math.min(n - 1, v | 0);
      return c[j].map((x, k) => x + (c[j + 1][k] - x) * (v - j));
    }),
  };
}
function poly(p, f, a = 1) {
  svg +=
    '<polygon points="' +
    p.map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2)).join(" ") +
    '" fill="' +
    (f.name ? "url(#" + f.name + ")" : "#" + f) +
    '" opacity="' +
    a +
    '"/>\n';
  let X = p.map((t) => 2 * t[0]),
    Y = p.map((t) => 2 * t[1]),
    l = Math.min(...X),
    b = Math.min(...Y),
    w = Math.max(...X) - l,
    h = Math.max(...Y) - b,
    rows = [],
    rgb = f.name ? null : f.match(/../g).map((x) => parseInt(x, 16));
  for (let i = 0, j = X.length - 1; i < X.length; j = i++) {
    for (let y = Math.max(0, Math.ceil(Math.min(Y[i], Y[j]))); y < Math.min(H, Math.max(Y[i], Y[j])); y++)
      (rows[y] ??= []).push(X[i] + ((X[j] - X[i]) * (y - Y[i])) / (Y[j] - Y[i]));
  }
  rows.forEach((xs, y) => {
    xs.sort((x, y) => x - y);
    for (let i = 0; i < xs.length; i += 2)
      for (let x = Math.max(0, Math.ceil(xs[i])); x < Math.min(W, xs[i + 1]); x++) {
        let u = (x - l) / w,
          v = (y - b) / h,
          t = f.mode == "r" ? Math.sqrt((u - f.cx) ** 2 + (v - f.cy) ** 2) / f.r : f.mode == "y" ? v : u;
        let col = rgb || f.lut[Math.min(1024, Math.floor(t * 1024))],
          o = y * (W * 3 + 1) + 1 + x * 3;
        for (let k = 0; k < 3; k++) B[o + k] = Math.round(B[o + k] * (1 - a) + col[k] * a);
      }
  });
}
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn((tau * i) / n, i));
function path(x, y, r, s = r, tilt = 0, start = 0, len = tau) {
  return seq(Math.min(240, Math.ceil(r + 12)), (t) => {
    let u = r * cos(start + (t * len) / tau),
      v = s * sin(start + (t * len) / tau);
    return [x + u * cos(tilt) - v * sin(tilt), y + u * sin(tilt) + v * cos(tilt)];
  });
}
const oval = (x, y, r, s, c, a) => poly(path(x, y, r, s), c, a),
  box = (x, y, w, h, c, a) =>
    poly(
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      c,
      a,
    );
const G = grad("55321f f5bd67 fff6bb bd7337 6e371e c08242 ffd984 794427 2a1d19"),
  gold = "efc374",
  dark = "091921",
  cream = "fff2b7";
function ring(x, y, r, s, d, c = G, t = 0, half = false) {
  let arc = (r, s) => path(x, y, r, s, t, 0, half ? Math.PI + 0.035 : tau + 0.034);
  poly([...arc(r, s), ...arc(r - d, s - d).reverse()], c);
}
function line(x, y, u, v, d, c = G, a) {
  let t = Math.atan2(v - y, u - x),
    i = (d * sin(t)) / 2,
    j = (d * cos(t)) / 2;
  poly(
    [
      [x + i, y - j],
      [u + i, v - j],
      [u - i, v + j],
      [x - i, y + j],
    ],
    c,
    a,
  );
}
function star(x, y, r, c = cream, n = 4) {
  poly(
    seq(n * 2, (t, i) => [x + sin(t) * r * (i % 2 ? 0.22 : 1), y + cos(t) * r * (i % 2 ? 0.22 : 1)]),
    c,
  );
}
box(0, 0, 1600, 900, grad("498f8b 206361 0c3942 05161e", "r", 0.39, 0.38, 0.6));
for (let x of [48, 178, 308, 1292, 1422, 1552]) {
  box(x - 51, 0, 102, 657, grad("062631 287174 143640 061c26"), 0.68);
  for (let d of [-56, -51, 51, 56]) box(x + d, 0, 2, 654, gold, 0.33);
  for (let k = 0; k < 5; k++)
    for (let s of [-1, 1]) line(x, 475 - k * 19, x + s * 49, 300 - k * 19, 1, gold, 0.48);
}
for (let x of [177, 1422]) {
  oval(x, 227, 157, 322, grad("ffd684 683926 102c32", "r"), 0.32);
  for (let i = -2; i <= 2; i++) {
    let h = 125 - Math.abs(i) * 29;
    box(x + 14 * i - 6, 220 - h, 11, 2 * h, grad("bd6b30 fff8c3 ffd785 8e5125", "y"));
    box(x + 14 * i - 6, 220 + h, 11, 40, G);
  }
}
for (let i = 0; i < 560; i++) oval(1600 * R(), 660 * R(), 0.5 + 1.6 * R(), 1.3, cream, R() * 0.66);
box(0, 640, 1600, 260, grad("15484a 0a262d 040f17", "y"));
for (let i = 0; i < 1400; i++) {
  let x = 1600 * R();
  box(
    x,
    640 + 260 * R(),
    R() * 77,
    0.4 + R(),
    Math.abs(x - 800) < 300 || Math.abs(Math.abs(x - 800) - 620) < 70 ? gold : "42767a",
    R() * 0.19,
  );
}
oval(800, 744, 451, 98, grad("010912 030e12 0a2026", "r"), 0.85);
for (let r of [301, 294, 283, 237, 233]) ring(800, 365, r, r * 0.98, r == 294 ? 8 : 2);
seq(120, (t, i) => {
  let r = i % 5 ? 277 : 263;
  line(
    800 + 283 * sin(t),
    365 - 277 * cos(t),
    800 + r * sin(t),
    365 - r * 0.98 * cos(t),
    i % 5 ? 1 : 3,
    gold,
  );
});
star(800, 74, 40, G, 8);
star(800, 74, 25);
for (let x of [588, 1012])
  for (let [y, w, h] of [
    [761, 32, 34],
    [791, 42, 10],
  ]) {
    box(x - w, y - h, w * 2, h, G);
    oval(x, y, w, 9, G);
  }
for (let [y, w, h, c] of [
  [738, 302, 17, G],
  [723, 291, 14, dark],
  [710, 284, 9, G],
  [699, 272, 74, grad("091a23 245251 10212b 060f19 113237 060f17")],
  [630, 286, 15, G],
  [612, 298, 11, dark],
  [600, 300, 10, G],
  [588, 281, 11, G],
]) {
  box(800 - w, y - h, w * 2, h, c);
  oval(800, y, w, w * 0.206, c);
  ring(800, y, w, w * 0.206, 2, gold, 0, true);
  oval(800, y - h, w, w * 0.206, dark);
  if (y == 699)
    seq(72, (t, i) => {
      if (sin(t) > 0) {
        let x = 800 + 271 * cos(t),
          v = 623 + 56 * sin(t);
        line(x, v, x, v + 72, 3, G);
        line(x, v + 46, 800 + 271 * cos(t + 0.044), v + 14, 2, gold);
        line(x, v + 46, 800 + 271 * cos(t - 0.044), v + 14, 2, gold);
      }
    });
}
for (let r of [264, 258, 231, 193, 181, 134]) ring(800, 577, r, r * 0.206, 2);
seq(144, (t, i) => {
  let d = i % 6 ? 10 : 26;
  line(
    800 + 257 * cos(t),
    577 + 53 * sin(t),
    800 + (257 - d) * cos(t),
    577 + (257 - d) * 0.206 * sin(t),
    2,
    gold,
  );
});
for (let [r, c] of [
  [52, G],
  [46, dark],
  [42, G],
  [39, dark],
])
  oval(800, 716, r, r, c);
star(800, 716, 38, G, 12);
star(800, 716, 31, cream);
for (let [r, y] of [
  [474, 434],
  [449, 434],
  [383, 411],
  [278, 392],
  [198, 374],
])
  ring(800, y, r, r * 0.206, 3);
for (let [y, w, h] of [
  [579, 134, 13],
  [565, 114, 17],
  [546, 83, 12],
  [535, 51, 142],
  [514, 76, 14],
  [486, 65, 11],
  [455, 66, 11],
  [425, 62, 12],
]) {
  box(800 - w, y - h, w * 2, h, G);
  oval(800, y, w, w * 0.2, G);
  oval(800, y - h, w, w * 0.2, gold);
}
function globe(x, y, r, p) {
  let f = grad(p, "r", 0.32, 0.23, 0.78);
  oval(x, y, r, r, f);
  oval(x - r * 0.36, y - r * 0.52, r * 0.095, r * 0.065, cream, 0.9);
}
for (let [x, y, r, v, p] of [
  [419, 370, 57, 492, "b8faff 32b7ba 11647e 102038 050e18 35868e"],
  [609, 228, 31, 355, "fffddd f2c286 a26335 452824"],
  [983, 451, 37, 493, "ffdea2 ff7640 a12b18 311624"],
  [1193, 291, 70, 380, "fffbe8 f6d39d d49657 714433 331e22"],
  [1332, 466, 22, 500, "e1fffb 63bbb5 163e53 051423"],
]) {
  line(800, v, x, v, 9);
  box(x - 4, y - r - 13, 8, v - y + r + 13, G);
  oval(x, v, 14, 10, G);
  oval(x, y + r, 14, 6, G);
  oval(x, y - r, 12, 5, G);
  if (x == 1193) ring(x, y, 132, 31, 8, G, -0.31);
  globe(x, y, r, p);
  if (x == 1193) for (let a of [132, 121, 116]) ring(x, y, a, a * 0.235, a == 132 ? 8 : 2, G, -0.31, true);
  else ring(x, y, r + 1, r * 0.207, 2, G, 0, true);
}
seq(48, (t, i) => {
  let r = i % 2 ? 151 : i % 4 ? 175 : 198;
  poly(
    [
      [800 + 112 * sin(t - 0.05), 318 - 112 * cos(t - 0.05)],
      [800 + r * sin(t), 318 - r * cos(t)],
      [800 + 112 * sin(t + 0.05), 318 - 112 * cos(t + 0.05)],
    ],
    G,
  );
});
ring(800, 318, 132, 132, 2);
ring(800, 318, 119, 119, 5);
globe(800, 318, 109, "fffffb fffddb fff596 ffb638 ed671c");
for (let i = 0; i < 1700; i++) {
  let t = R() * tau,
    r = Math.sqrt(R()) * 106;
  oval(800 + r * sin(t), 318 + r * cos(t), R() * 3, 1.4, cream, R() * 0.45);
}
for (let [x, y] of [
  [505, 357],
  [344, 468],
  [727, 239],
  [1110, 344],
  [601, 599],
  [946, 724],
  [220, 169],
])
  star(x, y, 15);
writeFileSync("orrery/assets/meridian.svg", svg + "</svg>");
function word(x) {
  let b = Buffer.alloc(4);
  b.writeUInt32BE(x);
  return b;
}
function chunk(s, data) {
  let d = Buffer.concat([Buffer.from(s), data]);
  return Buffer.concat([word(data.length), d, word(crc32(d))]);
}
writeFileSync(
  "orrery/assets/plate.png",
  Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", Buffer.concat([word(W), word(H), Buffer.from([8, 2, 0, 0, 0])])),
    chunk("IDAT", deflateSync(B)),
    chunk("IEND", Buffer.alloc(0)),
  ]),
);
