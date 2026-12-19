/* Three.js scenes: six objects, one for each service.
   This is the source. The page loads the bundled copy, js/scene.js.
   To rebuild after a change, see "Change the 3D objects" in README.md. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const INK = 0x1a1a24, ORANGE = 0xff7a00, BLUE = 0x3d56e0, WHITE = 0xffffff, SKY = 0xb9c6f7;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Building blocks ---------- */
const cache = {};
const paint = (color) => (cache[color] ||= new THREE.MeshPhysicalMaterial({
  color, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25,
}));

const mesh = (geometry, color) => new THREE.Mesh(geometry, paint(color));

function box(w, h, d, r, color, x = 0, y = 0, z = 0) {
  const m = mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, d / 2 - 0.001, h / 2 - 0.001)), color);
  m.position.set(x, y, z);
  return m;
}

// A flat outline given thickness and soft edges
function slab(shape, depth, color, bevel = 0.07) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 6, curveSegments: 28,
  });
  g.translate(0, 0, -depth / 2);
  return mesh(g, color);
}

const group = (...items) => { const g = new THREE.Group(); g.add(...items); return g; };
const at = (m, x, y, z = 0) => { m.position.set(x, y, z); return m; };

function triangle(size) {
  const s = new THREE.Shape();
  s.moveTo(-size * 0.5, -size * 0.6);
  s.lineTo(size * 0.6, 0);
  s.lineTo(-size * 0.5, size * 0.6);
  s.closePath();
  return s;
}

function heart(k) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.62 * k);
  s.bezierCurveTo(-1.0 * k, 0.0, -0.85 * k, 0.72 * k, -0.4 * k, 0.72 * k);
  s.bezierCurveTo(-0.14 * k, 0.72 * k, 0, 0.5 * k, 0, 0.38 * k);
  s.bezierCurveTo(0, 0.5 * k, 0.14 * k, 0.72 * k, 0.4 * k, 0.72 * k);
  s.bezierCurveTo(0.85 * k, 0.72 * k, 1.0 * k, 0.0, 0, -0.62 * k);
  return s;
}

function spark(r) {
  const s = new THREE.Shape(), k = 0.16 * r;
  s.moveTo(0, r);
  s.quadraticCurveTo(k, k, r, 0);
  s.quadraticCurveTo(k, -k, 0, -r);
  s.quadraticCurveTo(-k, -k, -r, 0);
  s.quadraticCurveTo(-k, k, 0, r);
  return s;
}

/* ---------- The six objects ---------- */
const build = {
  website: () => group(
    box(2.3, 1.65, 0.26, 0.12, WHITE),
    box(2.3, 0.36, 0.3, 0.12, INK, 0, 0.65, 0),
    ...[-0.92, -0.74, -0.56].map((x, i) => at(mesh(new THREE.SphereGeometry(0.055, 16, 12), [ORANGE, SKY, WHITE][i]), x, 0.65, 0.16)),
    box(0.86, 0.8, 0.14, 0.05, ORANGE, -0.55, -0.15, 0.13),
    box(0.85, 0.14, 0.1, 0.05, INK, 0.5, 0.16, 0.13),
    box(0.85, 0.1, 0.1, 0.05, SKY, 0.5, -0.1, 0.13),
    box(0.5, 0.2, 0.12, 0.06, BLUE, 0.33, -0.43, 0.13),
  ),

  store: () => {
    const body = new THREE.Shape();
    body.moveTo(-0.78, 0.5); body.lineTo(0.78, 0.5); body.lineTo(0.92, -0.95); body.lineTo(-0.92, -0.95); body.closePath();
    const handle = mesh(new THREE.TorusGeometry(0.42, 0.065, 14, 36, Math.PI), INK);
    const smile = mesh(new THREE.TorusGeometry(0.3, 0.05, 12, 28, Math.PI), WHITE);
    smile.rotation.z = Math.PI;
    return group(
      slab(body, 0.46, ORANGE, 0.08), at(handle, 0, 0.52, 0), at(smile, 0, -0.22, 0.31),
      at(mesh(new THREE.SphereGeometry(0.07, 16, 12), WHITE), -0.3, 0.1, 0.3),
      at(mesh(new THREE.SphereGeometry(0.07, 16, 12), WHITE), 0.3, 0.1, 0.3),
    );
  },

  content: () => {
    const tail = new THREE.Shape();
    tail.moveTo(-0.62, -0.5); tail.lineTo(-0.1, -0.5); tail.lineTo(-0.66, -1.0); tail.closePath();
    return group(
      box(2.0, 1.45, 0.46, 0.2, BLUE, 0, 0.12, 0), slab(tail, 0.28, BLUE, 0.06),
      at(slab(heart(0.62), 0.14, WHITE, 0.06), 0, 0.08, 0.28),
    );
  },

  video: () => group(
    box(2.1, 1.5, 0.5, 0.24, INK),
    at(mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.12, 48).rotateX(Math.PI / 2), ORANGE), 0, 0.08, 0.27),
    at(slab(triangle(0.42), 0.06, WHITE, 0.04), 0.02, 0.08, 0.37),
    box(1.6, 0.07, 0.08, 0.03, SKY, 0, -0.56, 0.24),
    box(0.7, 0.08, 0.1, 0.03, ORANGE, -0.45, -0.56, 0.25),
  ),

  solutions: () => group(
    box(0.88, 0.88, 0.88, 0.14, INK, -0.48, -0.46, 0),
    box(0.88, 0.88, 0.88, 0.14, BLUE, 0.48, -0.46, 0),
    box(0.88, 0.88, 0.88, 0.14, ORANGE, -0.02, 0.5, 0),
  ),

  ai: () => group(
    slab(spark(1.1), 0.3, ORANGE, 0.1),
    at(slab(spark(0.42), 0.14, WHITE, 0.06), 0.82, 0.78, 0.1),
    at(slab(spark(0.3), 0.12, BLUE, 0.05), -0.8, -0.72, 0.1),
  ),
};

