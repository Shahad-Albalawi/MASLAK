// Low-poly landmarks and scenery for the country dioramas, built from primitives (no downloaded models).
// Every builder returns a group standing on y = 0, about 3.6 units across, facing +z.
import * as THREE from "three";
import type { PlaceKind, CountryWorld } from "@/lib/countryWorlds";

const mats = new Map<string, THREE.MeshStandardMaterial>();
export function mat(color: string, opts: { emissive?: string; opacity?: number } = {}) {
  const key = `${color}|${opts.emissive ?? ""}|${opts.opacity ?? 1}`;
  let m = mats.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.02, flatShading: true });
    if (opts.emissive) { m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = 0.6; }
    if (opts.opacity !== undefined && opts.opacity < 1) { m.transparent = true; m.opacity = opts.opacity; }
    mats.set(key, m);
  }
  return m;
}

function mesh(g: THREE.BufferGeometry, color: string, x = 0, y = 0, z = 0, o?: { emissive?: string; opacity?: number }) {
  const me = new THREE.Mesh(g, mat(color, o));
  me.position.set(x, y, z);
  me.castShadow = true; me.receiveShadow = true;
  return me;
}
const box = (w: number, h: number, d: number, c: string, x = 0, y = h / 2, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z);
const cyl = (rt: number, rb: number, h: number, c: string, x = 0, y = h / 2, z = 0, seg = 12) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z);
const cone = (r: number, h: number, c: string, x = 0, y = h / 2, z = 0, seg = 12) => mesh(new THREE.ConeGeometry(r, h, seg), c, x, y, z);
const sph = (r: number, c: string, x = 0, y = 0, z = 0, detail = 0) => mesh(new THREE.IcosahedronGeometry(r, detail), c, x, y, z);
const group = (...kids: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...kids); return g; };
const water = (w: number, d: number, x = 0, z = 0, c = "#4FA3D9") => { const m = box(w, 0.08, d, c, x, 0.04, z); m.castShadow = false; return m; };

/** A seeded random, so every visit builds the same island. */
export function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// ---------------------------------------------------------------- scenery
export function deco(kind: CountryWorld["deco"], r: () => number) {
  const s = 0.75 + r() * 0.5;
  let g: THREE.Group;
  if (kind === "palms") {
    const trunk = group(...[0, 1, 2, 3].map((i) => cyl(0.09, 0.11, 0.42, "#8A6236", Math.sin(i * 0.5) * 0.05 * i, 0.21 + i * 0.4)));
    const leaves = group(...[0, 1, 2, 3, 4].map((i) => {
      const l = box(0.95, 0.04, 0.22, "#3E8E4F", 0, 0, 0);
      l.rotation.set(0, (i / 5) * Math.PI * 2, -0.35);
      l.position.set(Math.cos((i / 5) * Math.PI * 2) * 0.4, 1.65, -Math.sin((i / 5) * Math.PI * 2) * 0.4);
      return l;
    }));
    g = group(trunk, leaves);
  } else if (kind === "cypress") {
    g = group(cyl(0.06, 0.08, 0.3, "#6B4A2B"), cone(0.26, 1.6, "#2F5A35", 0, 1.05, 0, 8));
  } else if (kind === "sakura") {
    g = group(cyl(0.08, 0.12, 0.8, "#6B4A3A"), sph(0.55, "#F6B8C9", 0, 1.1, 0, 1), sph(0.4, "#F9CAD7", 0.35, 0.95, 0.1, 1), sph(0.38, "#F3A7BC", -0.3, 1.0, -0.15, 1));
  } else if (kind === "pines") {
    g = group(cyl(0.07, 0.09, 0.3, "#5B4128"), cone(0.55, 0.8, "#2E5E3E", 0, 0.65, 0, 7), cone(0.42, 0.7, "#356B47", 0, 1.05, 0, 7), cone(0.26, 0.55, "#F4F7FA", 0, 1.42, 0, 7));
  } else {
    g = group(cyl(0.07, 0.1, 0.5, "#6B4A2B"), sph(0.45, "#4F8E4A", 0, 0.8, 0, 1));
  }
  g.scale.setScalar(s);
  g.rotation.y = r() * Math.PI * 2;
  return g;
}

