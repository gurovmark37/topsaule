import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import cloudsUrl from './assets/earth-clouds.webp';
import dayUrl from './assets/earth-day.webp';
import lightsUrl from './assets/earth-lights.webp';
import reliefUrl from './assets/earth-relief.webp';
import waterUrl from './assets/earth-water.webp';
import euDayUrl from './assets/eu-day.webp';
import euLightsUrl from './assets/eu-lights.webp';
import euReliefUrl from './assets/eu-relief.webp';
import euWaterUrl from './assets/eu-water.webp';
import planeUrl from './assets/plane.glb?url';
import { flight, lerp, smooth } from './state';
import { PLACES, R, ROUTES, newFrame, type Frame, type Route } from './geo';
import { airFrag, airVert, earthFrag, earthVert, glareFrag, glareVert, routeFrag, routeVert, studioFrag } from './shaders';

const TEAL = new THREE.Color('#35c9c0');
const WARM = new THREE.Color('#ffffff');
/** uv rectangle of the detailed Eurasia maps inside the world map */
const EURASIA = new THREE.Vector4(0.52222, 0.51123, 0.9165, 0.93359);
const small = false, calm = false;

/** Everything the scene needs per frame, written once by <Director/> and read by the rest. */
const live = { uA: 0.03, uB: 0.16, sun: new THREE.Vector3(0, 0, 1), scaleA: 1, scaleB: 1, labels: 0, time: 0, roll: 0, plane: newFrame(), lead: 'B' as 'A' | 'B' };

// ------------------------------------------------------------------ timeline
const uB = (s: number) => lerp(0.15, 0.27, smooth(0, 0.6, s)) + lerp(0, 0.7, smooth(0.62, 0.92, s));
const uA = (s: number) => lerp(0.03, 0.09, smooth(0.2, 0.36, s)) + lerp(0, 0.88, smooth(0.34, 0.6, s));

interface Shot { pos: THREE.Vector3; at: THREE.Vector3; up: THREE.Vector3; fov: number; sx: number; sy: number }
const shot = (): Shot => ({ pos: new THREE.Vector3(), at: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), fov: 35, sx: 0, sy: 0 });

/** Sun direction for a camera ahead of the aircraft: `dip` radians below the true horizon, regardless of climb or descent. */
function sunBehind(out: THREE.Vector3, f: Frame, dip: number, side: number) {
  const up = f.p.clone().normalize();
  out.copy(f.t).addScaledVector(up, -f.t.dot(up)).normalize().multiplyScalar(-Math.cos(dip)).addScaledVector(up, -Math.sin(dip)).addScaledVector(f.s, side).normalize();
}

