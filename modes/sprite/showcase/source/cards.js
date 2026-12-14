// Gallery portraits. Sample the actual seed at integer multiples of its grid.
// The first three numbers are the plate, the crop width and the crop's left edge.
const cards = {
  kiri:      [1, 2380,  310, 'SE', 0, 10, 628, 664],
  pipit:     [1, 1650,   20, 'E',  3, 21, 600, 647],
  suzu:      [3, 2620,   80, 'SW', 1, 10, 810, 662],
  lumen:     [3, 1850,  390, 'SE', 3,  9, 646, 631],
  brio:      [2, 1470,    0, 'S',  0, 15, 795, 648],
  vesper:    [2, 1650, 1060, 'W',  0,  6, 635, 646],
};
window.portrait = async (name) => {
  const [scene, w, x, dir, column, scale, cx, cy] = cards[name];
  const base = ['01-packet-quay','02-eight-winds','03-last-ferry'][scene-1];
  const id = name === 'suzu' ? 'suzu-wave' : name;
  async function load(path) {
    const im = new Image();
    im.src = path;
    await im.decode();
    return im;
  }
  const [bg, sheet, data] = await Promise.all([
    load(base + '.webp'), load('cast/' + id + '.png'),
    fetch('cast/' + id + '.json').then(r => r.json()),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const g = canvas.getContext('2d');
  const h = w * 9 / 16;
  const y = scene === 2 ? 350 : bg.height - h;
  g.filter = 'blur(3px) saturate(114%) brightness(93%)';
  g.drawImage(bg, x, y, w, h, -12, -12, 1304, 744);
  g.filter = 'none';
  g.imageSmoothingEnabled = false;
  for (const r of [148, 96]) {
    g.fillStyle = 'rgba(31,17,50,.27)';
    g.beginPath();
    g.ellipse(cx, cy, r, r / 5, 0, 0, 2 * Math.PI);
    g.fill();
  }
  const size = data.cellSize[0];
  const row = data.rows.indexOf(dir);
  if (row < 0 || column >= data.cols) throw Error('Missing pose in ' + id);
  g.drawImage(sheet, column * size, row * size, size, size,
    cx - scale * size / 2, cy - scale * data.footY, scale * size, scale * size);
  return canvas.toDataURL().split(',')[1];
};