// ---------------------------------------------------------------- landmarks
function kingdomTower() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.95, 0); shape.lineTo(0.95, 0); shape.lineTo(0.42, 4.7); shape.lineTo(-0.42, 4.7); shape.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-0.3, 3.15); hole.quadraticCurveTo(0, 5.05, 0.3, 3.15); hole.closePath();
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.7, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 });
  geo.translate(0, 0, -0.35);
  const tower = mesh(geo, "#9DB7D3");
  return group(box(2.6, 0.12, 1.8, "#D9C7A6"), tower, box(0.06, 0.06, 0.06, "#FFE2AA", 0, 3.55, 0.38));
}
function diriyah(r: () => number) {
  const g = new THREE.Group();
  [[-0.8, 0.9, 1.3], [0.5, 1.2, 1.1], [0.1, 0.7, -0.9], [-1.1, 0.6, -0.6]].forEach(([x, h, z]) => {
    const w = 0.8 + r() * 0.3;
    g.add(box(w, h, w, "#C48A52", x, h / 2, z));
    for (let i = -1; i <= 1; i++) g.add(box(0.14, 0.16, 0.14, "#B57D49", x + i * w * 0.35, h + 0.08, z + w / 2 - 0.07));
    g.add(box(0.18, 0.28, 0.02, "#6E4A2C", x, 0.14, z + w / 2 + 0.01));
  });
  return g;
}
function elephantRock() {
  const geo = new THREE.IcosahedronGeometry(1.25, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 1.45, Math.max(-0.2, p.getY(i)) * 1.05, p.getZ(i) * 0.95);
  geo.computeVertexNormals();
  const body = mesh(geo, "#B5653A", 0, 1.2, 0);
  const trunk = cyl(0.28, 0.42, 1.4, "#A85A33", 1.25, 0.7, 0);
  trunk.rotation.z = 0.15;
  return group(cyl(2, 2.2, 0.15, "#E2B97A"), body, trunk);
}
function fountain() {
  return group(cyl(1.4, 1.5, 0.2, "#D8D2C4"), mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.1, 24), "#4FA3D9", 0, 0.22, 0),
    cyl(0.07, 0.1, 4.2, "#F4F8FC", 0, 2.25, 0, 8), sph(0.4, "#E9F4FB", 0, 4.4, 0, 1), sph(0.25, "#F4FAFD", 0.2, 4.1, 0.1, 1));
}
function pyramids() {
  const p = (r: number, h: number, x: number, z: number) => { const c = cone(r, h, "#D9B577", x, h / 2, z, 4); c.rotation.y = Math.PI / 4; return c; };
  return group(p(1.25, 2.1, 0, -0.4), p(0.95, 1.6, 1.2, 0.8), p(0.6, 1.0, -1.2, 0.9));
}
function sphinx() {
  return group(box(2.2, 0.5, 1.2, "#D9C79A", 0, 0.25, 0), box(1.5, 0.55, 0.6, "#C9A26B", 0, 0.78, 0),
    box(0.7, 0.18, 0.18, "#C9A26B", 0.95, 0.6, 0.2), box(0.7, 0.18, 0.18, "#C9A26B", 0.95, 0.6, -0.2),
    box(0.45, 0.55, 0.5, "#C9A26B", 0.6, 1.3, 0), cone(0.35, 0.4, "#B8925C", 0.6, 1.72, 0, 4));
}
function karnak() {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) for (const z of [-0.5, 0.5]) g.add(cyl(0.17, 0.19, 1.7, "#D2B48C", -1.05 + i * 0.7, 0.85, z));
  g.add(box(2.6, 0.18, 1.4, "#C9A87C", 0, 1.78, 0), box(2.8, 0.1, 1.6, "#BFA077", 0, 0.05, 0));
  g.add(cyl(0.08, 0.16, 2.1, "#CFAE80", 1.6, 1.05, 0, 4), cone(0.1, 0.22, "#F2D7A0", 1.6, 2.2, 0, 4));
  return g;
}
function felucca() {
  const hull = mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.6, 10, 1, false, 0, Math.PI), "#8A5A33", 0, 0.32, 0);
  hull.rotation.z = Math.PI / 2; hull.rotation.y = Math.PI / 2;
  const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(0, 1.6); sail.lineTo(-1.0, 0.1); sail.closePath();
  const s = mesh(new THREE.ShapeGeometry(sail), "#F6F1E6", 0.1, 0.45, 0);
  (s.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  return group(water(3.4, 1.6, 0, 0, "#3A8FD6"), hull, cyl(0.03, 0.03, 1.7, "#5B3B22", 0.1, 1.2, 0, 6), s);
}
function colosseum() {
  const wall = mesh(new THREE.CylinderGeometry(1.5, 1.55, 1.2, 28, 1, true), "#D9C3A0", 0, 0.6, 0);
  (wall.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  const g = group(cyl(1.6, 1.6, 0.08, "#CDB590"), wall, mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.7, 24, 1, true), "#CBB089", 0, 0.35, 0));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    for (const y of [0.35, 0.8]) {
      const w = box(0.16, 0.24, 0.05, "#5E4A35", Math.cos(a) * 1.56, y, Math.sin(a) * 1.56);
      w.rotation.y = -a + Math.PI / 2; g.add(w);
    }
  }
  return g;
}
function pisa() {
  const t = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    t.add(cyl(0.48, 0.5, 0.52, "#F1ECE1", 0, 0.26 + i * 0.55, 0, 16));
    t.add(cyl(0.54, 0.54, 0.05, "#DCD4C3", 0, 0.53 + i * 0.55, 0, 16));
  }
  t.add(cyl(0.36, 0.4, 0.4, "#F1ECE1", 0, 3.5, 0, 16));
  t.rotation.z = 0.14;
  return group(box(2.4, 0.08, 2.4, "#7FB069", 0, 0.04, 0), t);
}
function venice(r: () => number) {
  const g = group(water(3.6, 1, 0, 0, "#3F93C9"));
  const colours = ["#E8A36B", "#E6C46A", "#D9715B", "#9CC3D9", "#E9D7B8"];
  [-1.2, -0.4, 0.4, 1.2].forEach((x, i) => {
    for (const z of [-0.95, 0.95]) {
      const h = 0.9 + r() * 0.8;
      g.add(box(0.7, h, 0.7, colours[(i + (z > 0 ? 2 : 0)) % colours.length], x, h / 2, z));
      g.add(box(0.74, 0.08, 0.74, "#B5532F", x, h + 0.04, z));
    }
  });
  const gondola = box(1.1, 0.08, 0.2, "#1E1E24", 0.2, 0.14, 0);
  return group(g, gondola, box(0.05, 0.25, 0.05, "#1E1E24", 0.75, 0.25, 0));
}
function cinqueTerre(r: () => number) {
  const g = new THREE.Group();
  const slope = box(3.2, 1.6, 2.2, "#8BAE68", 0, 0.8, -0.3);
  slope.rotation.x = -0.25; g.add(slope, water(3.4, 0.7, 0, 1.2, "#3A8FD6"));
  const colours = ["#F2B5A0", "#F6D982", "#9ED0E6", "#E98B6B", "#C9E3A3", "#F4C7D9"];
  for (let i = 0; i < 9; i++) {
    const x = -1.3 + (i % 5) * 0.65, row = Math.floor(i / 5);
    g.add(box(0.5, 0.6 + r() * 0.3, 0.45, colours[i % colours.length], x, 1.15 + row * 0.5, 0.25 - row * 0.6));
  }
  return g;
}
function fuji() {
  return group(cone(2.2, 3.1, "#5E7197", 0, 1.55, 0, 14), cone(0.95, 1.3, "#F7F9FC", 0, 2.45, 0, 14), sph(0.5, "#6F8B5E", 1.6, 0.25, 1.0, 1));
}
function torii() {
  return group(cyl(0.11, 0.13, 2.1, "#D9382F", -0.8, 1.05, 0, 10), cyl(0.11, 0.13, 2.1, "#D9382F", 0.8, 1.05, 0, 10),
    box(2.3, 0.18, 0.28, "#1E1E24", 0, 2.25, 0), box(2.1, 0.14, 0.22, "#D9382F", 0, 2.08, 0), box(1.9, 0.1, 0.16, "#D9382F", 0, 1.7, 0));
}
function pagoda() {
  const g = new THREE.Group();
  let y = 0;
  for (let i = 0; i < 5; i++) {
    const w = 1.2 - i * 0.17;
    g.add(box(w, 0.5, w, "#B8473A", 0, y + 0.25, 0));
    const roof = cone(w * 0.95 + 0.35, 0.32, "#3B3B46", 0, y + 0.62, 0, 4);
    roof.rotation.y = Math.PI / 4; g.add(roof);
    y += 0.72;
  }
  g.add(cyl(0.03, 0.03, 0.7, "#D9A441", 0, y + 0.3, 0, 6));
  return g;
}
function sakuraGarden(r: () => number) {
  const g = group(cyl(0.9, 0.9, 0.06, "#7FB4D9", 0.8, 0.03, 0.6));
  for (let i = 0; i < 3; i++) { const t = deco("sakura", r); t.scale.setScalar(1.3); t.position.set(-0.9 + i * 0.8, 0, -0.6 + (i % 2) * 0.4); g.add(t); }
  g.add(cyl(0.12, 0.16, 0.5, "#9A9AA2", -1.1, 0.25, 0.9, 6), box(0.36, 0.22, 0.36, "#8C8C94", -1.1, 0.6, 0.9));
  return g;
}
function matterhorn() {
  const m = cone(1.6, 3.6, "#7C8495", 0, 1.8, 0, 5);
  m.rotation.y = 0.4;
  const cap = cone(0.7, 1.4, "#F7F9FC", 0, 2.92, 0, 5);
  cap.rotation.y = 0.4;
  return group(m, cap);
}
function chalets() {
  const chalet = (x: number, z: number, s: number) => {
    const roof = cyl(0, 0.75, 0.55, "#F4F7FA", 0, 0.95, 0, 4);
    roof.rotation.y = Math.PI / 4; roof.scale.set(1.25, 1, 0.9);
    const g = group(box(1, 0.7, 0.8, "#8B5A33", 0, 0.35, 0), roof, box(0.22, 0.3, 0.02, "#F2E3C4", 0, 0.35, 0.41));
    g.position.set(x, 0, z); g.scale.setScalar(s); return g;
  };
  return group(chalet(-0.7, 0.2, 1), chalet(0.75, -0.3, 0.85), chalet(0.1, -1.1, 0.7));
}
function lakeJet() {
  return group(mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.08, 28), "#4E9BD6", 0, 0.04, 0), cyl(0.05, 0.09, 3.4, "#F4F8FC", 0, 1.75, 0, 8), sph(0.32, "#EAF4FB", 0, 3.5, 0, 1));
}
function mountainTrain() {
  const g = group(box(3.4, 0.06, 0.5, "#6B5B4A", 0, 0.03, 0));
  for (let i = 0; i < 3; i++) {
    g.add(box(0.9, 0.55, 0.5, "#D93B3B", -1.05 + i * 1.02, 0.36, 0));
    g.add(box(0.6, 0.18, 0.52, "#F2E9DA", -1.05 + i * 1.02, 0.46, 0));
  }
  return g;
}
function downtown(r: () => number) {
  const g = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const h = 0.6 + r() * 2.4, x = -1.1 + (i % 3) * 1.1, z = -0.9 + Math.floor(i / 3) * 0.9;
    g.add(box(0.7, h, 0.7, ["#B8C4D9", "#D9CBB3", "#9FB3C9"][i % 3], x, h / 2, z));
  }
  return g;
}
function park(r: () => number) {
  const g = group(cyl(1.6, 1.6, 0.06, "#7DB86A", 0, 0.03, 0), cyl(0.6, 0.6, 0.05, "#5FA6D9", 0.5, 0.07, 0.4));
  for (let i = 0; i < 4; i++) { const t = deco("trees", r); t.position.set(-1 + i * 0.6, 0, -0.8 + (i % 2) * 0.5); g.add(t); }
  return g;
}
function harbour() {
  return group(water(3.4, 1.6, 0, 0.4, "#3A8FD6"), box(2.6, 0.12, 0.4, "#8A6A48", 0, 0.12, -0.5),
    box(0.9, 0.25, 0.35, "#F2F2F2", -0.6, 0.2, 0.5), box(0.7, 0.22, 0.3, "#E35D4F", 0.8, 0.18, 0.7));
}

export function landmark(kind: PlaceKind, r: () => number): THREE.Group {
  switch (kind) {
    case "kingdomTower": return kingdomTower();
    case "diriyah": return diriyah(r);
    case "elephantRock": return elephantRock();
    case "fountain": return fountain();
    case "pyramids": return pyramids();
    case "sphinx": return sphinx();
    case "karnak": return karnak();
    case "felucca": return felucca();
    case "colosseum": return colosseum();
    case "pisa": return pisa();
    case "venice": return venice(r);
    case "cinqueTerre": return cinqueTerre(r);
    case "fuji": return fuji();
    case "torii": return torii();
    case "pagoda": return pagoda();
    case "sakuraGarden": return sakuraGarden(r);
    case "matterhorn": return matterhorn();
    case "chalets": return chalets();
    case "lakeJet": return lakeJet();
    case "mountainTrain": return mountainTrain();
    case "downtown": return downtown(r);
    case "park": return park(r);
    default: return harbour();
  }
}
