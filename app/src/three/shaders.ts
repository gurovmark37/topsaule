export const earthVert = /* glsl */ `
varying vec3 vPos; varying vec2 vUv;
void main(){ vUv = uv; vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

export const earthFrag = /* glsl */ `
uniform sampler2D uLights, uLand, uRelief, uClouds; uniform vec3 uSun; uniform float uTime;
varying vec3 vPos; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 N = normalize(vPos), V = normalize(cameraPosition - vPos);
  float land = texture2D(uLand, vUv).r, isLand = smoothstep(.06, .14, land);
  // relief from the elevation map, lit by raking light
  vec2 e = vec2(1. / 2048., 1. / 1024.);
  float hx = texture2D(uRelief, vUv + vec2(e.x, 0.)).r - texture2D(uRelief, vUv - vec2(e.x, 0.)).r;
  float hy = texture2D(uRelief, vUv + vec2(0., e.y)).r - texture2D(uRelief, vUv - vec2(0., e.y)).r;
  vec3 E = normalize(cross(vec3(0., 1., 0.), N)), No = cross(N, E);
  vec3 n = normalize(N - 3.2 * isLand * (hx * E + hy * No));
  float sunN = dot(N, uSun), lit = max(dot(n, uSun), 0.);
  float day = smoothstep(-.02, .3, sunN);

  // moonlit night: ink ocean, slate land
  vec3 moon = normalize(V + vec3(-.5, .9, .2));
  float m = .35 + .9 * max(dot(n, moon), 0.);
  vec3 night = mix(vec3(.0016, .0042, .0085), vec3(.009, .021, .031) * (.35 + 1.5 * land) * m, isLand);
  float l = max(texture2D(uLights, vUv).r - .16, 0.) * 1.19;
  vec3 lights = vec3(1., .62, .27) * (l * .75 + l * l * 2.6) * (1. - day);

  // the sunlit side, graded warm at the terminator
  vec3 ground = mix(vec3(.012, .035, .06), mix(vec3(.16, .13, .085), vec3(.62, .56, .48), land), isLand);
  vec3 sunCol = mix(vec3(1.5, .62, .24), vec3(1.25, 1.12, .98), smoothstep(.05, .5, sunN));
  vec3 lighted = ground * sunCol * lit * 1.5;
  float glint = pow(max(dot(reflect(-uSun, N), V), 0.), 42.) * (1. - isLand) * smoothstep(-.05, .1, sunN);

  float c = texture2D(uClouds, vUv + vec2(uTime * .00035, 0.)).r;
  c = smoothstep(.22, .95, c) * .62;
  vec3 cloudCol = mix(vec3(.012, .02, .031) * m, sunCol * (.12 + .75 * max(sunN, 0.)), day);
  vec3 col = night + lighted + sunCol * glint * .8;
  col = mix(col, cloudCol, c) + lights * (1. - c * .7);
  col += vec3(1., .36, .1) * .055 * smoothstep(-.2, .02, sunN) * (1. - smoothstep(.02, .22, sunN));

  // air above the horizon
  float rim = pow(1. - max(dot(N, V), 0.), 3.4);
  vec3 air = mix(vec3(.018, .10, .165), vec3(1.15, .5, .2), smoothstep(-.32, .12, sunN));
  col += air * rim * (.5 + 1.1 * smoothstep(-.4, .1, sunN));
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
varying float vU, vD;
void main(){
  vU = uv.x; vec4 c = modelViewMatrix * vec4(position, 1.); vD = -c.z;
  // keep the line about as thin on screen from orbit as it is from the wing
  c = modelViewMatrix * vec4(position + normal * .0055 * clamp(vD * .22 - .6, 0., 4.), 1.);
  gl_Position = projectionMatrix * c;
}`;
/** The route is a ray: bright right behind the aircraft, a faint dotted line ahead. */
export const routeFrag = /* glsl */ `
uniform float uHead, uAlpha, uDots; uniform vec3 uColor, uWarm; varying float vU, vD;
void main(){
  float behind = step(vU, uHead), d = uHead - vU;
  float trail = behind * (.34 + 1.5 * exp(-d * 9.));
  float f = abs(fract(vU * uDots) - .5), ahead = (1. - behind) * (1. - smoothstep(.13, .19, f)) * .5 * smoothstep(.7, 2.6, vD);
  vec3 col = mix(uColor, uWarm, behind * exp(-d * 16.)) * (trail + ahead);
  gl_FragColor = vec4(col * uAlpha * smoothstep(.35, 1.5, vD), 1.); // dissolves before it reaches the lens
  #include <colorspace_fragment>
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
