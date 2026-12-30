// Cảnh việc đầu xuân: cây đào treo lộc, bàn ông đồ, bàn gieo quẻ, bàn thầy bói, kệ và hoa đăng trên hồ.
import * as THREE from 'three';
import { M, box, cyl, signTexture } from './temple.js';
import { Monk } from './monk.js';
import { INTERACT, CIRCLES } from './shared/world.js';

export const CHU_FONT = '"Charm", "Lora", serif';
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s3 = new THREE.Vector3(), col = new THREE.Color();
const put = (mesh, i, x, y, z, s = 1, rx = 0, ry = 0, rz = 0) => mesh.setMatrixAt(i, m4.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), typeof s === 'number' ? s3.setScalar(s) : s3.set(...s)));

/** Tờ giấy đỏ viết chữ thư pháp */
export function chuTexture(text, { w = 256, h = 256, gold = true, vertical = false, diamond = false } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const draw = () => {
    g.fillStyle = '#b3221a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8b84a'; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18);
    g.save();
    if (diamond) { g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); g.scale(0.82, 0.82); g.translate(-w / 2, -h / 2); }
    g.fillStyle = gold ? '#ffe08a' : '#1a120c'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const words = vertical ? text.split(' ') : [text], step = (h - 30) / words.length;
    let size = Math.min(step * 0.86, h * 0.62);
    do { g.font = `700 ${size}px ${CHU_FONT}`; size -= 4; } while (size > 12 && words.some((x) => g.measureText(x).width > w - 34));
    words.forEach((x, i) => g.fillText(x, w / 2, 15 + step * (i + 0.5)));
    g.restore();
    tex.needsUpdate = true;
  };
  draw();
  document.fonts?.load(`700 60px "Charm"`, text).then(draw, () => {}); // phông tải xong thì vẽ lại
  return tex;
}

const paper = (text, w, h, opts) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: chuTexture(text, opts), roughness: 0.8, side: THREE.DoubleSide }));