/* ---------- A canvas that only renders while it can be seen ---------- */
function stage(canvas, tick) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();
  const sun = new THREE.DirectionalLight(0xffffff, 1.9);
  sun.position.set(-3, 5, 6);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.z = 10;
  const view = { w: 1, h: 1 };
  const s = { scene, camera, view, renderer, onResize: null };

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    view.h = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(15));
    view.w = view.h * camera.aspect;
    if (s.onResize) s.onResize(w, h);
    if (reduced || !running) s.draw();
  }

  let running = false, visible = false, last = 0, time = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now; time += dt;
    tick(s, time, dt);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  s.draw = () => { tick(s, reduced ? 100 : time, reduced ? 1 : 0); renderer.render(scene, camera); };
  function update() {
    const go = visible && !document.hidden && !reduced;
    if (go && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    if (!go) running = false;
  }

  s.start = () => {
    resize();
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(canvas);
    document.addEventListener('visibilitychange', update);
    canvas.classList.add('is-ready');
  };
  return s;
}

const damp = (from, to, speed, dt) => from + (to - from) * (1 - Math.exp(-speed * dt));

/* ---------- Hero: the objects flutter down and settle around the portrait ---------- */
function hero(canvas) {
  // [x, y, size, delay]. x and y are fractions of the panel; on phones y is a fraction of the portrait area
  const wide = {
    website: [0.125, 0.52, 0.42, -0.2], store: [0.285, 0.71, 0.38, 0.15], ai: [0.275, 0.455, 0.24, 0.3],
    content: [0.885, 0.52, 0.37, 0], video: [0.712, 0.655, 0.36, 0.2], solutions: [0.745, 0.46, 0.25, 0.35],
  };
  const tall = {
    website: [0.16, 0.3, 0.22, 0], store: [0.12, 0.74, 0.21, 0.15], ai: [0.22, 0.02, 0.11, 0.3],
    content: [0.86, 0.28, 0.2, 0.05], video: [0.88, 0.72, 0.21, 0.2], solutions: [0.8, 0.0, 0.1, 0.35],
  };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let items = [], began = null;

  const s = stage(canvas, (st, time, dt) => {
    pointer.sx = damp(pointer.sx, pointer.x, 4, dt);
    pointer.sy = damp(pointer.sy, pointer.y, 4, dt);
    if (began === null && (reduced || document.documentElement.dataset.intro === 'go')) began = time - (reduced ? 50 : 0);
    const t = began === null ? -1 : time - began;
    items.forEach((it, i) => {
      const age = t - 0.25 - it.delay;
      it.obj.visible = age > 0;
      if (age <= 0) return;
      const left = Math.exp(-2.6 * age);                 // how much of the fall remains
      const sway = reduced ? 0 : left * Math.sin(age * 5 + i) * 0.9;
      const bob = reduced ? 0 : Math.sin(time * 0.8 + i * 1.7) * 0.07;
      const depth = 0.1 + (i % 3) * 0.07;
      it.obj.position.set(
        it.x + sway + pointer.sx * depth * 2,
        it.y + left * (st.view.h * 0.9) + bob - pointer.sy * depth * 1.4, -0.4 + (i % 3) * 0.3);
      it.obj.rotation.set(
        it.tilt[0] + left * 2.2 + pointer.sy * 0.3 + (reduced ? 0 : Math.sin(time * 0.6 + i) * 0.1),
        it.tilt[1] + left * 3 + pointer.sx * 0.5 + (reduced ? 0 : Math.sin(time * 0.5 + i * 2) * 0.22),
        it.tilt[2] + sway * 0.8);
    });
  });

  const tilts = [[0.2, 0.45, 0.12], [0.1, -0.4, -0.14], [0.1, 0.35, 0.2], [0.12, -0.5, -0.1], [0.1, -0.45, 0.12], [0.45, 0.6, 0]];
  items = Object.keys(wide).map((key, i) => {
    const obj = build[key]();
    s.scene.add(obj);
    return { key, obj, tilt: tilts[i], x: 0, y: 0, delay: 0 };
  });
  s.onResize = (w, h) => {
    const area = document.querySelector('.hero-stage');
    const map = w < 821 ? tall : wide;
    // Sizes follow the width on narrow panels so objects never crowd the text
    const fit = w < 821 ? 1.35 : Math.min(1, s.view.w / 8.6);
    items.forEach((it) => {
      const [fx, y, size, delay] = map[it.key];
      const fy = w < 821 ? (area.offsetTop + y * area.offsetHeight) / h : y;
      it.x = (fx - 0.5) * s.view.w; it.y = (0.5 - fy) * s.view.h; it.delay = delay + 0.2;
      it.obj.scale.setScalar(size * fit);
    });
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = e.clientX / innerWidth * 2 - 1;
    pointer.y = e.clientY / innerHeight * 2 - 1;
  }, { passive: true });
  s.start();
}