function Director() {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const st = useMemo(() => ({ s: flight.story, f: 0, px: 0, py: 0, fr: newFrame(), a: shot(), b: shot(), sunStory: new THREE.Vector3(), v: new THREE.Vector3(), at: new THREE.Vector3() }), []);

  useMemo(() => {
    // the sun sits right on the horizon behind the aircraft in the opening shot
    sunBehind(st.sunStory, ROUTES.mow.frame(uB(0), newFrame()), 0.355, 0.12);
  }, [st]);

  useFrame(() => {
    const CL = flight.scene !== 'story' && flight.scene !== 'finale', turn = (flight.clip / flight.loop) * Math.PI * 2;
    live.time = CL ? flight.clip : 6 + (flight.scene === 'finale' ? 20 + flight.finale * 4 : flight.story * 16);
    live.roll = CL ? turn : live.time * 0.5;
    if (CL) { st.s = 0; }
    st.s = CL ? 0 : flight.story; st.f = flight.finale; st.px = 0; st.py = 0;
    const tall = size.width / size.height < 0.85;
    const { fr, a, b, s: S } = { ...st, s: st.s };
    const drift = CL ? Math.sin(turn) * 1.6 : Math.sin(live.time * 0.22), drift2 = CL ? Math.cos(turn) * 1.4 : Math.cos(live.time * 0.17);

    const make = (n: number, o: Shot) => {
      o.up.set(0, 1, 0); o.sx = 0; o.sy = 0;
      if (n === 0) { // sunrise behind the aircraft, flying at us
        ROUTES.mow.frame(live.uB, fr);
        const t = smooth(0, 0.2, S);
        o.pos.copy(fr.p).addScaledVector(fr.t, lerp(1.72, 2.1, t)).addScaledVector(fr.s, lerp(-0.62, -1.5, t) + drift * 0.03).addScaledVector(fr.u, lerp(0.17, 0.75, t) + drift2 * 0.02);
        o.at.copy(fr.p).addScaledVector(fr.u, -0.03); o.up.copy(fr.u);
        o.fov = tall ? 50 : 33; o.sx = tall ? 0 : -0.19; o.sy = tall ? 0.17 : 0.05;
      } else if (n === 1) { // over China
        ROUTES.ala.frame(live.uA, fr);
        const t = smooth(0.18, 0.4, S);
        o.pos.copy(PLACES.cn).normalize().multiplyScalar(lerp(16.4, 15.2, t)).addScaledVector(fr.t, lerp(-3.4, -2.6, t)).addScaledVector(fr.s, 1.2);
        o.at.copy(PLACES.cn).addScaledVector(fr.t, 1.1); o.up.copy(fr.t);
        o.fov = tall ? 50 : 36; o.sx = tall ? 0 : -0.16; o.sy = tall ? 0.14 : 0;
      } else if (n === 2 || n === 3) { // alongside the aircraft
        const A = n === 2; (A ? ROUTES.ala : ROUTES.mow).frame(A ? live.uA : live.uB, fr);
        const t = A ? smooth(0.36, 0.62, S) : smooth(0.62, 0.93, S), side = A ? 1 : -1;
        const orbit = A ? lerp(-2.5, -1.0, t) : lerp(-2.2, -0.75, t);
        const dist = A ? 1.75 : lerp(1.9, 1.6, t);
        o.pos.copy(fr.p).addScaledVector(fr.t, Math.cos(orbit) * dist).addScaledVector(fr.s, side * -Math.sin(orbit) * dist).addScaledVector(fr.u, lerp(0.95, 0.5, t) + drift * 0.02);
        o.at.copy(fr.p).addScaledVector(fr.u, -0.04); o.up.copy(fr.u);
        o.fov = tall ? 60 : 37; o.sx = tall ? 0 : side * -0.17; o.sy = tall ? 0.16 : 0.13;
      } else if (n === 4) { // both routes at once
        const t = smooth(0.9, 1, S);
        o.at.copy(PLACES.ala).addScaledVector(PLACES.cn, 0.25).normalize().multiplyScalar(R * 0.93);
        o.pos.copy(o.at).normalize().multiplyScalar(lerp(23, 25, t) * (tall ? 1.36 : 1)); o.pos.y -= tall ? 7.5 : 5.5; if (tall) o.at.addScaledVector(PLACES.mow, 0.12);
        o.fov = tall ? 60 : 36; o.sx = tall ? 0.06 : -0.12; o.sy = tall ? 0.1 : -0.05;
      } else { // finale: arriving in Almaty with the dawn
        ROUTES.ala.frame(flight.scene === 'dawn' ? live.uA : 0.8, fr);
        o.pos.copy(fr.p).addScaledVector(fr.t, 2.7).addScaledVector(fr.s, 0.75 + drift * 0.05).addScaledVector(fr.u, 0.98);
        o.at.copy(fr.p).addScaledVector(fr.t, -1).addScaledVector(fr.u, lerp(-0.5, -0.38, st.f)); o.up.copy(fr.u);
        o.fov = tall ? 58 : 40; o.sx = tall ? 0 : -0.14; o.sy = tall ? 0.35 : 0.2;
      }
    };

    const o_ = (o: Shot, f: Frame, side: number, orbit: number, dist: number, high: number) => { o.pos.copy(f.p).addScaledVector(f.t, Math.cos(orbit) * dist).addScaledVector(f.s, side * -Math.sin(orbit) * dist).addScaledVector(f.u, high); o.at.copy(f.p).addScaledVector(f.u, -0.04); o.up.copy(f.u); };
    let mix = 0;
    if (CL) { // clips: the aircraft holds its place in the picture, the Earth moves underneath
      const c = flight.clip, sc = flight.scene; live.labels = 0;
      live.lead = sc === 'ala' || sc === 'dawn' ? 'A' : 'B'; live.scaleA = live.lead === 'A' ? 1 : 0; live.scaleB = 1 - live.scaleA;
      live.uB = sc === 'hero' ? 0.15 + c * 0.0034 : 0.66 + c * 0.0036; live.uA = sc === 'dawn' ? 0.76 + c * 0.003 : 0.66 + c * 0.005;
      live.sun.copy(st.sunStory);
      if (sc === 'hero') make(0, a);
      else if (sc === 'dawn') { st.f = 1; make(5, a); ROUTES.ala.frame(0.8, fr); sunBehind(live.sun, fr, tall ? -0.05 : 0, tall ? -0.02 : -0.17); }
      else {
        const A = sc === 'ala', side = A ? 1 : -1, orbit = A ? -1.62 : -1.42, dist = 1.72; (A ? ROUTES.ala : ROUTES.mow).frame(A ? live.uA : live.uB, fr);
        o_(a, fr, side, orbit + drift * 0.012, dist, 0.66 + drift2 * 0.012); a.fov = tall ? 60 : 37; a.sx = tall ? 0 : side * -0.17; a.sy = tall ? 0.16 : 0.13;
      }
    } else if (flight.scene === 'finale') {
      live.uA = lerp(0.72, 0.8, st.f); live.uB = 0.3; live.lead = 'A'; live.scaleA = 1; live.scaleB = 0; live.labels = 0;
      make(5, a);
      ROUTES.ala.frame(0.8, fr);
      sunBehind(live.sun, fr, lerp(0.09, 0.0, smooth(0.25, 1, st.f)) - (tall ? 0.05 : 0), tall ? -0.02 : -0.17);
    } else {
      live.uA = uA(S); live.uB = uB(S);
      live.scaleA = smooth(0.17, 0.24, S) * (1 - smooth(0.6, 0.66, S) * (1 - smooth(0.9, 0.95, S))); live.scaleB = 1 - smooth(0.33, 0.39, S) * (1 - smooth(0.56, 0.6, S)); live.sun.copy(st.sunStory); live.lead = S > 0.2 && S < 0.63 ? 'A' : 'B';
      const cuts = [[0.13, 0.25], [0.33, 0.42], [0.58, 0.7], [0.9, 0.98]];
      let n = 0; while (n < 4 && S > cuts[n][1]) n++;
      make(n, a);
      if (n < 4 && S > cuts[n][0]) { mix = smooth(cuts[n][0], cuts[n][1], S); make(n + 1, b); }
      live.labels = Math.max(smooth(0.2, 0.26, S) * (1 - smooth(0.34, 0.38, S)), smooth(0.93, 0.98, S));
    }
    if (mix > 0) {
      const la = a.pos.length(), lb = b.pos.length(); // travel around the globe, never through it
      a.pos.lerp(b.pos, mix).setLength(lerp(la, lb, mix) + Math.sin(mix * Math.PI) * 1.6);
      a.at.lerp(b.at, mix); a.up.lerp(b.up, mix).normalize();
      a.fov = lerp(a.fov, b.fov, mix); a.sx = lerp(a.sx, b.sx, mix); a.sy = lerp(a.sy, b.sy, mix);
    }
    cam.up.copy(a.up); cam.position.copy(a.pos); cam.lookAt(a.at);
    const reach = a.pos.distanceTo(a.at) * 0.035; // the pointer leans the camera a little
    cam.translateX(st.px * reach); cam.translateY(-st.py * reach * 0.7); cam.lookAt(a.at);
    cam.fov = a.fov; cam.near = 0.05; cam.far = 400;
    cam.setViewOffset(size.width, size.height, a.sx * size.width, a.sy * size.height, size.width, size.height);
    cam.updateMatrixWorld();
  }, -2);
  return null;
}

