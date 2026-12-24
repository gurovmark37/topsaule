import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import cardUrl from '../assets/box/card.webp';
import cardNormalUrl from '../assets/box/card-n.webp';
import alaUrl from '../assets/box/label-ala.webp';
import mowUrl from '../assets/box/label-mow.webp';
import marksUrl from '../assets/box/marks.webp';
import tapeUrl from '../assets/box/tape.webp';
import type { RouteKey } from '../config';

export interface Dims { l: number; w: number; h: number; q: number }
const MAX = 64;
const phone = typeof window !== 'undefined' && window.innerWidth < 900;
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

/** A carton with softened edges that can take any proportions without stretching its surface. */
class CartonGeometry extends THREE.BufferGeometry {
  private side: Float32Array;
  private face: Uint8Array;
  constructor() {
    super();
    const g = new RoundedBoxGeometry(1, 1, 1, 2, 0.1).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, c = p.count;
    this.side = new Float32Array(c * 3); this.face = new Uint8Array(c);
    for (let i = 0; i < c * 3; i++) this.side[i] = Math.sign((p.array as Float32Array)[i]) || 1;
    for (let i = 0; i < c; i += 3) { // which wall the triangle belongs to decides how the board is laid on it
      const x = Math.abs(n.getX(i) + n.getX(i + 1) + n.getX(i + 2)), y = Math.abs(n.getY(i) + n.getY(i + 1) + n.getY(i + 2)), z = Math.abs(n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2));
      this.face.fill(x >= y && x >= z ? 0 : y >= z ? 1 : 2, i, i + 3);
    }
    this.setAttribute('position', new THREE.BufferAttribute(new Float32Array(c * 3), 3)); this.setAttribute('normal', n.clone()); this.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(c * 2), 2));
  }
  /** sizes and edge radius in scene units, `unit` = one centimetre */
  shape(l: number, h: number, w: number, r: number, unit: number) {
    const p = this.attributes.position as THREE.BufferAttribute, n = this.attributes.normal, uv = this.attributes.uv as THREE.BufferAttribute, tile = 62 * unit;
    for (let i = 0; i < p.count; i++) {
      const x = this.side[i * 3] * (l / 2 - r) + n.getX(i) * r, y = this.side[i * 3 + 1] * (h / 2 - r) + n.getY(i) * r, z = this.side[i * 3 + 2] * (w / 2 - r) + n.getZ(i) * r;
      p.setXYZ(i, x, y, z);
      const f = this.face[i]; uv.setXY(i, (f === 0 ? z : x) / tile + f * 0.37, (f === 1 ? z : y) / tile + f * 0.21);
    }
    p.needsUpdate = uv.needsUpdate = true;
  }
}
/** Flat pieces glued to the carton. */
class Decals extends THREE.BufferGeometry {
  constructor(private quads: number) {
    super();
    this.setAttribute('position', new THREE.BufferAttribute(new Float32Array(quads * 12), 3)); this.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(quads * 12), 3)); this.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(quads * 8), 2));
    const ix: number[] = []; for (let q = 0; q < quads; q++) ix.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3); this.setIndex(ix);
  }
  /** centre, half-vector to the right, half-vector up, uv window */
  quad(q: number, c: number[], a: number[], b: number[], u0 = 0, u1 = 1) {
    const p = this.attributes.position as THREE.BufferAttribute, n = this.attributes.normal as THREE.BufferAttribute, uv = this.attributes.uv as THREE.BufferAttribute;
    const m = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], k = Math.hypot(...m) || 1;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([s, t], i) => { const j = q * 4 + i; p.setXYZ(j, c[0] + a[0] * s + b[0] * t, c[1] + a[1] * s + b[1] * t, c[2] + a[2] * s + b[2] * t); n.setXYZ(j, m[0] / k, m[1] / k, m[2] / k); uv.setXY(j, s < 0 ? u0 : u1, t < 0 ? 0 : 1); });
    if (q === this.quads - 1) p.needsUpdate = n.needsUpdate = uv.needsUpdate = true;
  }
}

