// Workshop dimensions in plate units. Y is the spindle, +Z faces the cabinet front.
const { sin, cos, PI, sqrt } = Math,
  tau = 2 * PI;
const add = (a, b) => a.map((v, i) => v + b[i]),
  scale = (p, s) => p.map((x) => x * s);
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const unit = (p) => scale(p, 1 / Math.hypot(...p));
const X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1];
const radial = (a, u = X, v = Z) => add(scale(u, cos(a)), scale(v, sin(a)));
function basis(n) {
  const u = unit(cross(Math.abs(n[2]) < 0.9 ? Z : Y, n));
  return [u, cross(n, u)];
}
const repeat = (n, fn) => {
  for (let i = 0; i < n; i++) fn((i * tau) / n, i);
};
export function build() {
  const data = [],
    index = [];
  function grid(m, n, k, fn) {
    let i = data.length / 7;
    for (let j = 0; j <= k; j++)
      for (let l = 0; l <= n; l++, i++) {
        const [p, N] = fn((tau * l) / n, j / k);
        data.push(...p, ...N, m);
        if (l < n && j < k) index.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1);
      }
  }
  function rod(a, b, r, m = 0, R = r, n = 16) {
    const d = add(b, scale(a, -1)),
      w = unit(d),
      uv = basis(w);
    grid(m, n, 1, (t, s) => {
      const v = radial(t, ...uv);
      return [add(s ? b : a, scale(v, s ? R : r)), unit(add(v, scale(w, (r - R) / Math.hypot(...d))))];
    });
  }
  function ball(p, r, m = 0, n = 24) {
    grid(m, n, n / 2, (t, s) => {
      let a = PI * (s - 0.5),
        v = [cos(a) * cos(t), sin(a), cos(a) * sin(t)];
      return [add(p, scale(v, r)), v];
    });
  }
  function hoop(p, r, d, m = 0, N = Y, n = 128, k = 10) {
    const uv = basis(N);
    grid(m, n, k, (t, s) => {
      const v = radial(t, ...uv),
        normal = radial(s * tau, v, N);
      return [add(add(p, scale(v, r)), scale(normal, d)), normal];
    });
  }
  // Closed turned profiles with two bevels and planar end caps.
  function drum(x, z, y, r, h, m = 0, b = Math.min(2, h * 0.23, r * 0.2), n = 96) {
    const a = [x, y, z],
      e = [x, y + h, z];
    rod(a, [x, y + b, z], r - b, m, r, n);
    rod([x, y + b, z], [x, y + h - b, z], r, m, r, n);
    rod([x, y + h - b, z], e, r, m, r - b, n);
    for (let s of [-1, 1])
      grid(m, n, 1, (t, j) => [add(s < 0 ? a : e, scale(radial(t), (r - b) * j)), scale(Y, s)]);
  }
  function disk(y, r, h, m, b) {
    drum(0, 0, y, r, h, m, b, 160);
  }
  function jewel(p, r, m = 0) {
    ball(p, r, m, 12);
  }
  const brass = 0,
    ink = 1,
    bronze = 2,
    champagne = 3;
  // Four stepped bun feet and the fluted cloisonné barrel.
  repeat(4, (t) => {
    let [x, , z] = scale(radial(t + PI / 4), 294);
    for (let [y, r, h, m] of [
      [0, 41, 7, 2],
      [7, 38, 5, 0],
      [12, 32, 19, 1],
      [27, 37, 9, 0],
    ])
      drum(x, z, y, r, h, m, 1.4, 40);
  });
  for (let row of [
    [30, 301, 14, 0, 4],
    [44, 294, 11, 1],
    [55, 289, 6, 3],
    [61, 277, 8, 2],
    [69, 270, 69, 1],
    [138, 279, 8, 0],
    [146, 293, 10, 1],
    [156, 300, 9, 0],
    [165, 282, 6, 2],
    [171, 275, 4, 1],
  ])
    disk(...row);
  for (let [y, r, d] of [
    [34, 301, 2],
    [48, 294, 1],
    [66, 278, 2],
    [72, 270, 2],
    [133, 270, 2],
    [152, 294, 1],
    [163, 300, 2],
    [175, 272, 2],
  ])
    hoop([0, y, 0], r, d, 3);
  const polar = (t, y, r) => add([0, y, 0], scale(radial(t), r));
  repeat(72, (t, i) => {
    const point = (a, y) => polar(a, y, 271);
    rod(point(t, 71), point(t, 135), 1.9, 0, 1.9, 8);
    for (let s of [-1, 1]) rod(point(t, 91), point(t + (s * PI) / 72, 129), 1.25, 3, 1.25, 7);
    jewel(point(t, 90), 3.3, i % 3 ? 0 : 4);
  });
  for (let r of [261, 255, 231, 226, 186, 180, 153, 135]) hoop([0, 175, 0], r, 1.35, 3);
  repeat(180, (t, i) => {
    rod(polar(t, 176, 255), polar(t, 176, i % 5 ? 246 : 231), i % 5 ? 0.85 : 1.7, 3, undefined, 6);
    if (i % 15 === 0) jewel(polar(t, 177, 214), 6, 0);
  });
  // Compass rose applied to the face.
  const badge = [0, 101, 282];
  for (let [r, d, m] of [
    [51, 4, 0],
    [45, 3, 2],
    [42, 1, 3],
    [28, 1, 0],
  ])
    hoop(badge, r, d, m, Z, 96);
  for (let r = 4; r < 43; r += 6) hoop([0, 101, 279], r, 3.8, 1, Z, 84);
  repeat(16, (t, i) => {
    let v = radial(t, X, Y);
    rod(
      [0, 101, 289],
      add([0, 101, 289], scale(v, i % 2 ? 20 : i % 4 ? 29 : 41)),
      6.5,
      i % 2 ? 0 : 3,
      0.1,
      5,
    );
  });
  ball([0, 101, 290], 8, 4);
  // Open wheel train above the engraved calendar.
  function wheel(x, z, y, r, n) {
    drum(x, z, y - 3, 13, 8, 2, 1, 32);
    drum(x, z, y + 5, 8, 4, 3, 1, 24);
    for (let d of [0, 7]) hoop([x, y, z], r - d, 4, 0, Y, 80);
    repeat(n, (t, i) => {
      let p = add([x, y, z], scale(radial(t), r));
      rod(p, add(p, scale(radial(t), 9)), 4, 3, 3.2, 6);
      if (!(i % 6)) rod([x, y, z], p, 3.6, 0, 4, 8);
    });
  }
  for (let s of [-1, 1]) {
    wheel(s * 150, 98, 183, 41, 30);
    wheel(s * 72, 153, 184, 43, 30);
  }
  for (let row of [
    [175, 128, 10, 0],
    [185, 116, 14, 1],
    [199, 112, 7, 3],
    [206, 90, 9, 2],
    [215, 82, 10, 0],
    [225, 51, 140, 1],
    [365, 26, 73, 0],
  ])
    disk(...row);
  for (let y of [230, 255, 279, 306, 333, 357]) {
    disk(y, 62, 10, 0);
    hoop([0, y + 10, 0], 58, 2, 3);
  }
  // Degree circle and equatorial rail. Back arc seats in two sockets.
  const center = [0, 330, -250];
  for (let [r, d, m] of [
    [301, 2, 3],
    [293, 6, 0],
    [285, 2, 3],
    [237, 2, 0],
    [232, 1, 3],
  ])
    hoop(center, r, d, m, Z, 224);
  repeat(120, (t, i) => {
    let P = (r) => add(center, scale(radial(t, X, Y), r));
    rod(P(289), P(i % 5 ? 277 : 263), i % 5 ? 1 : 2, 3, undefined, 8);
    if (i % 10 === 0) {
      ball(P(293), 8);
      jewel(add(P(293), [0, 0, 6]), 5, 4);
    }
  });
  for (let s of [-1, 1]) {
    rod([s * 242, 166, -87], [s * 242, 165, -250], 7);
    ball([s * 242, 165, -250], 14);
  }
  const crown = [0, 628, -234];
  repeat(8, (t, i) => rod(crown, add(crown, scale(radial(t, X, Y), i % 2 ? 21 : 39)), 8, 3, 0.2, 5));
  ball(crown, 10, 4);
  for (let [y, r, d] of [
    [313, 474, 2.5],
    [313, 449, 1.6],
    [336, 383, 2.3],
    [355, 278, 1.9],
    [374, 198, 1.6],
  ])
    hoop([0, y, 0], r, d, 0, Y, 256);
  repeat(12, (t) => {
    rod(polar(t, 313, 448), polar(t, 313, 476), 2, 3);
    jewel(polar(t, 313, 474), 5);
  });
  // The sun and its chased two-tone corona.
  const sun = [0, 431, 0],
    halo = [0, 421, -47];
  repeat(48, (t, i) => {
    let P = (r) => add(halo, scale(radial(t, X, Y), r));
    rod(P(110), P(i % 2 ? 151 : i % 4 ? 175 : 198), 6.4, i % 2 ? 0 : 3, 0.25, 5);
    if (i % 4 === 0) jewel(P(132), 4, 3);
  });
  hoop(halo, 132, 1.7, 3, Z, 180);
  hoop(halo, 117, 4, 0, Z, 180);
  ball(sun, 109, 5, 128);
  // Each planet has its own pivot height, bearing, caps and axle.
  function world(x, z, y, r, h, m) {
    const p = [x, y, z],
      v = unit([x, 0, z]);
    rod([0, h, 0], [x, h, z], 5, 0, 3.6);
    rod([0, h + 5, 0], [x, h + 5, z], 1.2, 3);
    for (let f of [0.45, 0.86]) {
      let a = add([0, h, 0], scale([x, 0, z], f));
      rod(add(a, scale(v, -7)), add(a, scale(v, 7)), 7, 2);
    }
    drum(x, z, h - 9, 12, 19, 0, 2, 32);
    ball([x, h - 8, z], 8, 2);
    rod([x, h, z], [x, y + r + 11, z], 3.4);
    for (let s of [-1, 1]) {
      drum(x, z, y + s * r - 3, r * 0.26, 6, 0, 1, 40);
      ball([x, y + s * (r + 4), z], 6);
    }
    ball(p, r, m, 88);
    if (m === 8) {
      const axis = unit([-0.32, 1, 0.04]);
      for (let [a, b, c] of [
        [131, 2, 3],
        [126, 3, 0],
        [121, 2, 2],
        [116, 1.5, 3],
        [109, 1, 0],
        [101, 1, 3],
      ])
        hoop(p, a, b, c, axis, 164);
    } else hoop(p, r, 1.45, 3);
  }
  world(-381, 227, 426, 57, 303, 4);
  world(-191, -194, 482, 31, 353, 6);
  world(183, 227, 344, 37, 277, 7);
  world(393, -170, 423, 70, 331, 8);
  world(532, 110, 303, 22, 257, 4);
  return { vertices: new Float32Array(data), indices: new Uint32Array(index) };
}
