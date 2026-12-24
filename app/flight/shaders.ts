export const earthVert = /* glsl */ `
varying vec3 vPos; varying vec2 vUv;
void main(){ vUv = uv; vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

export const earthFrag = /* glsl */ `
uniform sampler2D uLights, uDay, uRelief, uWater, uLightsE, uDayE, uReliefE, uWaterE, uClouds; uniform vec4 uBox; uniform vec3 uSun; uniform float uTime;
varying vec3 vPos; varying vec2 vUv;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
/** City light broken into separate lamps: probability of a lamp follows the brightness on the map. */
float lamps(vec2 uv, float scale, float l){
  vec2 p = uv * vec2(2., 1.) * scale, c = floor(p), f = fract(p) - .5; float fw = max(fwidth(p.x), fwidth(p.y));
  vec2 j = vec2(hash(c + 7.1), hash(c + 3.7)) - .5; float h = hash(c), on = step(h, l * 1.05), d = length(f - j * .55);
  float dot_ = on * smoothstep(.30 + fw * .4, .02, d) * (1.4 + 3.2 * hash(c + 11.));
  return mix(dot_, l * l * .6, smoothstep(.25, .8, fw));
}
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
void main(){
  vec3 N = normalize(vPos), V = normalize(cameraPosition - vPos);
  // Eurasia comes from its own sharper maps
  vec2 r = (vUv - uBox.xy) / (uBox.zw - uBox.xy); vec2 k2 = smoothstep(vec2(0.), vec2(.05), r) * smoothstep(vec2(0.), vec2(.05), 1. - r); float k = k2.x * k2.y;
  float water = mix(texture2D(uWater, vUv).r, texture2D(uWaterE, r).r, k); water = smoothstep(.35, .75, water); float land = 1. - water;
  vec3 dayC = mix(texture2D(uDay, vUv).rgb, texture2D(uDayE, r).rgb, k);
  vec2 e = vec2(1.2 / 4096., 1.2 / 2048.), er = e / (uBox.zw - uBox.xy);
  float hx = mix(texture2D(uRelief, vUv + vec2(e.x * 3., 0.)).r - texture2D(uRelief, vUv - vec2(e.x * 3., 0.)).r, texture2D(uReliefE, r + vec2(er.x, 0.)).r - texture2D(uReliefE, r - vec2(er.x, 0.)).r, k);
  float hy = mix(texture2D(uRelief, vUv + vec2(0., e.y * 3.)).r - texture2D(uRelief, vUv - vec2(0., e.y * 3.)).r, texture2D(uReliefE, r + vec2(0., er.y)).r - texture2D(uReliefE, r - vec2(0., er.y)).r, k);
  vec3 E = normalize(cross(vec3(0., 1., 0.), N)), No = cross(N, E);
  vec3 n = normalize(N - 4.2 * land * (hx * E + hy * No));
  float sunN = dot(N, uSun), lit = max(dot(n, uSun), 0.), day = smoothstep(-.02, .3, sunN);

  // moonlit night
  vec3 moon = normalize(V + vec3(-.5, .9, .2)); float m = .25 + 1.05 * max(dot(n, moon), 0.), lum = dot(dayC, vec3(.3, .5, .2));
  vec3 night = mix(vec3(.0012, .0036, .0080), (vec3(.006, .015, .026) + vec3(.030, .058, .080) * lum) * m, land);
  float l = mix(texture2D(uLights, vUv).r, texture2D(uLightsE, r).r, k); // towns are streets and suburbs, not discs: break the outline up, then fill it with separate lamps
  vec2 q = vUv * vec2(2., 1.); float far = smoothstep(.0002, .0012, fwidth(q.y));
  float grit = .55 * noise(q * 900.) + .3 * noise(q * 2300. + 5.) + .15 * noise(q * 5200. + 9.);
  float town = clamp(l * mix(smoothstep(.30, .72, grit + l * .28) * 1.35, 1., far) - .06, 0., 1.);
  float cl = lamps(vUv + .11, 1900., town) * .55 + lamps(vUv, 5200., town) * .7 + lamps(vUv + .37, 12500., town) * .35 + town * town * mix(.05, .9, far);
  vec3 lights = mix(vec3(1., .56, .22), vec3(1., .84, .62), smoothstep(.2, .95, l)) * cl * (1. - day);

  // sunlit side: real colours of the land, warm at the terminator
  vec3 ground = mix(vec3(.010, .030, .058), dayC * 1.15, land);
  vec3 sunCol = mix(vec3(1.5, .66, .27), vec3(1.22, 1.12, 1.), smoothstep(.05, .5, sunN));
  vec3 lighted = ground * sunCol * lit * 1.5 * smoothstep(-.02, .10, sunN); // no sunlit slopes on the night side
  float glint = pow(max(dot(reflect(-uSun, N), V), 0.), 46.) * water * smoothstep(-.05, .1, sunN);

  float c = texture2D(uClouds, vUv + vec2(uTime * .00022, 0.)).r, sh = texture2D(uClouds, vUv + vec2(uTime * .00022, 0.) - vec2(.0022, -.0012)).r;
  c = smoothstep(.30, .92, c) * .72; sh = smoothstep(.30, .92, sh);
  vec3 cloudCol = mix(vec3(.013, .022, .034) * (.5 + m * .6), sunCol * (.10 + .8 * max(sunN, 0.)), day);
  vec3 col = (night + lighted) * (1. - .4 * sh) + sunCol * glint * .8 + lights * (1. - c * .85);
  col = mix(col, cloudCol + lights * .10, c);
  col += vec3(1., .40, .12) * .05 * smoothstep(-.2, .02, sunN) * (1. - smoothstep(.02, .22, sunN));

  // air above the horizon
  float rim = pow(1. - max(dot(N, V), 0.), 3.6);
  vec3 air = mix(vec3(.016, .085, .150), vec3(1.05, .5, .2), smoothstep(-.32, .12, sunN));
  col = mix(col, air * .55, rim * .55) + air * rim * (.30 + 1.0 * smoothstep(-.4, .1, sunN));
  gl_FragColor = vec4(col + (hash(gl_FragCoord.xy) - .5) / 300., 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const airVert = /* glsl */ `
varying vec3 vPos;
void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

/** Atmosphere by the closest approach of the view ray to the ground, so it stays right at any altitude. */
export const airFrag = /* glsl */ `
uniform vec3 uSun; uniform float uR; varying vec3 vPos;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 d = normalize(vPos - cameraPosition);
  vec3 q = cameraPosition - d * min(dot(cameraPosition, d), 0.);
  float alt = max(length(q) - uR, 0.), s = dot(normalize(q), uSun), f = max(dot(d, uSun), 0.);
  float thin = exp(-alt / .085), wide = exp(-alt / .34);
  float lit = smoothstep(-.34, .1, s);
  vec3 col = mix(vec3(.012, .085, .15), vec3(.045, .15, .27), lit) * wide * .55;
  col += mix(vec3(.02, .12, .18), vec3(1.35, .6, .17), lit) * thin * (.35 + .85 * lit);
  col += vec3(1.3, .5, .12) * pow(f, 26.) * wide * lit * .62;
  col += (hash(gl_FragCoord.xy) - .5) / 300.;
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const routeVert = /* glsl */ `
varying float vU, vD; varying vec3 vN, vV;
void main(){
  vU = uv.x; vec4 c = modelViewMatrix * vec4(position, 1.); vD = -c.z;
  // about as thin on screen from orbit as it is from the wing
  c = modelViewMatrix * vec4(position + normal * .0030 * clamp(vD * .42 - 1., 0., 8.), 1.); vN = normalize(normalMatrix * normal); vV = normalize(-c.xyz);
  gl_Position = projectionMatrix * c;
}`;
/** A thread of light: bright just behind the aircraft, barely there ahead of it. */
export const routeFrag = /* glsl */ `
uniform float uHead, uAlpha; uniform vec3 uColor, uWarm; varying float vU, vD; varying vec3 vN, vV;
void main(){
  float d = uHead - vU, behind = step(0., d), core = pow(max(dot(vN, vV), 0.), 1.6);
  float trail = behind * (.26 + 1.5 * exp(-d * 10.)), ahead = (1. - behind) * .13;
  gl_FragColor = vec4(mix(uColor, uWarm, behind * exp(-d * 14.)) * (trail + ahead) * core * uAlpha * smoothstep(.5, 1.9, vD), 1.);
  #include <colorspace_fragment>
}`;

/** What the paint reflects: dark space, a low band of daylight, the blue Earth, and a long soft light overhead. */
export const studioFrag = /* glsl */ `
varying vec3 vPos;
void main(){
  vec3 d = normalize(vPos); float h = d.y, s = max(d.x, 0.);
  vec3 col = mix(vec3(.010, .018, .034), vec3(.004, .007, .014), smoothstep(0., .8, h));
  col += mix(vec3(.05, .12, .20), vec3(1.7, .74, .30), pow(s, 2.6)) * exp(-abs(h + .06) * 9.);
  col = mix(col, vec3(.010, .035, .065) + vec3(.16, .08, .03) * s, smoothstep(-.06, -.30, h));
  float strip = smoothstep(.17, .05, abs(d.x + .34)) * smoothstep(.25, .55, h) * smoothstep(.98, .8, abs(d.z));
  col += vec3(1.7, 1.9, 2.1) * strip;
  col += vec3(1.1, 1.25, 1.5) * smoothstep(.07, .02, abs(h - .30)) * smoothstep(-.25, -.75, d.x);
  gl_FragColor = vec4(col, 1.);
}`;

export const glareVert = /* glsl */ `
varying vec2 vUv; void main(){ vUv = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
/** The sun: core, halo and the rays that give the brand its name. */
export const glareFrag = /* glsl */ `
uniform float uPower, uTime; varying vec2 vUv;
void main(){
  float r = length(vUv), a = atan(vUv.y, vUv.x), fade = smoothstep(1., .25, r);
  float core = exp(-r * 62.) * 4., halo = exp(-r * 9.) * .36 + exp(-r * 3.4) * .055;
  float rays = pow(.5 + .5 * sin(a * 7. + sin(a * 3. + uTime * .05) * 2.), 5.) * .6 + pow(.5 + .5 * sin(a * 11. - uTime * .04), 9.) * .5;
  rays *= exp(-r * 5.) * .3;
  float streak = exp(-abs(vUv.y) * 95.) * exp(-abs(vUv.x) * 4.) * .28;
  vec3 col = vec3(1., .86, .66) * core + vec3(1., .43, .13) * (halo + rays * .8) + vec3(1., .5, .2) * streak;
  gl_FragColor = vec4(min(col * uPower * fade, 1.), 1.);
  #include <colorspace_fragment>
}`;
