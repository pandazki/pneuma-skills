import * as T from "three";
import { build, eye } from "./engine.js";
import { vertex, fragment, depthVertex, depthFragment, screenVertex, salon, background, finishFrame } from "./light.js";

const bridge = window.lucid;
bridge?.setLoading(true);
const renderer = new T.WebGLRenderer({ alpha: false, antialias: false, preserveDrawingBuffer: true });
document.body.appendChild(renderer.domElement);
renderer.setClearColor(0x000000, 0);
renderer.info.autoReset = false;

const scene = new T.Scene();
const camera = view(-800,800,450,-450);
bridge?.register({ renderer, scene, camera, render });

function view(left, right, top, bottom) {
  const cam = new T.OrthographicCamera(left, right, top, bottom, 1, 4001);
  const focus = new T.Vector3(0, 285 * eye[2], -285 * eye[1]);
  cam.position.copy(focus).addScaledVector(new T.Vector3(...eye), 2001);
  cam.lookAt(focus);
  return cam;
}

const span = new T.Vector2();
const uniform = value => ({ value });
const material = (vertexShader, fragmentShader, uniforms = {}) =>
  new T.RawShaderMaterial({ vertexShader, fragmentShader, uniforms, glslVersion: T.GLSL3, side: T.DoubleSide });

const data = build();
const body = new T.BufferGeometry();
const interleave = new T.InterleavedBuffer(data.vertices, 7);
body.setAttribute("position", new T.InterleavedBufferAttribute(interleave,3,0));
body.setAttribute("normal", new T.InterleavedBufferAttribute(interleave,3,3));
body.setAttribute("finish", new T.InterleavedBufferAttribute(interleave,1,6));
body.setIndex(new T.BufferAttribute(data.indices,1));

const triangle = new T.BufferGeometry();
triangle.setAttribute("position",new T.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0],3));
function screen(shader, uniforms) {
  const mat = material(screenVertex, shader, uniforms);
  mat.depthWrite = mat.depthTest = false;
  const mesh = new T.Mesh(triangle, mat);
  mesh.frustumCulled = false;
  return mesh;
}

const maps = [];
function depth(cam, w, h) {
  const target = new T.WebGLRenderTarget(w,h,{
    depthTexture: new T.DepthTexture(w,h), format: T.RedFormat,
  });
  maps.push({ cam, target });
  return target.depthTexture;
}
const depthBody = new T.Mesh(body,material(depthVertex,depthFragment));
depthBody.material.colorWrite = false;
depthBody.frustumCulled = false;
const light = {
  mirror: uniform(1),
  relief: uniform(depth(view(-600,600,450,-450),1920,1440)),
};
function softbox(name, direction, size) {
  const target = new T.Vector3(0,298,0);
  const cam = new T.OrthographicCamera(-640,640,640,-640,1,1281);
  const ray = new T.Vector3(...direction).normalize();
  cam.position.copy(target).addScaledVector(ray,641);
  cam.lookAt(target);
  cam.updateMatrixWorld();
  light[name+"Dir"] = uniform(ray);
  light[name+"Space"] = uniform(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  light[name+"Map"] = uniform(depth(cam,size,size));
}
softbox("key", [-.61,.69,.47],2048);
softbox("fill",[.85,.32,.41],1536);
softbox("rim",[.21,.9,-.59],1792);

const engine = new T.Mesh(body,material(vertex,fragment,light));
engine.name = "The Meridian Engine";
engine.frustumCulled = false;
scene.add(engine);

const filtered = { generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter };
const bounce = new T.WebGLRenderTarget(1200,576,filtered);
const under = view(-400,400,450-616,450-1000);
const room = new T.WebGLRenderTarget(1,1,{ depthBuffer:false });
const roomPass = screen(salon,{ span:uniform(span), reflection:uniform(bounce.texture) });
const wall = screen(background,{ decor:uniform(room.texture) });
wall.renderOrder = -1;
scene.add(wall);

// The alpha channel carries light for the final optical bloom. The live frame
// and the bridge draw travel through the same multisample resolve and lens.
const plate = new T.WebGLRenderTarget(1,1,{
  ...filtered, samples:4, resolveDepthBuffer:false, storeMultisampledDepthBuffer:false,
});
const lens = screen(finishFrame,{ span:uniform(span), frame:uniform(plate.texture) });

let dirtyLights = true, dirtyRoom = true;
function resize() {
  const w = Math.max(1,innerWidth), h = Math.max(1,innerHeight);
  const ratio = Math.min(2,Math.max(devicePixelRatio || 1,1460/w),2640/w,1740/h);
  const scale = Math.min(w/1340,h/900);
  renderer.setPixelRatio(ratio);
  renderer.setSize(w,h,false);
  const size = renderer.getDrawingBufferSize(new T.Vector2());
  plate.setSize(size.x,size.y);
  room.setSize(size.x,size.y);
  span.set(w/scale,h/scale);
  Object.assign(camera,{left:-span.x/2,right:span.x/2,top:span.y/2,bottom:-span.y/2});
  camera.updateProjectionMatrix();
  dirtyRoom = true;
}
function render() {
  renderer.info.reset();
  // The shadows and the single reflection depend only on the workshop geometry.
  if (dirtyLights) {
    for(const {cam,target} of maps) {
      renderer.setRenderTarget(target);
      renderer.render(depthBody,cam);
    }
    light.mirror.value = -1;
    renderer.setRenderTarget(bounce);
    renderer.render(engine,under);
    light.mirror.value = 1;
    dirtyLights = false;
    dirtyRoom = true;
  }
  if (dirtyRoom) {
    renderer.setRenderTarget(room);
    renderer.render(roomPass,camera);
    dirtyRoom = false;
  }
  renderer.setRenderTarget(plate);
  renderer.render(scene,camera);
  renderer.setRenderTarget(null);
  renderer.render(lens,camera);
}
addEventListener("resize",resize);
renderer.domElement.addEventListener("webglcontextrestored",()=>{
  dirtyLights = true;
  resize();
});
resize();
render();
bridge?.note("engine",{ backend:"Three.js", triangles:data.indices.length/3 });
bridge?.setLoading(false);
renderer.setAnimationLoop(render);
