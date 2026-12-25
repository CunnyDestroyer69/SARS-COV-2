// The parts store: every machine in the facility is assembled from these pieces.
import * as T from '../../vendor/three.js';
export { T };

export const C = {
  white: 0xf1f2ee, shell: 0xdfe3e1, graphite: 0x252c31, black: 0x14181b, steel: 0xb4bcc1, orange: 0xf04e23,
  blue: 0x1f55e0, yellow: 0xffc21a, teal: 0x12a18f, red: 0xe23636, cyan: 0x39c6ec, copper: 0xc9743f, gold: 0xe0a83a
};
export const PLOT = ['#ec5f33', '#4b8dff', '#c08a00', '#1f9e8f'];
const DISPLAY = '"Chakra Petch", "Segoe UI", sans-serif';

/* ---------- materials (shared, never disposed) ---------- */
const mats = new Map();
export function paint(color, rough = 0.5, metal = 0.05, o = {}) {
  const key = color + '|' + rough + '|' + metal + '|' + JSON.stringify(o);
  if (!mats.has(key)) {
    const m = new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...o });
    m.userData.shared = true; mats.set(key, m);
  }
  return mats.get(key);
}
export const M = {
  white: paint(C.white, 0.5, 0.02), shell: paint(C.shell, 0.55, 0.05), graphite: paint(C.graphite, 0.5, 0.35),
  black: paint(C.black, 0.42, 0.3), steel: paint(C.steel, 0.27, 0.95), rubber: paint(0x171a1c, 0.92, 0),
  orange: paint(C.orange, 0.42, 0.08), blue: paint(C.blue, 0.42, 0.08), yellow: paint(C.yellow, 0.45, 0.05),
  teal: paint(C.teal, 0.42, 0.08), red: paint(C.red, 0.45, 0.05), copper: paint(C.copper, 0.3, 0.9), gold: paint(C.gold, 0.3, 0.9),
  floor: paint(0xaab4b7, 0.32, 0.12), deck: paint(0xdcdfdb, 0.42, 0.05),
  wood: paint(0xb98a5a, 0.75, 0),
  glass: paint(0xcfe6ee, 0.06, 0.1, { transparent: true, opacity: 0.2, depthWrite: false }),
  darkglass: paint(0x0e1418, 0.08, 0.5)
};
export const glow = (color, power = 1.6) => paint(color, 0.5, 0, { emissive: color, emissiveIntensity: power });
export const clear = (color, opacity = 0.35, o = {}) => paint(color, 0.25, 0, { transparent: true, opacity, depthWrite: false, ...o });
export const accent = subj => (subj === 'm' ? M.blue : M.orange);

/* ---------- primitives ---------- */
export function mesh(geo, mat, x = 0, y = 0, z = 0, shadow = true) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow && !mat.transparent; m.receiveShadow = !mat.transparent;
  return m;
}
export const box = (w, h, d, mat = M.white, x, y, z, r) => {
  const rad = r ?? Math.min(w, h, d) * 0.12;
  return mesh(rad > 0.004 ? new T.RoundedBoxGeometry(w, h, d, 2, rad) : new T.BoxGeometry(w, h, d), mat, x, y, z);
};
export const cyl = (rt, rb, h, mat = M.steel, x, y, z, seg = 28) => mesh(new T.CylinderGeometry(rt, rb, h, seg), mat, x, y, z);
export const ball = (r, mat = M.orange, x, y, z, seg = 24) => mesh(new T.SphereGeometry(r, seg, Math.ceil(seg * 0.7)), mat, x, y, z);
export const ring = (r, tube, mat = M.steel, x, y, z, seg = 48, arc = Math.PI * 2) => mesh(new T.TorusGeometry(r, tube, 10, seg, arc), mat, x, y, z);
export const cone = (r, h, mat = M.orange, x, y, z, seg = 28) => mesh(new T.ConeGeometry(r, h, seg), mat, x, y, z);
export const group = (...kids) => { const g = new T.Group(); kids.forEach(k => k && g.add(k)); return g; };
export const at = (o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
export const rot = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
export const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

export function rod(a, b, r, mat = M.steel, seg = 12) {
  const m = mesh(new T.CylinderGeometry(r, r, 1, seg), mat);
  m.set = (p, q) => {
    const d = v3().subVectors(q, p), l = Math.max(d.length(), 1e-4);
    m.position.addVectors(p, q).multiplyScalar(0.5);
    m.scale.y = l; m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.divideScalar(l));
    return m;
  };
  return m.set(a, b);
}
export function pipe(points, r = 0.06, mat = M.graphite, seg = 48) {
  return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => (p.isVector3 ? p : v3(...p)))), seg, r, 8), mat);
}

