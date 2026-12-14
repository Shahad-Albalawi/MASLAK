"use client";
// A floating miniature island for one country: soft daylight and shadows, its landmarks around the edge,
// locked places as pale clay, a slow orbit, and weather of its own (petals, snow or desert dust).
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CSS2DRenderer, CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { gsap } from "gsap";
import type { CountryWorld } from "@/lib/countryWorlds";
import { deco, landmark, rng } from "./builders";

const ISLAND_R = 10;

type Slot = { id: string; group: THREE.Group; label: HTMLDivElement; pos: THREE.Vector3; height: number };

export default function CountryDiorama({ world, unlocked, focus }: { world: CountryWorld; unlocked: number; focus: string | null }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ slots: Slot[]; controls: OrbitControls; camera: THREE.PerspectiveCamera; reveal: (i: number) => void } | null>(null);
  const shown = useRef(-1);
  // loaded only in the browser (dynamic, no SSR), so the check can run on first render
  const [failed] = useState(() => {
    const c = document.createElement("canvas");
    return !c.getContext("webgl2") && !c.getContext("webgl");
  });

  // ---- build the island once per country
  useEffect(() => {
    const el = host.current;
    if (!el || failed) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = rng([...world.code].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    const labels = new CSS2DRenderer();
    labels.domElement.style.position = "absolute";
    labels.domElement.style.inset = "0";
    labels.domElement.style.pointerEvents = "none";
    el.appendChild(labels.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 300);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.enablePan = false;
    controls.minDistance = 14; controls.maxDistance = 46; controls.maxPolarAngle = 1.32;
    controls.autoRotate = !reduce; controls.autoRotateSpeed = 0.5;
    controls.target.set(0, 1, 0);

    // light: warm sun with soft shadows + sky fill
    scene.add(new THREE.HemisphereLight(world.sky[0], world.side, 1.6));
    const sun = new THREE.DirectionalLight("#FFF1D6", 2.4);
    sun.position.set(14, 22, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 70 });
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    // the island: a grass/sand top on a tapered rock, floating over clouds
    const island = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(ISLAND_R, ISLAND_R, 0.7, 72), new THREE.MeshStandardMaterial({ color: world.ground, roughness: 1, flatShading: true }));
    top.position.y = -0.35; top.receiveShadow = true;
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(ISLAND_R * 0.99, ISLAND_R * 0.55, 4.2, 36, 3), new THREE.MeshStandardMaterial({ color: world.side, roughness: 1, flatShading: true }));
    const rp = rock.geometry.attributes.position;
    for (let i = 0; i < rp.count; i++) if (rp.getY(i) < 1.9) rp.setXYZ(i, rp.getX(i) * (0.92 + r() * 0.16), rp.getY(i), rp.getZ(i) * (0.92 + r() * 0.16));
    rock.geometry.computeVertexNormals();
    rock.position.y = -2.8;
    island.add(top, rock);
    scene.add(island);
    const clouds = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 1, transparent: true, opacity: 0.92 });
    for (let i = 0; i < 7; i++) {
      const c = new THREE.Group();
      for (let k = 0; k < 4; k++) {
        const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1 + r() * 0.9, 1), cloudMat);
        s.position.set(k * 1.2 - 1.8, r() * 0.5, r() * 0.8);
        c.add(s);
      }
      const a = (i / 7) * Math.PI * 2;
      c.position.set(Math.cos(a) * (ISLAND_R + 2.5), -4.5 - r() * 2.5, Math.sin(a) * (ISLAND_R + 2.5));
      clouds.add(c);
    }
    scene.add(clouds);

    // landmarks around the edge, scenery in between
    const n = world.places.length;
    const clay = new THREE.MeshStandardMaterial({ color: "#EEEAF4", roughness: 1, transparent: true, opacity: 0.55 });
    const slots: Slot[] = world.places.map((p, i) => {
      const a = (i / n) * Math.PI * 2 + 0.4;
      const pos = new THREE.Vector3(Math.cos(a) * 5.8, 0, Math.sin(a) * 5.8);
      const g = landmark(p.kind, r);
      g.position.copy(pos);
      g.lookAt(0, 0, 0); g.rotateY(Math.PI);
      g.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).userData.mat = (o as THREE.Mesh).material; });
      island.add(g);
      const height = new THREE.Box3().setFromObject(g).max.y;
      const label = document.createElement("div");
      label.className = "dio-label";
      const lo = new CSS2DObject(label);
      lo.position.set(pos.x, height + 0.7, pos.z);
      island.add(lo);
      return { id: p.id, group: g, label, pos, height };
    });
    for (let i = 0; i < 34; i++) {
      const a = r() * Math.PI * 2, d = 1.5 + r() * 7.8;
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (slots.some((s) => Math.hypot(s.pos.x - x, s.pos.z - z) < 2.6)) continue;
      const t = deco(world.deco, r);
      t.position.set(x, 0, z);
      t.traverse((o) => { o.castShadow = true; });
      island.add(t);
    }

    // weather
    let particles: THREE.Points | null = null;
    if (world.particles !== "none") {
      const N = 380, pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 12;
        pos.set([Math.cos(a) * d, r() * 14, Math.sin(a) * d], i * 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const color = world.particles === "petals" ? "#F7B6C8" : world.particles === "snow" ? "#FFFFFF" : "#E9C891";
      particles = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: world.particles === "dust" ? 0.08 : 0.16, transparent: true, opacity: world.particles === "dust" ? 0.55 : 0.9, depthWrite: false }));
      scene.add(particles);
    }

    const setLocked = (s: Slot, locked: boolean) => {
      s.group.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.material = locked ? clay : m.userData.mat; });
    };
    const reveal = (i: number) => {
      const s = slots[i];
      setLocked(s, false);
      if (reduce) return;
      gsap.fromTo(s.group.scale, { x: 0.05, y: 0.05, z: 0.05 }, { x: 1, y: 1, z: 1, duration: 1.1, ease: "expo.out" });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.8, 48), new THREE.MeshBasicMaterial({ color: world.accent, transparent: true, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(s.pos.x, 0.06, s.pos.z);
      island.add(ring);
      gsap.to(ring.scale, { x: 5, y: 5, duration: 1.4, ease: "expo.out" });
      gsap.to(ring.material, { opacity: 0, duration: 1.4, ease: "power2.out", onComplete: () => { island.remove(ring); ring.geometry.dispose(); } });
    };
    slots.forEach((s) => setLocked(s, true));

    // size, entrance and loop
    const size = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h); labels.setSize(w, h);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const rest = new THREE.Vector3(17, 13, 21).multiplyScalar(el.clientWidth < 640 ? 1.35 : 1);
    if (reduce) camera.position.copy(rest);
    else {
      camera.position.set(0, 46, 64);
      gsap.to(camera.position, { x: rest.x, y: rest.y, z: rest.z, duration: 2.8, ease: "expo.out" });
    }

    let raf = 0;
    const clock = new THREE.Clock();
    const loop = () => {
      const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
      if (!reduce) {
        island.position.y = Math.sin(t * 0.6) * 0.18;
        clouds.rotation.y = t * 0.02;
        if (particles) {
          const p = particles.geometry.attributes.position as THREE.BufferAttribute;
          const fall = world.particles === "dust" ? 0.15 : 0.9;
          for (let i = 0; i < p.count; i++) {
            let y = p.getY(i) - fall * (0.016 + dt * 0.4);
            if (y < -1) y = 14;
            p.setY(i, y);
            p.setX(i, p.getX(i) + Math.sin(t + i) * 0.004);
          }
          p.needsUpdate = true;
        }
      }
      controls.update();
      renderer.render(scene, camera);
      labels.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop();
    api.current = { slots, controls, camera, reveal };
    shown.current = -1;

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh || (o as THREE.Points).isPoints) m.geometry?.dispose(); });
      el.innerHTML = "";
      api.current = null;
    };
  }, [world, failed]);

  // ---- open places: the newly unlocked ones grow out of the ground
  useEffect(() => {
    const a = api.current;
    if (!a) return;
    const first = shown.current < 0;
    a.slots.forEach((s, i) => {
      const open = i < unlocked;
      const place = world.places[i];
      s.label.innerHTML = "";
      const name = document.createElement("span");
      name.textContent = place.name;
      s.label.appendChild(name);
      s.label.classList.toggle("dio-locked", !open);
      if (open && (first || i >= shown.current)) {
        if (first) a.slots[i].group.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.material = m.userData.mat; });
        else a.reveal(i);
      }
    });
    shown.current = unlocked;
  }, [unlocked, world]);

  // ---- fly to a chosen place
  useEffect(() => {
    const a = api.current;
    if (!a || !focus) return;
    const s = a.slots.find((x) => x.id === focus);
    if (!s) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    a.controls.autoRotate = false;
    const target = s.pos.clone().setY(s.height * 0.45);
    const out = s.pos.clone().normalize();
    const cam = target.clone().add(out.multiplyScalar(9)).setY(target.y + 5.5);
    gsap.to(a.controls.target, { x: target.x, y: target.y, z: target.z, duration: reduce ? 0 : 1.6, ease: "power3.inOut" });
    gsap.to(a.camera.position, { x: cam.x, y: cam.y, z: cam.z, duration: reduce ? 0 : 1.6, ease: "power3.inOut" });
  }, [focus]);

  return (
    <div className="absolute inset-0">
      <div ref={host} dir="ltr" className="absolute inset-0" aria-hidden="true" />
      {failed && <div className="absolute inset-0 grid place-items-center p-6 text-center text-[15px] text-white/80">جهازك لا يدعم العرض ثلاثي الأبعاد.</div>}
    </div>
  );
}