function Stack({ dims, route, labels }: { dims: Dims; route: RouteKey; labels: React.RefObject<HTMLElement | null>[] }) {
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]), spin = useRef<THREE.Group>(null), lines = useRef<THREE.LineSegments>(null);
  const { gl, size, scene, invalidate } = useThree();
  const [card, cardN, tape, ala, mow, marks] = useLoader(THREE.TextureLoader, [cardUrl, cardNormalUrl, tapeUrl, alaUrl, mowUrl, marksUrl]);
  const st = useMemo(() => ({ l: 60, w: 40, h: 40, k: 0.02, key: '', yaw: -0.58, vy: 0, drag: false, x: 0, m: new THREE.Matrix4(), p: new THREE.Vector3(), s: new THREE.Vector3(), id: new THREE.Quaternion(), v: new THREE.Vector3(), drop: new Float32Array(MAX) }), []);
  const geo = useMemo(() => ({ box: new CartonGeometry(), tape: new Decals(3), label: new Decals(2), marks: new Decals(1), line: new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(18 * 3), 3)) }), []);
  const mats = useMemo(() => {
    for (const t of [card, tape, ala, mow, marks]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 12; }
    for (const t of [card, cardN]) t.wrapS = t.wrapT = THREE.RepeatWrapping; tape.wrapS = THREE.RepeatWrapping; cardN.anisotropy = 8;
    const stick = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
    return {
      box: new THREE.MeshStandardMaterial({ map: card, color: '#ead9c4', ...(phone ? {} : { normalMap: cardN, normalScale: new THREE.Vector2(0.5, 0.5) }), roughness: 0.88, envMapIntensity: 0.55 }),
      tape: new THREE.MeshStandardMaterial({ map: tape, roughness: 0.3, envMapIntensity: 0.8, ...stick }),
      label: new THREE.MeshStandardMaterial({ map: ala, roughness: 0.5, envMapIntensity: 0.55, ...stick }),
      marks: new THREE.MeshStandardMaterial({ map: marks, transparent: true, roughness: 0.9, envMapIntensity: 0.4, ...stick }),
    };
  }, [card, cardN, tape, ala, mow, marks]);
  useEffect(() => { mats.label.map = route === 'mow' ? mow : ala; mats.label.needsUpdate = true; invalidate(); }, [route, mats, ala, mow, invalidate]);
  useEffect(() => { invalidate(); }, [dims.l, dims.w, dims.h, dims.q, size, invalidate]);
  useEffect(() => { const p = new THREE.PMREMGenerator(gl), e = p.fromScene(new RoomEnvironment(), 0.03); scene.environment = e.texture; scene.environmentIntensity = 0.42; return () => { e.dispose(); p.dispose(); }; }, [gl, scene]);
  const floor = useMemo(() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!, g = x.createRadialGradient(128, 128, 10, 128, 128, 127); g.addColorStop(0, '#fff'); g.addColorStop(0.45, '#8c8c8c'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); }, []);

  useEffect(() => {
    const el = gl.domElement.parentElement!.parentElement!;
    const down = (e: PointerEvent) => { st.drag = true; st.x = e.clientX; };
    const move = (e: PointerEvent) => { if (!st.drag) return; const d = e.clientX - st.x; st.x = e.clientX; st.yaw += d * 0.008; st.vy = d * 0.008; invalidate(); };
    const up = () => { st.drag = false; };
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  }, [gl, st, invalidate]);

  useFrame(({ camera }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05), e = calm ? 1 : 1 - Math.exp(-dt * 8), G = spin.current; if (!G || !lines.current || refs.current.some((r) => !r)) return;
    const D = { l: Math.max(dims.l, 1), w: Math.max(dims.w, 1), h: Math.max(dims.h, 1), q: Math.min(dims.q, MAX) };
    st.l += (D.l - st.l) * e; st.w += (D.w - st.w) * e; st.h += (D.h - st.h) * e; 
    const { q } = D, [nx, ny, nz] = pack(D), tall = size.width < size.height * 1.05;
    // small parcels stay visibly smaller than big ones, everything stays in frame
    const wide = Math.hypot(nx * st.l, nz * st.w), extent = Math.max(wide * (tall ? 1.12 : 0.86), ny * st.h * 1.12), k = (3.05 * Math.pow(Math.min(1, extent / 190), 0.32)) / extent;
    st.k += (k - st.k) * e;
    const u = st.k, L = st.l * u, W = st.w * u, H = st.h * u, X = (nx * L) / 2, Z = (nz * W) / 2, gap = 0.5 * u;
    const key = `${L.toFixed(4)} ${W.toFixed(4)} ${H.toFixed(4)}`;
    if (key !== st.key) { // re-cut the carton and its stickers to the new size, everything in real centimetres
      st.key = key; const l = Math.max(L - gap, 0.01), w = Math.max(W - gap, 0.01), h = Math.max(H - gap * 0.3, 0.01), eps = 0.0016;
      geo.box.shape(l, h, w, Math.min(0.9 * u, l / 4, w / 4, h / 4), u);
      const tw = Math.min(3.2 * u, w * 0.2), fold = Math.min(11 * u, h * 0.32), per = 30 * u;
      geo.tape.quad(0, [0, h / 2 + eps, 0], [l / 2, 0, 0], [0, 0, -tw], 0, l / per);
      geo.tape.quad(1, [l / 2 + eps, h / 2 - fold / 2, 0], [0, -fold / 2, 0], [0, 0, -tw], l / per, (l + fold) / per);
      geo.tape.quad(2, [-l / 2 - eps, h / 2 - fold / 2, 0], [0, fold / 2, 0], [0, 0, -tw], -fold / per, 0);
      const lw = Math.min(30 * u, l * 0.46, (h * 0.62 * 900) / 640) / 2, lh = (lw * 640) / 900, lx = -l / 2 + lw + Math.min(6 * u, l * 0.08);
      geo.label.quad(0, [lx, Math.min(h * 0.06, h / 2 - fold - lh), w / 2 + eps], [lw, 0, 0], [0, lh, 0]);
      const sw = Math.min(lw, w * 0.36), sh = (sw * 640) / 900; geo.label.quad(1, [l / 2 + eps, -h * 0.12, -w / 2 + sw + w * 0.09], [0, 0, -sw], [0, sh, 0]);
      const mw = Math.min(26 * u, l * 0.36, h * 0.7) / 2, mh = (mw * 300) / 840; geo.marks.quad(0, [l / 2 - mw - Math.min(5 * u, l * 0.07), -h / 2 + mh + Math.min(4 * u, h * 0.09), w / 2 + eps], [mw, 0, 0], [0, mh, 0]);
    }
    if (!st.drag) { st.vy *= Math.exp(-dt * 3); st.yaw += st.vy; }
    G.rotation.y = st.yaw;
    G.position.y += (-Math.min(1.25, (ny * H) / 2 + 0.06) - G.position.y) * e;
    let count = q; // cartons on their way out are still drawn, the rest cost nothing
    for (let i = 0; i < MAX; i++) {
      const want = i < q ? 1 : 0; st.drop[i] += (want - st.drop[i]) * (calm ? 1 : 1 - Math.exp(-dt * (want ? 9 : 14))); if (Math.abs(want - st.drop[i]) < 0.004) st.drop[i] = want; if (st.drop[i] > 0.02) count = Math.max(count, i + 1);
      const a = st.drop[i], iy = Math.floor(i / (nx * nz)), j = i % (nx * nz), ix = j % nx, iz = nz - 1 - Math.floor(j / nx);
      st.p.set(-X + (ix + 0.5) * L, (iy + 0.5) * H + (1 - a) * 1.6, -Z + (iz + 0.5) * W); st.s.setScalar(a < 0.02 ? 0.0001 : Math.min(1, 0.4 + a * 0.6)); st.m.compose(st.p, st.id, st.s);
      refs.current.forEach((r) => r!.setMatrixAt(i, st.m));
    }
    refs.current.forEach((r) => { r!.count = count; r!.instanceMatrix.needsUpdate = true; });
    // ask for another picture only while something is still moving
    let moving = st.drag || Math.abs(st.vy) > 0.0004 || Math.abs(st.l - D.l) + Math.abs(st.w - D.w) + Math.abs(st.h - D.h) > 0.2 || Math.abs(k / st.k - 1) > 0.004 || Math.abs(-Math.min(1.25, (ny * H) / 2 + 0.06) - G.position.y) > 0.004;
    for (let i = 0; i < MAX && !moving; i++) moving = Math.abs(st.drop[i] - (i < q ? 1 : 0)) > 0.004;
    if (moving) invalidate();

    // measuring lines on the front carton: length, width, height
    const o = 0.11, x0 = -X, x1 = -X + L, z1 = Z, tick = 0.05, y = 0.006, a = geo.line.attributes.position as THREE.BufferAttribute, zf = z1 + o, xr = X + o, z0 = Z - W;
    [[x0, y, zf, x1, y, zf], [x0, y, zf - tick, x0, y, zf + tick], [x1, y, zf - tick, x1, y, zf + tick], [xr, y, z0, xr, y, z1], [xr - tick, y, z0, xr + tick, y, z0], [xr - tick, y, z1, xr + tick, y, z1], [x0 - o, 0, z1, x0 - o, H, z1], [x0 - o - tick, 0, z1, x0 - o + tick, 0, z1], [x0 - o - tick, H, z1, x0 - o + tick, H, z1]]
      .forEach((r, i) => { a.setXYZ(i * 2, r[0], r[1], r[2]); a.setXYZ(i * 2 + 1, r[3], r[4], r[5]); });
    a.needsUpdate = true; G.updateMatrixWorld();
    [[(x0 + x1) / 2, 0, zf + 0.15], [xr + 0.18, 0, (z0 + z1) / 2], [x0 - o - 0.14, H / 2, z1]].forEach((p, i) => {
      const el = labels[i].current; if (!el) return;
      st.v.set(p[0], p[1], p[2]).applyMatrix4(G.matrixWorld).project(camera);
      el.style.transform = `translate(-50%, -50%) translate(${((st.v.x * 0.5 + 0.5) * size.width).toFixed(1)}px, ${((-st.v.y * 0.5 + 0.5) * size.height).toFixed(1)}px)`;
    });
  });

  return (
    <group ref={spin}>
      {([['box', true], ['tape', false], ['label', false], ['marks', false]] as const).map(([n, cast], i) => (
        <instancedMesh key={n} ref={(r) => { refs.current[i] = r; }} args={[geo[n], mats[n], MAX]} castShadow={cast} receiveShadow frustumCulled={false} />
      ))}
      <lineSegments ref={lines} geometry={geo.line} frustumCulled={false}><lineBasicMaterial color="#ffffff" transparent opacity={0.85} toneMapped={false} /></lineSegments>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.004} receiveShadow><planeGeometry args={[7.2, 5.6]} /><meshStandardMaterial color="#2a3a50" roughness={0.75} transparent alphaMap={floor} depthWrite={false} envMapIntensity={0.25} /></mesh>
    </group>
  );
}