/* ---------- textures drawn in code, so there are no image downloads ---------- */
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  t.redraw = fn => { g.clearRect(0, 0, w, h); fn(g, w, h); t.needsUpdate = true; };
  return t;
}
export function screen(w, h, tex, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
  m.position.set(x, y, z); return m;
}
export function decal(w, h, tex, x = 0, y = 0.012, z = 0) {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.renderOrder = 1; return m;
}

/* Floating label. Redraws only when its text changes. */
export function label(text, o = {}) {
  const { size = 0.34, color = '#14181b', bg = 'rgba(250,250,247,.94)', pad = 16 } = o;
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = 1006;
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: o.depth ?? false, toneMapped: false }));
  s.renderOrder = 20;
  let last = null, cw = 0;
  s.text = str => {
    str = String(str); if (str === last) return s; last = str;
    const font = `600 44px ${DISPLAY}`, sub = `600 29px ${DISPLAY}`, bits = str.split(/_([a-z0-9]+)/), W = bits.map((b, i) => { g.font = i % 2 ? sub : font; return g.measureText(b).width; });
    const w = Math.ceil(W.reduce((a, b) => a + b, 0)) + pad * 2, H = 68;
    if (w > cw || w < cw * 0.7) { cw = w; c.width = w; c.height = H; tex.dispose(); }
    g.font = font; g.clearRect(0, 0, c.width, H);
    if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect((c.width - w) / 2, 0, w, H, 12); g.fill(); }
    g.fillStyle = color; g.textAlign = 'left'; g.textBaseline = 'middle'; let x = (c.width - w) / 2 + pad;
    bits.forEach((b, i) => { g.font = i % 2 ? sub : font; g.fillText(b, x, H / 2 + (i % 2 ? 15 : 3)); x += W[i]; });
    tex.needsUpdate = true; s.scale.set(size * c.width / H, size, 1);
    return s;
  };
  s.at = (x, y, z) => { s.position.set(x, y, z); return s; };
  return s.text(text);
}

/* Vector arrow whose length and direction can change every frame. */
export function arrow(color = C.orange, r = 0.055, name) {
  const g = new T.Group(), m = glow(color, 0.35);
  const shaft = mesh(new T.CylinderGeometry(r, r, 1, 12).translate(0, 0.5, 0), m), head = mesh(new T.ConeGeometry(r * 2.8, r * 6, 16).translate(0, r * 3, 0), m);
  g.add(shaft, head);
  const up = v3(0, 1, 0), d = v3(); let tag;
  if (name) { tag = label(name, { size: 0.3 }); g.add(tag); }
  g.tag = tag;
  g.set = (from, vec) => {
    const l = vec.length(); g.visible = l > 0.04; if (!g.visible) return g;
    g.position.copy(from); g.quaternion.setFromUnitVectors(up, d.copy(vec).divideScalar(l));
    const hl = Math.min(r * 6, l * 0.6), sl = l - hl;
    shaft.scale.y = Math.max(sl, 0.001); head.position.y = sl; head.scale.setScalar(hl / (r * 6));
    if (tag) tag.position.y = l + 0.28;
    return g;
  };
  return g.set(v3(), v3(0, 1, 0));
}