// ------------------------------------------------------------------ planet
function Planet() {
  const maps = useLoader(THREE.TextureLoader, [lightsUrl, dayUrl, reliefUrl, waterUrl, euLightsUrl, euDayUrl, euReliefUrl, euWaterUrl, cloudsUrl]);
  const gl = useThree((s) => s.gl);
  const { earth, air } = useMemo(() => {
    const names = ['uLights', 'uDay', 'uRelief', 'uWater', 'uLightsE', 'uDayE', 'uReliefE', 'uWaterE', 'uClouds'], u: Record<string, THREE.IUniform> = { uSun: { value: live.sun }, uTime: { value: 0 }, uBox: { value: EURASIA } };
    maps.forEach((t, i) => {
      const region = names[i].endsWith('E');
      t.wrapS = region ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = Math.min(small ? 8 : 16, gl.capabilities.getMaxAnisotropy());
      t.colorSpace = names[i].startsWith('uDay') ? THREE.SRGBColorSpace : THREE.NoColorSpace; u[names[i]] = { value: t };
    });
    return {
      earth: new THREE.ShaderMaterial({ vertexShader: earthVert, fragmentShader: earthFrag, uniforms: u }),
      air: new THREE.ShaderMaterial({ vertexShader: airVert, fragmentShader: airFrag, uniforms: { uSun: { value: live.sun }, uR: { value: R } }, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
    };
  }, [maps, gl]);
  useFrame(() => { earth.uniforms.uTime.value = live.time; });
  return (
    <>
      <mesh material={earth}><sphereGeometry args={[R, small ? 128 : 192, small ? 96 : 128]} /></mesh>
      <mesh material={air} renderOrder={1}><sphereGeometry args={[R * 1.16, 96, 64]} /></mesh>
    </>
  );
}

function Stars() {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), n = 900, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize().multiplyScalar(250), b = 0.12 + Math.pow(rnd(), 6) * 0.9;
      v.toArray(pos, i * 3); col.set([b, b, b * 1.1], i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  return <points geometry={geo}><pointsMaterial size={1.6} sizeAttenuation={false} vertexColors transparent opacity={0.9} depthWrite={false} /></points>;
}

function Sun() {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: glareVert, fragmentShader: glareFrag, uniforms: { uPower: { value: 0 }, uTime: { value: 0 } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }), []);
  useFrame(({ camera }) => {
    const m = ref.current; if (!m) return;
    m.position.copy(camera.position).addScaledVector(live.sun, 100); m.quaternion.copy(camera.quaternion);
    // how far the disc is above the limb, seen from the camera
    const h = camera.position.length(), limb = Math.asin(R / h), ang = camera.position.clone().multiplyScalar(-1).angleTo(live.sun);
    mat.uniforms.uPower.value = smooth(-0.07, 0.035, ang - limb); mat.uniforms.uTime.value = live.time;
  });
  return <mesh ref={ref} material={mat} renderOrder={5}><planeGeometry args={[150, 150]} /></mesh>;
}

