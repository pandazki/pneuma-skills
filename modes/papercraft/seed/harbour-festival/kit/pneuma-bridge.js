/*
 * pneuma-bridge.js: the scene side of the Papercraft viewer bridge.
 *
 * Include it as a CLASSIC script in <head>, before the import map's modules run:
 *
 *   <script src="./kit/pneuma-bridge.js"></script>
 *
 * It must come first for two reasons. (1) It asks every WebGL context the page creates for
 * `preserveDrawingBuffer: true`, so the viewer can read the frame that is on screen at any moment; a context created
 * before this script ran keeps the default and its frames read back black. (2) It records errors from the moment the
 * page starts, so a scene that throws while it builds is reported by name instead of looking like a slow load.
 *
 * Outside the Pneuma viewer (no parent window) it only records; nothing changes for a page opened on its own.
 *
 * Protocol (every message type starts with "pneuma:papercraft:"):
 *   scene -> parent  hello { bridgeVersion }       on load
 *                    ready { kind }                when window.__papercraft reports ready ("3d" | "2d"), or "page"
 *                                                  when no harness appeared
 *                    error { message }             each new distinct error
 *                    point { point }               a click in point mode
 *   parent -> scene  { type, id, ...params }  ->   { type: "<type>:result", id, ok, ... }
 *                    state | clock | capture | seek { time, fps? } | play | pause | replay | fold { open? } | point-mode { on }
 *                    (an unknown type answers { type: "unsupported", id, requestType, bridgeVersion })
 */
