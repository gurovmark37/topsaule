import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

export interface Dims { l: number; w: number; h: number; q: number }
const MAX = 64;
const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The most compact stack for q cartons of this shape. */
function pack({ l, w, h, q }: Dims) {
  let best = [q, 1, 1], score = Infinity;
  for (let nx = 1; nx <= q; nx++) for (let ny = 1; ny <= Math.ceil(q / nx); ny++) {
    const nz = Math.ceil(q / (nx * ny)), s = Math.max(nx * l, ny * h * 1.1, nz * w) + 0.12 * (nx * l + ny * h + nz * w) + (nx * ny * nz - q) * 0.02 * l;
    if (s < score) { score = s; best = [nx, ny, nz]; }
  }
  return best as [number, number, number];
}

/** Cardboard: fibres, a seam and a shipping label, drawn once. */
function cardboard(label: boolean) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d')!;
  x.fillStyle = '#b98a58'; x.fillRect(0, 0, 512, 512);
  let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${r() > 0.5 ? '255,226,180' : '70,42,18'},${r() * 0.07})`; x.fillRect(r() * 512, r() * 512, 20 + r() * 90, 1 + r() * 1.6); }
  if (label) {
    x.fillStyle = '#eceeee'; x.fillRect(300, 270, 160, 150); x.fillStyle = '#12181f'; x.font = '700 21px "Roboto Flex Variable", sans-serif'; x.fillText('TOP SAULE', 316, 304); x.fillRect(316, 318, 90, 5); x.fillRect(316, 330, 62, 5);
    for (let i = 0, p = 316; p < 440; i++) { const w = 2 + r() * 6; if (i % 2 === 0) x.fillRect(p, 350, w, 52); p += w; }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function Stack({ dims, labels }: { dims: Dims; labels: React.RefObject<HTMLElement | null>[] }) {
  const boxes = useRef<THREE.InstancedMesh>(null), tapes = useRef<THREE.InstancedMesh>(null), spin = useRef<THREE.Group>(null);
  const lines = useRef<THREE.LineSegments>(null);
  const { gl, size } = useThree();
  const st = useMemo(() => ({ l: 60, w: 40, h: 40, k: 0.02, n: 0, yaw: -0.62, vy: 0, drag: false, x: 0, t: 0, m: new THREE.Matrix4(), p: new THREE.Vector3(), s: new THREE.Vector3(), id: new THREE.Quaternion(), v: new THREE.Vector3(), drop: new Float32Array(MAX).fill(0) }), []);
  const mats = useMemo(() => {
    const plain = new THREE.MeshStandardMaterial({ map: cardboard(false), roughness: 0.82 }), lab = new THREE.MeshStandardMaterial({ map: cardboard(true), roughness: 0.82 });
    return [lab, plain, plain, plain, lab, plain];
  }, []);
  const lineGeo = useMemo(() => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(18 * 3), 3)), []);

  useEffect(() => {
    const el = gl.domElement.parentElement!.parentElement!;
    const down = (e: PointerEvent) => { st.drag = true; st.x = e.clientX; };
    const move = (e: PointerEvent) => { if (!st.drag) return; const d = e.clientX - st.x; st.x = e.clientX; st.yaw += d * 0.008; st.vy = d * 0.008; };
    const up = () => { st.drag = false; };
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  }, [gl, st]);

  useFrame(({ camera }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05), e = calm ? 1 : 1 - Math.exp(-dt * 8), B = boxes.current, T = tapes.current, G = spin.current;
    if (!B || !T || !G || !lines.current) return;
    st.l += (Math.max(dims.l, 1) - st.l) * e; st.w += (Math.max(dims.w, 1) - st.w) * e; st.h += (Math.max(dims.h, 1) - st.h) * e; st.t += dt;
    const q = Math.min(dims.q, MAX), [nx, ny, nz] = pack({ ...dims, l: Math.max(dims.l, 1), w: Math.max(dims.w, 1), h: Math.max(dims.h, 1), q });
    const tall = size.width < size.height * 1.05;
    // small parcels stay visibly smaller than big ones, everything stays in frame
    const wide = Math.hypot(nx * st.l, nz * st.w), extent = Math.max(wide * (tall ? 1.12 : 0.86), ny * st.h * 1.12), k = (3.05 * Math.pow(Math.min(1, extent / 190), 0.32)) / extent;
    st.k += (k - st.k) * e;
    const L = st.l * st.k, W = st.w * st.k, H = st.h * st.k, gap = 0.012, X = (nx * L) / 2, Z = (nz * W) / 2;
    if (!st.drag) { st.vy *= Math.exp(-dt * 3); st.yaw += st.vy; }
    G.rotation.y = st.yaw + (calm ? 0 : Math.sin(st.t * 0.35) * 0.09);
    G.position.y += (-Math.min(1.25, (ny * H) / 2 + 0.06) - G.position.y) * e;
    for (let i = 0; i < MAX; i++) {
      const want = i < q ? 1 : 0; st.drop[i] += (want - st.drop[i]) * (calm ? 1 : 1 - Math.exp(-dt * (want ? 7 : 14)));
      const a = st.drop[i], iy = Math.floor(i / (nx * nz)), j = i % (nx * nz), ix = j % nx, iz = nz - 1 - Math.floor(j / nx);
      st.p.set(-X + (ix + 0.5) * L, (iy + 0.5) * H + (1 - a) * 1.6, -Z + (iz + 0.5) * W);
      st.s.set(Math.max(L - gap, 0.001), Math.max(H - gap * 0.4, 0.001), Math.max(W - gap, 0.001)).multiplyScalar(a < 0.02 ? 0.0001 : Math.min(1, 0.4 + a * 0.6));
      B.setMatrixAt(i, st.m.compose(st.p, st.id, st.s));
      st.p.y += 0.0015; const tw = Math.min(0.085, W * 0.16); st.s.set(st.s.x + 0.004, st.s.y + 0.004, a < 0.02 ? 0.0001 : tw);
      T.setMatrixAt(i, st.m.compose(st.p, st.id, st.s));
    }
    B.instanceMatrix.needsUpdate = T.instanceMatrix.needsUpdate = true;

    // measuring lines on the front carton: length, width, height
    const o = 0.11, x0 = -X, x1 = -X + L, z1 = Z, tick = 0.05, y = 0.004, a = lineGeo.attributes.position as THREE.BufferAttribute;
    const zf = z1 + o, xr = X + o, z0 = Z - W;
    [[x0, y, zf, x1, y, zf], [x0, y, zf - tick, x0, y, zf + tick], [x1, y, zf - tick, x1, y, zf + tick], [xr, y, z0, xr, y, z1], [xr - tick, y, z0, xr + tick, y, z0], [xr - tick, y, z1, xr + tick, y, z1], [x0 - o, 0, z1, x0 - o, H, z1], [x0 - o - tick, 0, z1, x0 - o + tick, 0, z1], [x0 - o - tick, H, z1, x0 - o + tick, H, z1]]
      .forEach((r, i) => { a.setXYZ(i * 2, r[0], r[1], r[2]); a.setXYZ(i * 2 + 1, r[3], r[4], r[5]); });
    a.needsUpdate = true;
    G.updateMatrixWorld();
    [[(x0 + x1) / 2, 0, zf + 0.13], [xr + 0.16, 0, (z0 + z1) / 2], [x0 - o - 0.12, H / 2, z1]].forEach((p, i) => {
      const el = labels[i].current; if (!el) return;
      st.v.set(p[0], p[1], p[2]).applyMatrix4(G.matrixWorld).project(camera);
      el.style.transform = `translate(-50%, -50%) translate(${((st.v.x * 0.5 + 0.5) * size.width).toFixed(1)}px, ${((-st.v.y * 0.5 + 0.5) * size.height).toFixed(1)}px)`;
    });
  });

  return (
    <group ref={spin}>
      <instancedMesh ref={boxes} args={[undefined, undefined, MAX]} material={mats} castShadow receiveShadow frustumCulled={false}><boxGeometry /></instancedMesh>
      <instancedMesh ref={tapes} args={[undefined, undefined, MAX]} frustumCulled={false}><boxGeometry /><meshStandardMaterial color="#2bbfab" roughness={0.42} /></instancedMesh>
      <lineSegments ref={lines} geometry={lineGeo} frustumCulled={false}><lineBasicMaterial color="#ffc48a" toneMapped={false} /></lineSegments>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.004} receiveShadow><planeGeometry args={[14, 14]} /><shadowMaterial opacity={0.55} /></mesh>
    </group>
  );
}

export default function BoxLab({ dims, labels }: { dims: Dims; labels: React.RefObject<HTMLElement | null>[] }) {
  const host = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(true);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '80px' }); io.observe(host.current!); return () => io.disconnect(); }, []);
  return (
    <div ref={host} className="absolute inset-0">
      <Canvas shadows frameloop={on ? 'always' : 'never'} dpr={[1, 1.75]} gl={{ alpha: true, antialias: true, toneMappingExposure: 1.1 }} camera={{ fov: 30, position: [0, 2.15, 6.6] }} onCreated={({ camera }) => camera.lookAt(0, 0.02, 0)}>
        <ambientLight color="#8fb6d8" intensity={0.55} />
        <directionalLight color="#ffd2a1" intensity={3.4} position={[4.5, 5.5, 3.2]} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-radius={6} shadow-bias={-0.0006} />
        <directionalLight color="#cfe2ff" intensity={1.15} position={[-2.5, 1.6, 6]} />
        <directionalLight color="#3fd9c3" intensity={1.5} position={[-5, 2.4, -3]} />
        <Stack dims={dims} labels={labels} />
      </Canvas>
    </div>
  );
}