// ------------------------------------------------------------------ routes, places, aircraft
function RouteLine({ route, which }: { route: Route; which: 'A' | 'B' }) {
  const { geo, mat } = useMemo(() => {
    const pts = Array.from({ length: 121 }, (_, i) => route.point(i / 120));
    return {
      geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 360, 0.003, 7),
      mat: new THREE.ShaderMaterial({ vertexShader: routeVert, fragmentShader: routeFrag, uniforms: { uHead: { value: 0 }, uAlpha: { value: 1 }, uColor: { value: TEAL }, uWarm: { value: WARM } }, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }),
    };
  }, [route, which]);
  useFrame(() => { mat.uniforms.uHead.value = which === 'A' ? live.uA : live.uB; mat.uniforms.uAlpha.value = which === 'A' ? live.scaleA : live.scaleB; });
  return <mesh geometry={geo} material={mat} renderOrder={2} />;
}

function Place({ at }: { at: THREE.Vector3 }) {
  const ref = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), at.clone().normalize()), [at]);
  useFrame(({ camera }) => {
    if (!ref.current || !ring.current) return;
    ref.current.scale.setScalar(Math.min(1, camera.position.distanceTo(at) / 8));
    const t = (live.time * 0.45) % 1; ring.current.scale.setScalar(calm ? 1 : 0.5 + t * 1.6); (ring.current.material as THREE.MeshBasicMaterial).opacity = calm ? 0.5 : (1 - t) * 0.8;
  });
  return (
    <group ref={ref} position={at.clone().multiplyScalar(1.002)} quaternion={q} renderOrder={3}>
      <mesh><circleGeometry args={[0.045, 24]} /><meshBasicMaterial color="#ffd9ae" transparent depthWrite={false} toneMapped={false} /></mesh>
      <mesh ref={ring}><ringGeometry args={[0.15, 0.162, 48]} /><meshBasicMaterial color="#ffc48a" transparent depthWrite={false} toneMapped={false} /></mesh>
    </group>
  );
}