/* A solid cable that follows a list of points; used for trajectories, waves and function graphs. */
export class Cable {
  constructor(n, r = 0.05, mat = glow(C.orange, 0.5), sides = 6, normal = v3(0, 0, 1)) {
    this.n = n; this.r = r; this.s = sides; this.nz = normal;
    const g = this.geo = new T.BufferGeometry();
    this.pos = new Float32Array(n * sides * 3); this.nor = new Float32Array(n * sides * 3);
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('normal', new T.BufferAttribute(this.nor, 3).setUsage(T.DynamicDrawUsage));
    const idx = [];
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) {
      const a = i * sides + j, b = i * sides + (j + 1) % sides;
      idx.push(a, a + sides, b, b, a + sides, b + sides);
    }
    g.setIndex(idx);
    this.mesh = new T.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = !mat.transparent;
    this.cs = Array.from({ length: sides }, (_, j) => [Math.cos(j / sides * 2 * Math.PI), Math.sin(j / sides * 2 * Math.PI)]);
  }
  /* pts: array of [x,y,z] or null for a break */
  set(pts) {
    const { n, s, pos, nor, r, nz } = this, m = Math.min(pts.length, n);
    let last = pts.find(Boolean) || [0, 0, 0], prevNull = true;
    for (let i = 0; i < m; i++) {
      const p = pts[i], q = p || last, a = pts[i - 1] || p, b = pts[i + 1] || p;
      const rr = !p || (prevNull && i > 0) || (i < m - 1 && !pts[i + 1]) ? 0 : r;
      prevNull = !p; last = q;
      let tx = 1, ty = 0, tz = 0;
      if (p) { tx = b[0] - a[0]; ty = b[1] - a[1]; tz = b[2] - a[2]; const L = Math.hypot(tx, ty, tz) || 1; tx /= L; ty /= L; tz /= L; }
      let ux = nz.y * tz - nz.z * ty, uy = nz.z * tx - nz.x * tz, uz = nz.x * ty - nz.y * tx;
      let L = Math.hypot(ux, uy, uz); if (L < 1e-3) { ux = 1; uy = uz = 0; L = 1; } ux /= L; uy /= L; uz /= L;
      const wx = ty * uz - tz * uy, wy = tz * ux - tx * uz, wz = tx * uy - ty * ux;
      for (let j = 0; j < s; j++) {
        const [co, si] = this.cs[j], k = (i * s + j) * 3, X = ux * co + wx * si, Y = uy * co + wy * si, Z = uz * co + wz * si;
        nor[k] = X; nor[k + 1] = Y; nor[k + 2] = Z; pos[k] = q[0] + X * rr; pos[k + 1] = q[1] + Y * rr; pos[k + 2] = q[2] + Z * rr;
      }
    }
    this.geo.setDrawRange(0, Math.max(0, m - 1) * s * 6);
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
    return this;
  }
}

/* Many copies of one shape in a single draw call. */
export class Swarm {
  constructor(geo, mat, n, o = {}) {
    this.m = new T.InstancedMesh(geo, mat, n); this.m.frustumCulled = false; this.m.castShadow = o.shadow ?? !mat.transparent; this.m.receiveShadow = false;
    this.n = n; this.d = new T.Object3D(); this.c = new T.Color();
    if (o.color) for (let i = 0; i < n; i++) this.m.setColorAt(i, this.c.set(o.color));
    this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  put(i, x, y, z, s = 1, q) {
    const d = this.d; d.position.set(x, y, z); if (typeof s === 'number') d.scale.setScalar(s); else d.scale.set(...s);
    if (q) d.quaternion.copy(q); else d.quaternion.identity();
    d.updateMatrix(); this.m.setMatrixAt(i, d.matrix);
  }
  hide(i) { this.put(i, 0, -999, 0, 0.0001); }
  tint(i, c) { this.m.setColorAt(i, this.c.set(c)); this.m.instanceColor.needsUpdate = true; }
  done() { this.m.instanceMatrix.needsUpdate = true; }
}

/* Merge everything static under a group into one mesh per material. */
export function bake(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), by = new Map(), keep = [];
  root.traverse(o => {
    if (o === root) return;
    if (o.isMesh && !o.isInstancedMesh && !o.userData.live && !o.material.map) { if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); }
    else if (o.isSprite || o.isInstancedMesh || o.isLight || o.isLine || (o.isMesh && !o.userData.live)) keep.push(o);
  });
  const out = new T.Group();
  for (const [mat, list] of by) {
    const geos = list.map(o => {
      let g = o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
      g = g.index ? g.toNonIndexed() : g; g.morphAttributes = {};
      return g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
    });
    const m = new T.Mesh(T.mergeGeometries(geos, false), mat);
    m.castShadow = list.some(o => o.castShadow); m.receiveShadow = !mat.transparent; out.add(m);
    geos.forEach(g => g.dispose());
  }
  keep.forEach(o => { o.updateMatrixWorld(true); const mw = inv.clone().multiply(o.matrixWorld); out.add(o); mw.decompose(o.position, o.quaternion, o.scale); });
  return out;
}

