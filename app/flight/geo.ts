import * as THREE from 'three';

export const R = 10;

/** Same orientation as the equirectangular maps on a THREE.SphereGeometry. */
export function latLon(lat: number, lon: number, r = R) {
  const p = THREE.MathUtils.degToRad(lat);
  const l = THREE.MathUtils.degToRad(lon);
  return new THREE.Vector3(Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)).multiplyScalar(r);
}

// The origin is a point in the middle of China, not a specific city.
export const PLACES = { cn: latLon(29.5, 111), ala: latLon(43.24, 76.89), mow: latLon(55.75, 37.62) };

export interface Frame { p: THREE.Vector3; t: THREE.Vector3; u: THREE.Vector3; s: THREE.Vector3 }

/** Great-circle route with a cruise-altitude bump. */
export class Route {
  private a: THREE.Vector3;
  private b: THREE.Vector3;
  private w: number;
  private q = new THREE.Vector3();
  constructor(from: THREE.Vector3, to: THREE.Vector3, private height: number) {
    this.a = from.clone().normalize();
    this.b = to.clone().normalize();
    this.w = this.a.angleTo(this.b);
  }
  point(u: number, out = new THREE.Vector3()) {
    const s = Math.sin(this.w);
    out.copy(this.a).multiplyScalar(Math.sin((1 - u) * this.w) / s).addScaledVector(this.b, Math.sin(u * this.w) / s);
    return out.multiplyScalar(R + 0.04 + this.height * Math.sin(Math.PI * Math.min(1, Math.max(0, u))));
  }
  frame(u: number, f: Frame) {
    const e = 0.004;
    this.point(u, f.p);
    this.point(u + e, f.t).sub(this.point(u - e, this.q)).normalize();
    f.u.copy(f.p).normalize();
    f.s.crossVectors(f.t, f.u).normalize();
    f.u.crossVectors(f.s, f.t).normalize();
    return f;
  }
}
export const newFrame = (): Frame => ({ p: new THREE.Vector3(), t: new THREE.Vector3(), u: new THREE.Vector3(), s: new THREE.Vector3() });

export const ROUTES = { ala: new Route(PLACES.cn, PLACES.ala, 0.95), mow: new Route(PLACES.cn, PLACES.mow, 1.35) };
