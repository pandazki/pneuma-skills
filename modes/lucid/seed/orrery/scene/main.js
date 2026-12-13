import { build } from "./engine.js";
import { vertex, fragment } from "./light.js";
import * as THREE from "three";

const bridge = window.lucid;
bridge?.setLoading(true);
const canvas = document.createElement("canvas");
document.body.appendChild(canvas);
const model = build();
const back = {
  vertices: new Float32Array([-1, -1, 0, 0, 0, 1, 0, 3, -1, 0, 0, 0, 1, 0, -1, 3, 0, 0, 0, 1, 0]),
  indices: new Uint32Array([0, 1, 2]),
};
const layers = [
  [back, 0],
  [model, -1],
  [model, 1],
];
const tilt = 0.208,
  up = Math.sqrt(1 - tilt * tilt);
const options = { canvas, antialias: true, alpha: false, preserveDrawingBuffer: true };
const app = threeScene(THREE);
const { renderer, scene, camera } = app;
bridge?.register({ renderer, scene, camera });
bridge?.note("engine", { backend: "Three.js", triangles: model.indices.length / 3 });
function resize() {
  const w = Math.max(1, innerWidth),
    h = Math.max(1, innerHeight);
  const ratio = Math.min(2, devicePixelRatio || 1, 2700 / w, 1800 / h);
  // Preserve the compass and outer planets on narrow stages.
  const scale = Math.min(h / 900, w / 1340);
  app.resize(w, h, ratio, w / scale, h / scale);
}
addEventListener("resize", resize);
resize();
function draw() {
  renderer.render(scene, camera);
  requestAnimationFrame(draw);
}
draw();
bridge?.setLoading(false);

function threeScene(T) {
  const renderer = new T.WebGLRenderer(options);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-800, 800, 450, -450, 1, 4001);
  const focus = new T.Vector3(0, 290 * up, -290 * tilt);
  camera.position.copy(focus).addScaledVector(new T.Vector3(0, tilt, up), 2001);
  camera.lookAt(focus);
  const frame = new T.Vector2(),
    span = new T.Vector2();
  const meshes = new Map();
  for (const [source, pass] of layers) {
    if (!meshes.has(source)) {
      const geometry = new T.BufferGeometry();
      const interleaved = new T.InterleavedBuffer(source.vertices, 7);
      for (const [name, size, offset] of [
        ["position", 3, 0],
        ["normal", 3, 3],
        ["finish", 1, 6],
      ])
        geometry.setAttribute(name, new T.InterleavedBufferAttribute(interleaved, size, offset));
      geometry.setIndex(new T.BufferAttribute(source.indices, 1));
      meshes.set(source, geometry);
    }
    const material = new T.RawShaderMaterial({
      glslVersion: T.GLSL3,
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { pass: { value: pass }, frame: { value: frame }, span: { value: span } },
      side: T.DoubleSide,
      depthWrite: pass !== 0,
    });
    const mesh = new T.Mesh(meshes.get(source), material);
    mesh.frustumCulled = false;
    mesh.renderOrder = pass === 0 ? 0 : pass < 0 ? 1 : 2;
    scene.add(mesh);
  }
  return {
    renderer,
    scene,
    camera,
    resize(w, h, ratio, width, height) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      renderer.getDrawingBufferSize(frame);
      span.set(width, height);
      Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 });
      camera.updateProjectionMatrix();
    },
  };
}