function buildLocTree(root) {
  const g = new THREE.Group(), trunk = M('daotrunk', '#5a3d2e'), rnd = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(23);
  g.add(cyl(0.95, 0.75, 0.62, M('daopot', '#2f5f8a', { roughness: 0.35 }), 0, 0.31, 0, 20), cyl(0.86, 0.86, 0.05, M('soil', '#6b5038'), 0, 0.62, 0, 18));
  const tips = [];
  const branch = (from, dir, len, r, depth) => {
    const to = from.clone().addScaledVector(dir, len), b = cyl(r * 0.62, r, len, trunk, 0, 0, 0, 7);
    b.position.copy(from).lerp(to, 0.5);
    b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.add(b);
    if (!depth) { tips.push([from, to]); return; }
    tips.push([from.clone().lerp(to, 0.5), to]);
    const n = depth === 2 ? 5 : 3, a0 = rnd() * 6;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * Math.PI * 2;
      branch(to, new THREE.Vector3(Math.cos(a) * 0.85, 0.5 + rnd() * 0.45, Math.sin(a) * 0.85).normalize(), len * (0.6 + rnd() * 0.15), r * 0.6, depth - 1);
    }
  };
  branch(new THREE.Vector3(0, 0.6, 0), new THREE.Vector3(0.08, 1, 0.04).normalize(), 1.25, 0.15, 2);
  const N = 520, flowers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.085, 0), new THREE.MeshStandardMaterial({ roughness: 0.7, flatShading: true }), N);
  const hues = ['#f7a8bd', '#f28aa8', '#ffd0dc', '#e96a90'];
  for (let i = 0; i < N; i++) {
    const [a, b] = tips[Math.floor(rnd() * tips.length)], k = rnd();
    const j = () => (rnd() - 0.5) * 0.34;
    put(flowers, i, a.x + (b.x - a.x) * k + j(), a.y + (b.y - a.y) * k + j(), a.z + (b.z - a.z) * k + j(), 0.6 + rnd() * 0.9, rnd() * 3, rnd() * 3);
    flowers.setColorAt(i, col.set(hues[Math.floor(rnd() * 4)]));
  }
  flowers.castShadow = true;
  // bao lộc đỏ treo đầu cành
  const ends = tips.slice(-15), bags = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.27, 0.02), M('locbag', '#d3281c', { emissive: '#7a1008', emissiveIntensity: 0.5 }), ends.length);
  const seals = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), M('locseal', '#ffd45e', { metalness: 0.3, roughness: 0.4 }), ends.length);
  const at = ends.map(([, b]) => ({ x: b.x, y: b.y - 0.26, z: b.z, ry: rnd() * 3 }));
  g.add(flowers, bags, seals);
  // cánh hoa rơi
  const petals = new THREE.InstancedMesh(new THREE.CircleGeometry(0.05, 6), new THREE.MeshBasicMaterial({ color: '#f9b3c6', side: THREE.DoubleSide }), 26);
  petals.frustumCulled = false;
  const fall = Array.from({ length: 26 }, () => ({ a: rnd() * 6.28, r: rnd() * 1.8, t: rnd() * 6, w: rnd() * 6 }));
  g.add(petals);
  g.position.set(INTERACT.loc.x, 0, INTERACT.loc.z);
  root.add(g);
  let shake = 0;
  return {
    object: g,
    shake() { shake = 1; },
    update(dt, t) {
      shake = Math.max(0, shake - dt * 0.7);
      at.forEach((b, i) => {
        const w = Math.sin(t * 1.6 + i) * (0.12 + shake * 0.6);
        put(bags, i, b.x, b.y, b.z, 1, 0, b.ry, w);
        put(seals, i, b.x, b.y, b.z, 1, Math.PI / 2, 0, 0);
      });
      bags.instanceMatrix.needsUpdate = seals.instanceMatrix.needsUpdate = true;
      fall.forEach((p, i) => {
        p.t += dt * (1 + shake * 3);
        const k = (p.t % 6) / 6, sway = Math.sin(p.t * 2 + p.w) * 0.25;
        put(petals, i, Math.cos(p.a) * p.r + sway, 2.7 * (1 - k) + 0.04, Math.sin(p.a) * p.r + k * 0.8, 1, p.t * 2, p.w, p.t);
      });
      petals.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Bàn thấp phủ khăn, quay mặt về phía nam */
function desk(cloth, w = 1.9) {
  const g = new THREE.Group();
  g.add(box(w, 0.09, 0.85, M('deskwood', '#6b3d22', { roughness: 0.6 }), 0, 0.62, 0.35), box(w - 0.1, 0.56, 0.7, M('cloth' + cloth, cloth, { roughness: 0.95 }), 0, 0.3, 0.35));
  g.add(box(w - 0.1, 0.05, 0.72, M('locseal', '#ffd45e', { metalness: 0.3, roughness: 0.4 }), 0, 0.52, 0.352));
  return g;
}
/** Hai cọc và một xà treo tranh chữ phía sau bàn */
function rack(g, w = 2.5, h = 2.15) {
  const wood = M('rackwood', '#6b4426', { roughness: 0.8 });
  for (const sx of [-1, 1]) g.add(cyl(0.05, 0.06, h, wood, sx * w / 2, h / 2, -0.85, 8));
  g.add(cyl(0.04, 0.04, w + 0.3, wood, 0, h, -0.85, 8).rotateZ(Math.PI / 2));
}
function person(g, name, sub, look) {
  const m = new Monk({ name, look, sub });
  m.root.position.set(0, 0, -0.42);
  g.add(m.root);
  return m;
}
const flat = (mesh, x, y, z, ry = 0) => { mesh.rotation.set(-Math.PI / 2, 0, ry); mesh.position.set(x, y, z); return mesh; };

function buildOngDo(root) {
  const g = desk('#9b2d1d', 2.1);
  rack(g);
  ['Phúc', 'Lộc', 'Thọ'].forEach((c, i) => { const p = paper(c, 0.6, 0.6, { diamond: true }); p.rotation.z = Math.PI / 4; p.position.set((i - 1) * 0.86, 1.68, -0.8); g.add(p); });
  g.add(flat(paper('Xuân', 0.55, 0.55), 0.1, 0.675, 0.36), flat(paper('An', 0.42, 0.42), -0.62, 0.675, 0.42, 0.2));
  g.add(cyl(0.11, 0.12, 0.05, M('ink', '#1c1a1c', { roughness: 0.3 }), 0.68, 0.69, 0.4, 14)); // nghiên mực
  const pot = cyl(0.07, 0.06, 0.17, M('daopot', '#2f5f8a', { roughness: 0.35 }), 0.85, 0.75, 0.15, 12);
  g.add(pot);
  for (const a of [-0.2, 0.05, 0.25]) { const b = cyl(0.012, 0.012, 0.34, M('broomhandle', '#a77b45', { roughness: 0.7 }), 0.85 + a * 0.2, 0.92, 0.15, 6); b.rotation.z = -a; g.add(b); }
  return { g, npc: person(g, 'Ông đồ', 'Xin chữ đầu xuân', { g: 'nam', style: 'aodai', color: '#2a2a30', pants: '#efe9dc', acc: ['khan'] }) };
}

function baguaTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); x.translate(128, 128);
  x.fillStyle = '#f3dfae'; x.beginPath(); x.arc(0, 0, 126, 0, 7); x.fill();
  x.lineWidth = 6; x.strokeStyle = '#7a1c12'; x.stroke();
  x.fillStyle = '#7a1c12';
  ['111', '110', '101', '100', '000', '001', '010', '011'].forEach((bits, i) => {
    x.save(); x.rotate((i / 8) * Math.PI * 2);
    [...bits].forEach((b, k) => { const y = -66 - k * 15; if (b === '1') x.fillRect(-24, y, 48, 9); else { x.fillRect(-24, y, 20, 9); x.fillRect(4, y, 20, 9); } });
    x.restore();
  });
  x.fillStyle = '#fff8e6'; x.beginPath(); x.arc(0, 0, 46, 0, 7); x.fill();
  x.fillStyle = '#1a120c'; x.beginPath(); x.arc(0, 0, 46, Math.PI / 2, Math.PI * 1.5); x.arc(0, -23, 23, -Math.PI / 2, Math.PI / 2); x.arc(0, 23, 23, -Math.PI / 2, Math.PI / 2, true); x.fill();
  x.beginPath(); x.arc(0, 23, 7, 0, 7); x.fill();
  x.fillStyle = '#fff8e6'; x.beginPath(); x.arc(0, -23, 7, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function buildQue(root) {
  const g = desk('#c98a1e', 1.6), gold = M('locseal', '#ffd45e', { metalness: 0.3, roughness: 0.4 });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), new THREE.MeshStandardMaterial({ map: baguaTexture(), roughness: 0.7, side: THREE.DoubleSide }));
  rack(g, 1.7, 2.3); disc.position.set(0, 1.55, -0.8); g.add(disc);
  g.add(cyl(0.3, 0.22, 0.07, M('plate', '#3a2a1e', { roughness: 0.4 }), 0, 0.7, 0.4, 24)); // đĩa gieo
  for (const [x, z, r] of [[-0.09, 0.36, 0.2], [0.08, 0.34, -0.3], [0.01, 0.5, 0.1]]) { const c = cyl(0.075, 0.075, 0.016, gold, x, 0.745, z, 18); c.rotation.x = r; g.add(c); }
  const tube = cyl(0.11, 0.1, 0.34, M('broomhandle', '#a77b45', { roughness: 0.7 }), 0.55, 0.84, 0.25, 14); g.add(tube);
  for (let i = 0; i < 7; i++) g.add(cyl(0.01, 0.01, 0.36, M('stickred', '#b3261e'), 0.55 + Math.cos(i) * 0.06, 1.0, 0.25 + Math.sin(i) * 0.06, 5));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.21), new THREE.MeshStandardMaterial({ map: signTexture('GIEO QUẺ'), roughness: 0.6 }));
  sign.position.set(0, 0.3, 0.71); g.add(sign);
  return { g };
}

