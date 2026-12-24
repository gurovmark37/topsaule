// Draws the soft gradient and the liquid-chrome logo one frame at a time. Every clip closes into a loop.
// Used only by scripts/look-frames.mjs to make video files: none of this runs on the site.
import { LOGO } from '../src/logo';

const FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R; uniform float T; uniform float logo; uniform vec4 box; uniform sampler2D H;
vec3 m(vec3 x){return x-floor(x/289.)*289.;} vec4 m4(vec4 x){return x-floor(x/289.)*289.;} vec4 pm(vec4 x){return m4((x*34.+1.)*x);}
float sn(vec3 v){ const vec2 C=vec2(1./6.,1./3.); vec3 i=floor(v+dot(v,C.yyy)),x0=v-i+dot(i,C.xxx),g=step(x0.yzx,x0.xyz),l=1.-g,i1=min(g,l.zxy),i2=max(g,l.zxy),x1=x0-i1+C.x,x2=x0-i2+C.y,x3=x0-.5; i=m(i);
  vec4 p=pm(pm(pm(i.z+vec4(0,i1.z,i2.z,1))+i.y+vec4(0,i1.y,i2.y,1))+i.x+vec4(0,i1.x,i2.x,1)),j=p-49.*floor(p/49.),x_=floor(j/7.),y_=floor(j-7.*x_),x=x_*2./7.+.5/7.-1.,y=y_*2./7.+.5/7.-1.,h=1.-abs(x)-abs(y),b0=vec4(x.xy,y.xy),b1=vec4(x.zw,y.zw),s0=floor(b0)*2.+1.,s1=floor(b1)*2.+1.,sh=-step(h,vec4(0)),a0=b0.xzyw+s0.xzyw*sh.xxyy,a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x),p1=vec3(a0.zw,h.y),p2=vec3(a1.xy,h.z),p3=vec3(a1.zw,h.w); vec4 n=1.79284291-.85373472*vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)); p0*=n.x;p1*=n.y;p2*=n.z;p3*=n.w;
  vec4 q=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.); q*=q; return 42.*dot(q*q,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3))); }
// T is an angle: the slice through the noise walks a circle, so the last frame meets the first
float nn(vec2 p,float k,float r){ return sn(vec3(p*k+vec2(cos(T),sin(T))*r, sin(T)*r+k)); }
vec3 ground(vec2 p){ // folded silk in the brand's navy and teal
  vec2 q=p+vec2(nn(p,.55,.26),nn(p+4.,.6,.26))*.42; float f=q.x*.55-q.y*.9+nn(q,.7,.2)*.5, s=sin(f*3.1)*.5+.5, ridge=pow(s,3.);
  vec3 c=mix(vec3(.012,.032,.066),vec3(.018,.098,.165),s); c=mix(c,vec3(.03,.33,.33),ridge*.75*smoothstep(-.9,.9,nn(q+9.,.5,.2)+.25)); return c+vec3(.16,.30,.30)*pow(s,14.)*.42; }
vec3 studio(vec2 n){ // what polished metal sees: dark room, long white lamps, the brand's sea-green
  float y=n.y+n.x*.28, a=smoothstep(-.10,.02,y)*(1.-smoothstep(.28,.62,y)), b=smoothstep(.70,.76,y), c=smoothstep(-.62,-.50,y)*(1.-smoothstep(-.44,-.30,y));
  vec3 r=mix(vec3(.09,.17,.24),vec3(.30,.41,.50),smoothstep(-1.,1.,y)); r=mix(r,vec3(.97,.99,1.),a); r=mix(r,vec3(.80,.89,.94),b); return mix(r,vec3(.16,.72,.69),c*.85); }