/* ---------- Services: one object at a time, drag to spin ---------- */
function services(canvas) {
  let current = null, next = null, scale = 0, spin = 0, velocity = 0, dragging = false, lastX = 0;
  const made = {};

  const s = stage(canvas, (st, time, dt) => {
    if (next && (!current || scale < 0.02 || reduced)) {
      if (current) st.scene.remove(current);
      current = next; next = null; scale = reduced ? 1 : 0.02; spin = reduced ? -0.45 : -2.6; velocity = 0;
      st.scene.add(current);
    }
    if (!current) return;
    // A light spring: grows slightly past full size, then settles
    scale = next ? damp(scale, 0, 16, dt) : damp(scale, 1, 7, dt);
    if (!dragging && !next && !reduced) {
      spin += velocity * dt;
      velocity = damp(velocity, 0, 2.5, dt);
      const rest = Math.round((spin + 0.45) / (Math.PI * 2)) * Math.PI * 2 - 0.45 + Math.sin(time * 0.7) * 0.28;
      spin = damp(spin, rest, 2.6, dt);
    }
    const pop = 1 + Math.sin(Math.min(scale, 1) * Math.PI) * 0.16;
    current.scale.setScalar(Math.max(scale * pop, 0.001) * Math.min(st.view.w, st.view.h) / 3.5);
    current.rotation.set(0.18, spin, 0);
    current.position.y = reduced ? 0 : Math.sin(time * 1.1) * 0.08;
  });

  window.showService = (key) => {
    if (!build[key]) return;
    next = made[key] ||= build[key]();
    if (next === current) { next = null; return; }
    if (reduced) s.draw();
  };
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const d = (e.clientX - lastX) * 0.012;
    lastX = e.clientX; spin += d; velocity = d * 40;
    if (reduced) s.draw();
  });
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { dragging = false; }));
  s.start();
  window.showService(document.querySelector('.service.is-open')?.dataset.object || 'website');
}

/* ---------- Start, or leave the page as it is if WebGL is unavailable ---------- */
[['hero-canvas', hero], ['service-canvas', services]].forEach(([id, run]) => {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  try { run(canvas); } catch (e) { canvas.hidden = true; console.warn('3D scene not started:', e.message); }
});