const PLANE = 0.86; // length on screen units; the globe is 20 across, so the aircraft is deliberately oversized
function Aircraft({ route, which }: { route: Route; which: 'A' | 'B' }) {
  const gltf = useLoader(GLTFLoader, planeUrl, (l) => { l.setMeshoptDecoder(MeshoptDecoder); });
  const ref = useRef<THREE.Group>(null);
  const strobe = useRef<THREE.Mesh>(null);
  const model = useMemo(() => {
    const m = gltf.scene.clone(true);
    m.traverse((o) => {
      const mesh = o as THREE.Mesh; if (!mesh.isMesh) return;
      mesh.castShadow = mesh.receiveShadow = true;
      const old = mesh.material as THREE.MeshStandardMaterial; if (old.map) old.map.anisotropy = 16; if (old.normalMap) old.normalMap.anisotropy = 8;
      if (/hull|fin|cowl|navy|belly/.test(old.name)) { // clear lacquer over the paint
        const p = new THREE.MeshPhysicalMaterial({ map: old.map, color: old.color, vertexColors: old.vertexColors, normalMap: old.normalMap, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.42, metalness: 0, clearcoat: 0.75, clearcoatRoughness: 0.1 });
        mesh.material = p;
      } else if (old.name === 'wing') { old.roughness = 0.38; old.metalness = 0.35; old.normalScale.set(0.6, 0.6); }
      if (/blade/.test(old.name)) old.side = THREE.DoubleSide;
    });
    return m;
  }, [gltf]);
  const st = useMemo(() => ({ f: newFrame(), m: new THREE.Matrix4() }), []);
  useFrame(() => {
    const g = ref.current; if (!g) return;
    const u = which === 'A' ? live.uA : live.uB, k = which === 'A' ? live.scaleA : live.scaleB;
    g.visible = k > 0.01;
    route.frame(u, st.f);
    if (which === live.lead) { live.plane.p.copy(st.f.p); live.plane.t.copy(st.f.t); live.plane.u.copy(st.f.u); live.plane.s.copy(st.f.s); }
    st.m.makeBasis(st.f.s.clone().negate(), st.f.u, st.f.t);
    g.position.copy(st.f.p); g.quaternion.setFromRotationMatrix(st.m);
    g.rotateZ(Math.sin(live.roll + (which === 'A' ? 0 : 2)) * 0.03); g.rotateX(Math.sin(live.roll + 1) * 0.01);
    g.scale.setScalar(PLANE * Math.max(k, 0.001));
    if (strobe.current) strobe.current.visible = false;
  });
  const lamp = (c: string, p: [number, number, number], r = 0.0042) => <mesh position={p}><sphereGeometry args={[r, 10, 8]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>;
  return (
    <group ref={ref}>
      <primitive object={model} />
      {lamp("#ff4a3d", [0.4445, 0.0305, -0.062], 0.0032)}{lamp("#48ff9a", [-0.4445, 0.0305, -0.062], 0.0032)}
      <mesh ref={strobe} position={[0, 0.0495, 0.12]}><sphereGeometry args={[0.0045, 10, 8]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
    </group>
  );
}

function Lights() {
  const sun = useRef<THREE.DirectionalLight>(null), key = useRef<THREE.DirectionalLight>(null);
  const { gl, scene } = useThree();
  const v = useMemo(() => ({ x: new THREE.Vector3(), y: new THREE.Vector3(), z: new THREE.Vector3(), m: new THREE.Matrix4() }), []);
  useEffect(() => {
    const p = new THREE.PMREMGenerator(gl), s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 64, 48), m = new THREE.ShaderMaterial({ vertexShader: airVert, fragmentShader: studioFrag, side: THREE.BackSide });
    s.add(new THREE.Mesh(g, m)); const env = p.fromScene(s, 0, 0.1, 50);
    scene.environment = env.texture; scene.environmentIntensity = 0.85;
    return () => { env.dispose(); p.dispose(); g.dispose(); m.dispose(); scene.environment = null; };
  }, [gl, scene]);
  useFrame(({ camera }) => {
    const f = live.plane, s = sun.current, k = key.current; if (!s || !k) return;
    s.position.copy(f.p).addScaledVector(live.sun, 6); s.target.position.copy(f.p); s.target.updateMatrixWorld();
    // main light: high over the camera's shoulder, so the hull gets a bright top and a shaded belly
    v.x.copy(camera.position).sub(f.p).normalize(); v.y.crossVectors(f.u, v.x).normalize();
    k.position.copy(f.p).addScaledVector(v.x, 1.6).addScaledVector(v.y, -2.2).addScaledVector(f.u, 3.4); k.target.position.copy(f.p); k.target.updateMatrixWorld();
    // the reflected studio turns with the aircraft: +Y is its up, +X points at the sun
    v.y.copy(f.u); v.x.copy(live.sun).addScaledVector(f.u, -live.sun.dot(f.u)).normalize(); v.z.crossVectors(v.x, v.y);
    v.m.makeBasis(v.x, v.y, v.z); scene.environmentRotation.setFromRotationMatrix(v.m);
  });
  const res = small ? 1024 : 2048, cam = { 'shadow-camera-left': -0.62, 'shadow-camera-right': 0.62, 'shadow-camera-top': 0.62, 'shadow-camera-bottom': -0.62, 'shadow-camera-near': 1, 'shadow-camera-far': 9 };
  return (
    <>
      <directionalLight ref={sun} color="#ffab62" intensity={3} />
      <directionalLight ref={key} color="#dbe9ff" intensity={2.1} castShadow shadow-mapSize={[res, res]} shadow-bias={-0.0004} shadow-normalBias={0.002} shadow-radius={3} {...cam} />
    </>
  );
}

/** Where the place names belong on this frame, as fractions of the picture. */
function Labels() {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }) => {
    flight.labels = [PLACES.cn, PLACES.ala, PLACES.mow].map((p) => {
      const facing = v.copy(camera.position).sub(p).normalize().dot(p.clone().normalize()); v.copy(p).project(camera);
      return [+(v.x * 0.5 + 0.5).toFixed(4), +(-v.y * 0.5 + 0.5).toFixed(4), flight.scene === 'story' ? +(live.labels * smooth(0.12, 0.3, facing)).toFixed(2) : 0];
    });
  }, -1);
  return null;
}
/** Hands the renderer to the page, which asks for one frame at a time. */
function Hand({ onReady }: { onReady: (s: { advance: (t: number) => void; canvas: HTMLCanvasElement }) => void }) {
  const { gl, advance } = useThree();
  useEffect(() => { onReady({ advance: (t) => advance(t, true), canvas: gl.domElement }); }, [gl, advance, onReady]);
  return null;
}

export default function World({ dpr, onReady }: { dpr: number; onReady: Parameters<typeof Hand>[0]['onReady'] }) {
  return (
    <Canvas shadows={{ type: THREE.PCFShadowMap }} frameloop="never" dpr={dpr} gl={{ antialias: true, preserveDrawingBuffer: true, toneMappingExposure: 1.1 }} camera={{ fov: 35, position: [0, 0, 30] }}>
      <color attach="background" args={['#030509']} />
      <Suspense fallback={null}>
        <Director /><Lights /><Stars /><Planet />
        <RouteLine route={ROUTES.ala} which="A" /><RouteLine route={ROUTES.mow} which="B" />
        <Place at={PLACES.cn} /><Place at={PLACES.ala} /><Place at={PLACES.mow} />
        <Aircraft route={ROUTES.ala} which="A" /><Aircraft route={ROUTES.mow} which="B" />
        <Sun /><Labels /><Hand onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