function buildThayBoi(root) {
  const g = desk('#4b2f73', 1.9), gold = M('locseal', '#ffd45e', { metalness: 0.3, roughness: 0.4 });
  rack(g, 2.1, 2.15);
  [['Tâm sáng', -0.72], ['Vận thông', 0.72]].forEach(([t, x]) => { const p = paper(t, 0.42, 1.25, { w: 128, h: 384, vertical: true }); p.position.set(x, 1.45, -0.8); g.add(p); });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), M('crystal', '#a9c8ff', { roughness: 0.08, metalness: 0.1, emissive: '#5a6fd0', emissiveIntensity: 0.55 }));
  ball.position.set(0, 0.9, 0.38); ball.castShadow = true;
  g.add(ball, cyl(0.11, 0.15, 0.08, gold, 0, 0.71, 0.38, 16));
  for (let i = 0; i < 3; i++) { const c = box(0.17, 0.012, 0.26, M('card' + i, ['#f7ecd2', '#f0d8a4', '#e9c482'][i]), -0.6 + i * 0.13, 0.675 + i * 0.006, 0.42); c.rotation.y = 0.3 - i * 0.25; g.add(c); }
  const candle = cyl(0.045, 0.045, 0.2, M('candle', '#c4281c'), 0.66, 0.77, 0.3, 10); g.add(candle);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 8), new THREE.MeshBasicMaterial({ color: '#ffc04a' })); flame.position.set(0.66, 0.93, 0.3); g.add(flame);
  return { g, ball, npc: person(g, 'Thầy bói', 'Bói vui đầu xuân', { g: 'nam', style: 'trang', color: '#6b4c9a', pants: '#2a2a30', acc: ['non', 'quat'] }) };
}

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,190,90,.95)'); r.addColorStop(1, 'rgba(255,150,40,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** Hoa đăng nổi trên hồ: bấm vào để đọc điều ước */
class Lanterns {
  constructor(root, max = 32) {
    const petal = new THREE.ConeGeometry(0.5, 0.42, 8, 1, true); petal.rotateX(Math.PI); // loe lên như bông sen
    this.outer = new THREE.InstancedMesh(petal, new THREE.MeshStandardMaterial({ color: '#ff7a2e', emissive: '#ff5a1a', emissiveIntensity: 0.75, side: THREE.DoubleSide, flatShading: true }), max);
    this.core = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffe28a' }), max);
    this.hit = new THREE.InstancedMesh(new THREE.SphereGeometry(0.62, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), max); // vùng bấm rộng cho ngón tay
    this.glow = new THREE.InstancedMesh(new THREE.CircleGeometry(1.15, 24), new THREE.MeshBasicMaterial({ map: glowTexture(), color: '#ff9a40', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }), max); // ánh nến loang trên mặt nước
    this.list = [];
    for (const m of this.all = [this.outer, this.core, this.hit, this.glow]) { m.count = 0; m.frustumCulled = false; root.add(m); }
  }
  setAll(l) { this.list = l.map((r) => this._row(r)); this._sync(); }
  add(r) { this.list = this.list.filter((o) => o.id !== r[0]); this.list.push(this._row(r, 0)); this._sync(); }
  _row([id, x, z, name, wish], age = 9) { return { id, x, z, name, wish, age }; }
  _sync() { for (const m of this.all) m.count = this.list.length; this.dirty = true; }
  pick(ray) { const h = ray.intersectObject(this.hit, false)[0]; return h ? this.list[h.instanceId] : null; }
  update(dt, t) {
    if (!this.list.length && !this.dirty) return;
    this.dirty = false;
    this.list.forEach((l, i) => {
      l.age += dt;
      // đèn mới trôi từ bờ ra chỗ của nó
      const k = 1 - Math.pow(1 - Math.min(1, l.age / 5), 3), x = -4.2 + (l.x + 4.2) * k + Math.sin(t * 0.3 + l.id) * 0.18, z = 31.5 + (l.z - 31.5) * k + Math.cos(t * 0.26 + l.id * 2) * 0.18;
      const y = 0.32 + Math.sin(t * 1.3 + l.id) * 0.025;
      put(this.outer, i, x, y, z, 1, 0, l.id, 0); put(this.core, i, x, y + 0.1, z); put(this.glow, i, x, 0.15, z, 1 + Math.sin(t * 3 + l.id) * 0.06, -Math.PI / 2); put(this.hit, i, x, y + 0.1, z);
    });
    for (const m of this.all) { m.instanceMatrix.needsUpdate = true; }
    this.hit.boundingSphere = null; // đèn trôi: tính lại vùng bấm khi cần
  }
}

function buildStand(root) {
  const c = CIRCLES.find((o) => o.kind === 'lanternstand'), g = new THREE.Group(), wood = M('rackwood', '#6b4426', { roughness: 0.8 });
  g.add(box(0.6, 0.06, 0.9, wood, 0, 0.62, 0));
  for (const x of [-0.22, 0.22]) for (const z of [-0.36, 0.36]) g.add(box(0.06, 0.6, 0.06, wood, x, 0.3, z));
  const pet = M('denpetal', '#ff7a2e', { emissive: '#ff5a1a', emissiveIntensity: 0.6, side: THREE.DoubleSide, flatShading: true }), core = new THREE.MeshBasicMaterial({ color: '#ffe28a' });
  for (const z of [-0.25, 0.2]) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.17, 8, 1, true), pet), k = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), core); p.rotation.x = Math.PI; p.position.set(0, 0.74, z); k.position.set(0, 0.76, z); g.add(p, k); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.18), new THREE.MeshStandardMaterial({ map: signTexture('HOA ĐĂNG'), roughness: 0.6, side: THREE.DoubleSide }));
  sign.position.set(0, 1.3, 0); g.add(sign, box(0.05, 0.75, 0.05, wood, 0, 0.95, -0.02));
  g.position.set(c.x, 0, c.z); root.add(g);
  return g;
}