export default function BoxLab({ dims, route, labels }: { dims: Dims; route: RouteKey; labels: React.RefObject<HTMLElement | null>[] }) {
  return (
    <div className="absolute inset-0">
      <Canvas shadows={{ type: THREE.PCFShadowMap }} frameloop="demand" dpr={[1, phone ? 1.5 : 2]} gl={{ alpha: true, antialias: true, toneMappingExposure: 0.96 }} camera={{ fov: 30, position: [0, 2.15, 6.6] }} onCreated={({ camera }) => camera.lookAt(0, 0.02, 0)}>
        <directionalLight color="#fff0dc" intensity={2.15} position={[4.2, 6.2, 3.4]} castShadow shadow-mapSize={phone ? [512, 512] : [1536, 1536]} shadow-camera-left={-3.4} shadow-camera-right={3.4} shadow-camera-top={3.4} shadow-camera-bottom={-3.4} shadow-radius={9} shadow-blurSamples={18} shadow-bias={-0.0004} shadow-normalBias={0.012} />
        <directionalLight color="#bcd6ff" intensity={0.4} position={[-4, 2.2, 5]} />
        <directionalLight color="#35c9c0" intensity={1.1} position={[-5, 2.6, -4]} />
        <Suspense fallback={null}><Stack dims={dims} route={route} labels={labels} /></Suspense>
      </Canvas>
    </div>
  );
}