(function () {
  'use strict';
  var BRIDGE_VERSION = 1;
  var PREFIX = 'pneuma:papercraft:';
  var HARNESS_WAIT_MS = 30000;
  var MAX_ERRORS = 20;
  var parentWin = window.parent && window.parent !== window ? window.parent : null;

  // ---- preserveDrawingBuffer for every WebGL context -----------------------------------------------------------------
  var nativeGetContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, attrs) {
    if (type === 'webgl2' || type === 'webgl' || type === 'experimental-webgl') {
      var merged = {};
      if (attrs) for (var k in attrs) merged[k] = attrs[k];
      merged.preserveDrawingBuffer = true;
      return nativeGetContext.call(this, type, merged);
    }
    return nativeGetContext.apply(this, arguments);
  };

  // ---- errors --------------------------------------------------------------------------------------------------------
  var errors = [];
  var errorSources = {};
  function record(source, message) {
    var text = String(message || 'unknown error').slice(0, 500);
    if (errors.indexOf(text) !== -1) return;
    if (errors.length >= MAX_ERRORS) return;
    errors.push(text);
    errorSources[text] = source;
    post('error', { message: text, source: source });
  }
  window.addEventListener('error', function (e) {
    if (e && e.target && e.target !== window && (e.target.src || e.target.href)) {
      record('resource', 'failed to load ' + (e.target.src || e.target.href));   // a module or import-map 404
      return;
    }
    record('window', e && e.error && e.error.stack ? e.error.stack.split('\n').slice(0, 3).join(' | ') : e && e.message);
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason;
    record('unhandledrejection', r && r.stack ? r.stack.split('\n').slice(0, 3).join(' | ') : String(r));
  });
  var nativeError = console.error;
  console.error = function () {
    try { record('console', Array.prototype.map.call(arguments, String).join(' ')); } catch (_) { /* never break logging */ }
    return nativeError.apply(console, arguments);
  };
  var notes = [];
  var nativeWarn = console.warn;
  console.warn = function () {
    try {
      var text = Array.prototype.map.call(arguments, String).join(' ');
      // the harness reports its own findings as warnings ("papercraft: the build took ...", "the hero starts outside
      // walkArea"); they are diagnostics for the agent, not failures
      if (/^papercraft:|THREE\./.test(text) && notes.indexOf(text) === -1 && notes.length < MAX_ERRORS) notes.push(text.slice(0, 500));
    } catch (_) { /* never break logging */ }
    return nativeWarn.apply(console, arguments);
  };

  function post(kind, data) {
    if (!parentWin) return;
    var msg = { type: PREFIX + kind };
    if (data) for (var k in data) msg[k] = data[k];
    try { parentWin.postMessage(msg, '*'); } catch (_) { /* a closed parent */ }
  }

  // ---- the harness -----------------------------------------------------------------------------------------------------
  var startedAt = performance.now();
  var kind = null;          // "3d" | "2d" | "page", once known
  var frozen = false;       // the bridge stopped the real-time loop (seek / pause); resume() is only called then
  var frozenAt = null;      // the clock where the bridge froze it (the 2D harness has no `time` getter; step() returns it)
  function pc() { return window.__papercraft || null; }
  /** The harness clock in seconds: its own `time` (3D), else where the bridge froze it (2D); null while a 2D clock runs. */
  function clockTime() {
    var P = pc();
    if (P && typeof P.time === 'number') return +P.time.toFixed(3);
    return frozen && typeof frozenAt === 'number' ? +frozenAt.toFixed(3) : null;
  }
  function harnessKind(P) { return P && P.scene && P.camera ? '3d' : '2d'; }
  function canvas() {
    var P = pc();
    if (P && P.scene && P.camera) {
      var cs = document.querySelectorAll('canvas');
      for (var i = 0; i < cs.length; i++) if (cs[i].width > 0 && cs[i].height > 0) return cs[i];
    }
    return document.querySelector('canvas');
  }

  function waitForHarness() {
    var P = pc();
    if (P && P.ready) { kind = harnessKind(P); post('ready', { kind: kind }); return; }
    if (performance.now() - startedAt > HARNESS_WAIT_MS || (document.readyState === 'complete' && errors.length && performance.now() - startedAt > 3000)) {
      kind = P ? harnessKind(P) : 'page';
      post('ready', { kind: kind, timedOut: true });
      return;
    }
    setTimeout(waitForHarness, 100);
  }

  // ---- fps: animation frames counted while the clock runs (the harness draws one frame per animation frame) ------------
  var frameTimes = [];
  function tick(now) {
    frameTimes.push(now);
    while (frameTimes.length && now - frameTimes[0] > 2000) frameTimes.shift();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  function fps() {
    if (frozen || document.visibilityState === 'hidden' || frameTimes.length < 2) return null;
    var span = frameTimes[frameTimes.length - 1] - frameTimes[0];
    return span > 0 ? Math.round(((frameTimes.length - 1) * 1000) / span) : null;
  }

  function state() {
    var P = pc();
    var cv = canvas();
    var s = {
      bridgeVersion: BRIDGE_VERSION,
      harness: !!P,
      kind: kind,
      ready: !!(P && P.ready),
      running: !!P && !frozen,
      time: clockTime(),
      pieces: P && typeof P.pieces === 'number' ? P.pieces : null,
      hasHero: P ? !!(P.hasHero || P.hero) : null,
      buildMs: P && typeof P.buildMs === 'number' ? Math.round(P.buildMs) : null,
      cards: null,
      heroClips: null,
      prints: null,
      frame: null,
      canvas: cv ? { width: cv.width, height: cv.height } : null,
      viewport: { width: innerWidth, height: innerHeight, pixelRatio: devicePixelRatio },
      visibility: document.visibilityState,
      fps: fps(),
      fpsSource: 'raf',
      errors: errors.slice(),
      errorSources: errorSources,
      notes: notes.slice(),
    };
    if (P) {
      try { if (typeof P.cards === 'function') s.cards = P.cards(); } catch (e) { s.cards = 'error: ' + e.message; }
      try { if (typeof P.clips === 'function') s.heroClips = P.clips(); } catch (e) { s.heroClips = 'error: ' + e.message; }
      try { if (typeof P.printStats === 'function') { var ps = P.printStats(5); s.prints = { prints: ps.prints, printMs: ps.printMs, mpx: ps.mpx, slowest: ps.top }; } } catch (_) { /* optional */ }
      try { if (P.frame) s.frame = JSON.parse(JSON.stringify(P.frame)); } catch (_) { /* not serialisable */ }
    }
    return s;
  }

  // ---- clock control ---------------------------------------------------------------------------------------------------
  function freezeAt(t, hz) {
    var P = pc();
    if (!P) throw new Error('no harness on this page (window.__papercraft is missing)');
    P.restart();
    var now = P.step(0);             // step() stops the real-time loop and renders
    // restart(); step(T, fps) is THE review frame: a film steps at its own fps, the same clock its export encodes
    if (t > 0) now = P.step(t, hz);
    frozen = true;
    frozenAt = typeof now === 'number' ? now : t;
    return clockTime();
  }
  function play() {
    var P = pc();
    if (!P) throw new Error('no harness on this page');
    if (frozen) { P.resume(); frozen = false; frozenAt = null; }  // resume() on a running 2D harness would start a second loop
  }
  function pause() {
    var P = pc();
    if (!P) throw new Error('no harness on this page');
    if (!frozen) { var now = P.step(0); frozen = true; frozenAt = typeof now === 'number' ? now : null; }
  }
  function replay() {
    var P = pc();
    if (!P) throw new Error('no harness on this page');
    P.restart();
    P.step(0);
    frozen = true;
    frozenAt = 0;
    play();
  }
  function fold(open) {
    var P = pc();
    if (!P) throw new Error('no harness on this page');
    if (typeof open === 'boolean' && typeof P.setOpen === 'function') P.setOpen(open);
    else if (typeof P.toggle === 'function') P.toggle();
    else throw new Error('this harness cannot fold');
    play();                          // a fold is motion on the clock: a frozen clock would never show it
  }

  function capture() {
    var cv = canvas();
    if (!cv) return { ok: false, error: kind === 'page' ? 'this page draws no canvas' : 'no canvas yet' };
    var P = pc();
    if (P && frozen) P.step(0);      // a frozen frame re-rendered: identical pixels, buffer certainly current
    var dataUrl;
    try { dataUrl = cv.toDataURL('image/png'); } catch (e) { return { ok: false, error: 'the canvas cannot be read: ' + e.message }; }
    return { ok: true, dataUrl: dataUrl, width: cv.width, height: cv.height, time: clockTime(), ready: !!(P && P.ready), frozen: frozen };
  }

  // ---- point mode: a click names a spot in the world instead of folding it ------------------------------------------------
  var pointOn = false;
  function swallow(e) {
    if (!pointOn) return;
    var cv = canvas();
    if (!cv || e.target !== cv) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    if (e.type === 'click') pick(e, cv);
  }
  ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click'].forEach(function (t) { window.addEventListener(t, swallow, true); });

  function pick(e, cv) {
    var r = cv.getBoundingClientRect();
    var u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
    var point = { screen: [+u.toFixed(3), +v.toFixed(3)] };
    var P = pc();
    if (!P || !P.scene || !P.camera) { post('point', { point: point }); return; }
    import('three').then(function (THREE) {
      var ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(u * 2 - 1, -(v * 2 - 1)), P.camera);
      var hits = ray.intersectObjects(P.scene.children, true);
      var hit = null;
      for (var i = 0; i < hits.length; i++) {
        var o = hits[i].object, skip = false;
        for (var q = o; q; q = q.parent) if (q.name === 'life') skip = true;   // weather and flyers are not places
        if (!skip && o.visible) { hit = hits[i]; break; }
      }
      var ground = new THREE.Vector3();
      var onPage = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ground);
      if (hit) {
        point.world = [+hit.point.x.toFixed(1), +hit.point.z.toFixed(1)];
        point.y = +hit.point.y.toFixed(2);
        var named = null;
        for (var n = hit.object; n && n !== P.scene; n = n.parent) if (n.name) { named = n.name; break; }
        if (named) point.object = named;
        point.onGround = !hit.object.userData || !hit.object.userData.card;
      } else if (onPage) {
        point.world = [+ground.x.toFixed(1), +ground.z.toFixed(1)];
        point.y = 0;
        point.onGround = true;
      }
      post('point', { point: point });
    }).catch(function () { post('point', { point: point }); });
  }

  // ---- requests from the viewer ------------------------------------------------------------------------------------------
  window.addEventListener('message', function (e) {
    if (!parentWin || e.source !== parentWin) return;
    var d = e.data;
    if (!d || typeof d.type !== 'string' || d.type.indexOf(PREFIX) !== 0) return;
    var type = d.type.slice(PREFIX.length);
    var reply = function (body) {
      var msg = { id: d.id, ok: true };
      for (var k in body) msg[k] = body[k];
      post(type + ':result', msg);
    };
    try {
      if (type === 'state') reply({ state: state() });
      else if (type === 'clock') { var Pc = pc(); reply({ time: clockTime(), running: !!Pc && !frozen, ready: !!(Pc && Pc.ready) }); }
      else if (type === 'capture') reply(capture());
      else if (type === 'seek') reply({ time: freezeAt(Math.max(0, Number(d.time) || 0), Math.min(240, Math.max(1, Math.round(Number(d.fps)) || 60))) });
      else if (type === 'play') { play(); reply({ running: true }); }
      else if (type === 'pause') { pause(); reply({ running: false, time: clockTime() }); }
      else if (type === 'replay') { replay(); reply({ running: true }); }
      else if (type === 'fold') { fold(d.open); reply({ running: true }); }
      else if (type === 'point-mode') { pointOn = !!d.on; reply({ on: pointOn }); }
      else post('unsupported', { id: d.id, requestType: type, bridgeVersion: BRIDGE_VERSION });
    } catch (err) {
      reply({ ok: false, error: err && err.message ? err.message : String(err) });
    }
  });

  post('hello', { bridgeVersion: BRIDGE_VERSION });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', waitForHarness);
  else waitForHarness();
})();