void main(){ vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y), p=(px-.5*R)/min(R.x,R.y*1.6); vec3 c=ground(p*1.5);
  if(logo>.5){ vec2 uv=(px-box.xy)/box.zw; if(all(greaterThan(uv,vec2(0)))&&all(lessThan(uv,vec2(1)))){ vec2 e=1./vec2(textureSize(H,0)); vec4 t=texture(H,uv);
      vec2 g=vec2(texture(H,uv+vec2(e.x*1.5,0)).g-texture(H,uv-vec2(e.x*1.5,0)).g,texture(H,uv+vec2(0,e.y*1.5)).g-texture(H,uv-vec2(0,e.y*1.5)).g);
      vec2 w=vec2(nn(uv*vec2(2.7,1.),1.1,.42),nn(uv*vec2(2.7,1.)+7.,1.3,.42)); vec2 n=-g*9.+w*.46+vec2((uv.x-.5)*.5,(.5-uv.y)*.9); n.y=-n.y*-1.;
      vec3 m=vec3(studio(n+vec2(.012,.010)).r,studio(n).g,studio(n-vec2(.012,.010)).b); m*=.80+.35*smoothstep(0.,.6,t.g); 
      float sh=texture(H,uv-vec2(0,.02)).b; c*=1.-.55*sh; c=mix(c,m,t.r); c=mix(c,vec3(.93,.97,.99),t.a); } }
  o=vec4(pow(c,vec3(1./1.12)),1); }`;

const cv = document.getElementById('c') as HTMLCanvasElement, gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: false })!;
const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? ''); return x; };
const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
const u = (n: string) => gl.getUniformLocation(pr, n);

/** r: the shape, g: how thick the metal is, b: its shadow, a: small lettering left plain so it can be read */
function relief(w: number) {
  const k = w / 1436, h = Math.round(546 * k), W = Math.round(w);
  const layer = (d: string) => { const c = document.createElement('canvas'); c.width = W; c.height = h; const x = c.getContext('2d')!; x.setTransform(k, 0, 0, k, 10 * k, 2 * k); x.fillStyle = '#fff'; x.fill(new Path2D(d)); const q = x.getImageData(0, 0, W, h).data, f = new Float32Array(W * h); for (let i = 0; i < f.length; i++) f[i] = q[i * 4 + 3] / 255; return f; };
  // three running averages in a row are close to a soft lens blur; kept in floats so the metal has no steps
  const soften = (f: Float32Array, rad: number) => { let a = f; const n = Math.max(1, Math.round(rad * k)); for (let t = 0; t < 3; t++) for (const [len, cnt, st, ln] of [[W, h, 1, W], [h, W, W, 1]]) { const b = new Float32Array(a.length); for (let j = 0; j < cnt; j++) { const o = j * ln; let sum = 0; for (let i = -n; i < len; i++) { if (i + n < len) sum += a[o + (i + n) * st]; if (i - n - 1 >= 0) sum -= a[o + (i - n - 1) * st]; if (i >= 0) b[o + i * st] = sum / (2 * n + 1); } } a = b; } return a; };
  const metal = LOGO.top + LOGO.saule + LOGO.swoosh + LOGO.plane + LOGO.globe, base = layer(metal), sub = layer(LOGO.sub), soft = [2, 5, 10].map((r) => soften(base, r)), shade = soften(base, 14), out = new Float32Array(W * h * 4);
  for (let i = 0; i < W * h; i++) { out[i * 4] = base[i]; out[i * 4 + 1] = soft[0][i] * 0.3 + soft[1][i] * 0.38 + soft[2][i] * 0.32; out[i * 4 + 2] = shade[i]; out[i * 4 + 3] = sub[i]; }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, h, 0, gl.RGBA, gl.FLOAT, out);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return h;
}
let made = '', lh = 0;
declare global { interface Window { look?: (name: 'silk' | 'chrome', turn: number, w: number, h: number) => string } }
window.look = (name, turn, w, h) => {
  const s = 2, W = w * s, Hh = h * s, lw = Math.round(W * (w < h * 1.5 ? 0.86 : 0.58)); if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; }
  if (name === 'chrome' && made !== `${lw}`) { lh = relief(lw); made = `${lw}`; }
  gl.viewport(0, 0, W, Hh); gl.uniform2f(u('R'), W, Hh); gl.uniform1f(u('T'), turn * Math.PI * 2); gl.uniform1f(u('logo'), name === 'chrome' ? 1 : 0); gl.uniform4f(u('box'), (W - lw) / 2, (Hh - lh) / 2, lw, lh); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, w, h); return o.toDataURL('image/png').slice(22);
};