export function dispose(root) {
  root.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    ms.forEach(m => { if (!m.userData.shared) { m.map?.dispose(); m.dispose(); } });
  });
}

/* ---------- instruments ---------- */
export function bench(w = 6, d = 2, h = 0.9, top = M.white) {
  const g = group(box(w, 0.12, d, top, 0, h, 0, 0.04), box(w - 0.1, 0.1, d - 0.1, M.graphite, 0, h - 0.11, 0, 0.02));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(box(0.12, h - 0.12, 0.12, M.steel, x * (w / 2 - 0.2), (h - 0.12) / 2, z * (d / 2 - 0.2), 0.02));
  g.add(box(w - 0.5, 0.06, 0.06, M.steel, 0, 0.22, -d / 2 + 0.2, 0.01));
  return g;
}
export function meter(name, w = 1.5) {
  const tex = canvasTex(256, 128, () => {}); let last;
  const g = group(box(w, w * 0.62, 0.3, M.graphite, 0, 0, 0, 0.05), screen(w * 0.86, w * 0.43, tex, 0, 0.02, 0.156));
  g.show = (v, col = '#ffb48f') => {
    if (v === last) return g; last = v;
    tex.redraw((c, W, H) => {
      c.fillStyle = '#0d1114'; c.fillRect(0, 0, W, H); c.textAlign = 'center';
      c.fillStyle = '#9fb0b8'; c.font = `500 24px ${DISPLAY}`; c.fillText(name, W / 2, 32);
      c.fillStyle = col; c.font = `600 ${v.length > 9 ? 36 : 48}px ${DISPLAY}`; c.fillText(v, W / 2, 92);
    }); return g;
  };
  return g.show('0');
}

/* Six-axis style arm with two-link reach. */
export class Arm {
  constructor(paintMat = M.orange, L1 = 2.1, L2 = 1.9) {
    this.L1 = L1; this.L2 = L2;
    this.g = group(cyl(0.62, 0.72, 0.28, M.graphite, 0, 0.14, 0));
    this.yaw = group(cyl(0.46, 0.5, 0.5, paintMat, 0, 0.5, 0), box(0.8, 0.7, 0.56, paintMat, 0, 0.95, 0, 0.1)); this.g.add(this.yaw);
    this.sh = at(group(), 0, 1.05, 0); this.yaw.add(this.sh);
    this.sh.add(rot(cyl(0.34, 0.34, 0.74, M.graphite), Math.PI / 2), box(0.36, L1, 0.34, paintMat, 0, L1 / 2, 0, 0.1), box(0.16, L1 * 0.7, 0.4, M.graphite, 0, L1 / 2, 0, 0.03));
    this.el = at(group(), 0, L1, 0); this.sh.add(this.el);
    this.el.add(rot(cyl(0.26, 0.26, 0.6, M.graphite), Math.PI / 2), box(0.28, L2, 0.26, paintMat, 0, L2 / 2, 0, 0.08), rot(cyl(0.2, 0.2, 0.44, M.graphite, 0, L2, 0), Math.PI / 2));
    this.wr = at(group(), 0, L2, 0); this.el.add(this.wr);
    this.tool = group(cyl(0.12, 0.14, 0.24, M.steel, 0, 0.14, 0), box(0.06, 0.26, 0.09, M.black, 0.1, 0.34, 0, 0.01), box(0.06, 0.26, 0.09, M.black, -0.1, 0.34, 0, 0.01)); this.wr.add(this.tool);
    this.cable = pipe([[0, 0.2, 0.26], [0.1, L1 * 0.6, 0.34], [0, L1, 0.28]], 0.035, M.rubber, 16); this.sh.add(this.cable);
    this.t = v3(1.5, 1.5, 0); this.cur = this.t.clone(); this.reach(this.t, 1);
  }
  /* local-space target */
  reach(p, dt = 0.016) {
    this.t.copy(p); this.cur.lerp(this.t, 1 - Math.exp(-5 * dt));
    const { x, y, z } = this.cur, { L1, L2 } = this;
    this.yaw.rotation.y = Math.atan2(-z, x);
    const h = y - 1.05, r = Math.hypot(x, z), d = clamp(Math.hypot(r, h), 0.4, L1 + L2 - 0.02);
    const a = Math.atan2(h, r) + Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const b = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
    this.sh.rotation.z = a - Math.PI / 2; this.el.rotation.z = b - Math.PI;
    this.wr.rotation.z = -Math.PI / 2 - (a + b - Math.PI) - 0; // tool hangs straight down
    return this;
  }
}