export function buildTet(root) {
  const tree = buildLocTree(root), lanterns = new Lanterns(root), stand = buildStand(root);
  const ongdo = buildOngDo(root), que = buildQue(root), boi = buildThayBoi(root);
  for (const [k, s] of [['chu', ongdo], ['que', que], ['boi', boi]]) { s.g.position.set(INTERACT[k].x, 0, INTERACT[k].z); root.add(s.g); }
  const npcs = [
    { kind: 'chu', m: ongdo.npc, says: ['Xin chữ đầu xuân không con?', 'Chữ này hợp với con lắm.', 'Mực vừa mài xong đây.'], next: 0, i: 0 },
    { kind: 'boi', m: boi.npc, says: ['Lại đây thầy xem cho một quẻ.', 'Thầy thấy có lộc quanh đây.', 'Tuổi gì nói thầy nghe nào.'], next: 0, i: 0 },
  ];
  return {
    interactables: [{ kind: 'loc', object: tree.object }, { kind: 'chu', object: ongdo.g }, { kind: 'que', object: que.g }, { kind: 'boi', object: boi.g }, { kind: 'den', object: stand }],
    tree, lanterns, npcs,
    update(dt, t, player) {
      tree.update(dt, t); lanterns.update(dt, t);
      boi.ball.material.emissiveIntensity = 0.55 + Math.sin(t * 2) * 0.25;
      for (const n of npcs) {
        n.m.animate(dt, 0);
        // chào khi có người lại gần, không nói liên tục
        if (t > n.next && Math.hypot(player.x - INTERACT[n.kind].x, player.z - INTERACT[n.kind].z) < 6) { n.m.say(n.says[n.i++ % n.says.length]); n.next = t + 28; }
      }
    },
  };
}