/* Upright glass graph with engraved grid and a motorised gantry probe. */
export class Graph {
  constructor(o = {}) {
    Object.assign(this, { w: 8, h: 4.8, xr: [-5, 5], yr: [-3, 3], xl: 'x', yl: 'y', base: 0.75, pi: false }, o);
    const { w, h, base } = this;
    this.g = new T.Group();
    this.tex = canvasTex(1280, Math.round(1280 * h / w), () => {});
    const slate = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: this.tex, transparent: true, roughness: 0.25, metalness: 0.1, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: 0.25 }));
    slate.position.set(0, base + h / 2, 0); slate.renderOrder = -1;
    const back = box(w + 0.1, h + 0.1, 0.07, M.darkglass, 0, base + h / 2, -0.05, 0.02);
    this.g.add(slate, back);
    const f = 0.16, top = base + h + f / 2;
    this.g.add(bake(group(
      box(w + f * 3, f, 0.34, M.white, 0, top, -0.02, 0.05), box(w + f * 3, f, 0.34, M.white, 0, base - f / 2, -0.02, 0.05),
      box(f, h + f, 0.34, M.white, -w / 2 - f, base + h / 2, -0.02, 0.05), box(f, h + f, 0.34, M.white, w / 2 + f, base + h / 2, -0.02, 0.05),
      box(0.3, base, 0.3, M.graphite, -w / 2 + 0.5, base / 2 - 0.05, -0.05, 0.03), box(0.3, base, 0.3, M.graphite, w / 2 - 0.5, base / 2 - 0.05, -0.05, 0.03),
      box(1, 0.12, 2, M.graphite, -w / 2 + 0.5, 0.06, 0, 0.04), box(1, 0.12, 2, M.graphite, w / 2 - 0.5, 0.06, 0, 0.04),
      box(w + 0.3, 0.07, 0.1, M.steel, 0, top + 0.12, 0.12, 0.01))));
    this.setRange(this.xr, this.yr);
  }
  X(x) { return ((x - this.xr[0]) / (this.xr[1] - this.xr[0]) - 0.5) * this.w; }
  Y(y) { return this.base + (y - this.yr[0]) / (this.yr[1] - this.yr[0]) * this.h; }
  iX(px) { return this.xr[0] + (px / this.w + 0.5) * (this.xr[1] - this.xr[0]); }
  in(y) { const m = (this.yr[1] - this.yr[0]) * 0.001; return y >= this.yr[0] - m && y <= this.yr[1] + m; }
  setRange(xr, yr) {
    this.xr = xr; this.yr = yr;
    this.tex.redraw((c, W, H) => {
      c.fillStyle = 'rgba(16,22,26,.95)'; c.fillRect(0, 0, W, H);
      const sx = W / (xr[1] - xr[0]), sy = H / (yr[1] - yr[0]), px = x => (x - xr[0]) * sx, py = y => H - (y - yr[0]) * sy;
      const nice = span => { const p = 10 ** Math.floor(Math.log10(span / 7)), m = span / 7 / p; return p * (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10); };
      const dx = this.pi ? Math.PI / 2 : nice(xr[1] - xr[0]), dy = nice(yr[1] - yr[0]);
      c.lineWidth = 1.5; c.strokeStyle = 'rgba(150,175,186,.2)'; c.beginPath();
      for (let x = Math.ceil(xr[0] / dx - 1e-6) * dx; x <= xr[1] + 1e-9; x += dx) { c.moveTo(px(x), 0); c.lineTo(px(x), H); }
      for (let y = Math.ceil(yr[0] / dy - 1e-6) * dy; y <= yr[1] + 1e-9; y += dy) { c.moveTo(0, py(y)); c.lineTo(W, py(y)); }
      c.stroke();
      const ax = clamp(px(0), 2, W - 2), ay = clamp(py(0), 2, H - 2);
      c.lineWidth = 3.5; c.strokeStyle = 'rgba(225,235,238,.75)'; c.beginPath(); c.moveTo(0, ay); c.lineTo(W, ay); c.moveTo(ax, 0); c.lineTo(ax, H); c.stroke();
      c.fillStyle = '#c9d5da'; c.font = `500 30px ${DISPLAY}`; c.textBaseline = 'top'; c.textAlign = 'center';
      const fmt = v => { const s = +v.toPrecision(6); return Math.abs(s) >= 1e4 ? s.toExponential(0).replace('e+', 'e') : String(s).replace('-', '−'); };
      const piF = k => { const a = Math.abs(k), s = k < 0 ? '−' : ''; return a === 0 ? '0' : a % 2 === 0 ? s + (a === 2 ? '' : a / 2) + 'π' : s + (a === 1 ? '' : a) + 'π/2'; };
      const ty = ay > H - 46 ? ay - 40 : ay + 9;
      for (let i = Math.ceil(xr[0] / dx - 1e-6); i * dx <= xr[1] + 1e-9; i++) { const X = px(i * dx); if (i && X > 30 && X < W - 60) c.fillText(this.pi ? piF(i) : fmt(i * dx), X, ty); }
      c.textBaseline = 'middle'; const left = ax < 90; c.textAlign = left ? 'left' : 'right';
      for (let i = Math.ceil(yr[0] / dy - 1e-6); i * dy <= yr[1] + 1e-9; i++) { const Y = py(i * dy); if (i && Y > 24 && Y < H - 24) c.fillText(fmt(i * dy), left ? ax + 10 : ax - 10, Y); }
      c.font = `600 38px ${DISPLAY}`; c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText(this.xl, W - 14, ay > 60 ? ay - 30 : ay + 30); c.textAlign = 'left'; c.fillText(this.yl, clamp(ax + 14, 8, W - 200), 28);
    });
  }
  curve(mat = glow(C.orange, 0.7), n = 240, r = 0.05, z = 0.1) {
    const cab = new Cable(n, r, mat); this.g.add(cab.mesh);
    cab.plot = (f, a = this.xr[0], b = this.xr[1]) => {
      const pts = []; let prev = null;
      for (let i = 0; i < n; i++) {
        const x = a + (b - a) * i / (n - 1), y = f(x), ok = Number.isFinite(y) && this.in(y);
        if (ok) { pts.push([this.X(x), this.Y(y), z]); }
        else { const e = prev && Number.isFinite(y) ? clamp(y, this.yr[0], this.yr[1]) : null; pts.push(e !== null && pts[i - 1] && Math.abs(y - e) < (this.yr[1] - this.yr[0]) ? [this.X(x), this.Y(e), z] : null); }
        prev = ok;
      }
      cab.set(pts); return cab;
    };
    cab.pts = list => cab.set(list.map(p => p && this.in(p[1]) ? [this.X(p[0]), this.Y(p[1]), z] : null));
    return cab;
  }
  dot(mat = glow(C.yellow, 0.6), r = 0.12, name) {
    const b = ball(r, mat); this.g.add(b); if (name) { b.tag = label(name, { size: 0.28 }); b.tag.position.set(0.1, 0.36, 0.1); b.add(b.tag); }
    b.to = (x, y, z = 0.14) => { b.visible = this.in(y) && x >= this.xr[0] - 1e-6 && x <= this.xr[1] + 1e-6; b.position.set(this.X(x), this.Y(y), z); return b; };
    return b;
  }
  gantry(mat = M.orange) {
    const car = group(box(0.5, 0.34, 0.42, mat, 0, this.base + this.h + 0.32, 0.12, 0.05)), top = this.base + this.h + 0.2;
    const stick = mesh(new T.CylinderGeometry(0.03, 0.03, 1, 10).translate(0, -0.5, 0), M.steel, 0, top, 0.3), tip = group(rot(cone(0.11, 0.26, M.steel), Math.PI / 2 * -1), rot(cyl(0.13, 0.13, 0.12, mat, 0, 0, 0.16), Math.PI / 2));
    car.add(stick, tip); this.g.add(car); let cx = 0, cy = 2;
    car.to = (x, y, dt = 1) => {
      cx = ease(cx, clamp(this.X(x), -this.w / 2, this.w / 2), 9, dt); cy = ease(cy, clamp(this.Y(y), this.base, this.base + this.h), 9, dt);
      car.position.x = cx; stick.scale.y = top - cy; tip.position.set(0, cy, 0.3); return car;
    };
    return car;
  }
}

/* Newt, the facility robot. */
export function robot(paintMat = M.orange) {
  const g = group(), body = group(), head = at(group(), 0, 1.28, 0);
  body.add(bake(group(
    box(0.78, 0.62, 0.66, M.white, 0, 0.72, 0, 0.16), box(0.8, 0.12, 0.68, paintMat, 0, 0.6, 0, 0.05), box(0.4, 0.22, 0.05, M.black, 0, 0.82, 0.33, 0.02),
    cyl(0.13, 0.16, 0.2, M.graphite, 0, 1.1, 0), box(0.62, 0.2, 0.7, M.graphite, 0, 0.34, 0, 0.06),
    box(0.44, 0.4, 0.14, M.shell, 0, 0.78, -0.38, 0.05))));
  const wheels = [];
  for (const s of [-1, 1]) {
    body.add(box(0.2, 0.3, 0.86, M.rubber, s * 0.42, 0.24, 0, 0.14));
    for (const z of [-0.27, 0, 0.27]) { const w = rot(cyl(0.11, 0.11, 0.23, M.steel, s * 0.43, 0.2, z, 12), 0, 0, Math.PI / 2); w.add(box(0.2, 0.03, 0.24, M.graphite)); wheels.push(w); body.add(w); }
    const a = at(group(ball(0.1, M.graphite), box(0.1, 0.36, 0.1, paintMat, 0, -0.2, 0, 0.03), at(group(box(0.08, 0.28, 0.08, M.white, 0, -0.13, 0, 0.02), box(0.03, 0.1, 0.06, M.black, 0.04, -0.3, 0), box(0.03, 0.1, 0.06, M.black, -0.04, -0.3, 0)), 0, -0.38, 0)), s * 0.47, 0.92, 0.02);
    a.children[2].rotation.x = -1.1; a.rotation.x = -0.2; g['arm' + (s > 0 ? 'R' : 'L')] = a; body.add(a);
  }
  const eyeMat = glow(0x8fe9ff, 2.2), eyes = [-1, 1].map(s => box(0.13, 0.17, 0.02, eyeMat, s * 0.16, 0.02, 0.292, 0.01));
  head.add(box(0.82, 0.54, 0.54, M.white, 0, 0, 0, 0.17), box(0.68, 0.38, 0.06, M.darkglass, 0, 0.01, 0.255, 0.03), ...eyes,
    rot(cyl(0.12, 0.12, 0.9, paintMat), 0, 0, Math.PI / 2), cyl(0.015, 0.015, 0.3, M.steel, 0.26, 0.4, -0.1), ball(0.05, glow(C.yellow, 1.5), 0.26, 0.56, -0.1));
  g.add(body, head);
  let blink = 2, wave = 0;
  g.wave = () => { wave = 1.6; };
  g.tick = (dt, t, speed = 0, look = 0) => {
    wheels.forEach(w => { w.rotation.x += speed * dt * 6; });
    body.position.y = Math.abs(Math.sin(t * 14)) * 0.012 * Math.min(1, speed); head.position.y = 1.28 + Math.sin(t * 2.1) * 0.015;
    head.rotation.y = ease(head.rotation.y, look, 5, dt); head.rotation.x = Math.sin(t * 0.7) * 0.05;
    blink -= dt; const b = blink < 0.12 ? 0.1 : 1; if (blink < 0) blink = 2 + Math.random() * 3; eyes.forEach(e => { e.scale.y = b; });
    if (wave > 0) wave -= dt; g.armR.rotation.x = wave > 0 ? -2.6 : ease(g.armR.rotation.x, -0.2, 6, dt); g.armR.rotation.z = wave > 0 ? 0.3 + Math.sin(t * 12) * 0.35 : 0;
  };
  return g;
}

/* number formatting shared by readouts and labels */
export function num(x, sf = 3) {
  if (!Number.isFinite(x)) return '—';
  if (Math.abs(x) < 1e-12) return '0';
  const a = Math.abs(x); let s;
  if (a >= 1e5 || a < 1e-3) { const [m, e] = x.toExponential(sf - 1).split('e'); s = m + '×10' + [...String(+e)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] || '⁻').join(''); }
  else s = a >= 10 ** sf ? String(Math.round(x)) : x.toPrecision(sf);
  return s.replace(/^-/, '−');
}
