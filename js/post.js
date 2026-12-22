// Parlama, renk ayarı ve kenar karartma.
import * as T from 'three';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Post {
  constructor(ren, low) { this.ren = ren; this.low = low; const o = { type: T.HalfFloatType, depthBuffer: false }; this.main = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: low ? 2 : 4 }); this.a = new T.WebGLRenderTarget(4, 4, o); this.b = new T.WebGLRenderTarget(4, 4, o); this.r = new T.WebGLRenderTarget(4, 4, o); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new T.Scene(); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc.add(this.q);
    const M = (u, f, tm) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: !!tm }), t = () => ({ value: null });
    this.mb = M({ t: t() }, 'varying vec2 v;uniform sampler2D t;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.9,l),1.);}');
    this.mg = M({ t: t(), d: { value: new T.Vector2() } }, 'varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}');
    this.mr = M({ t: t(), s: { value: new T.Vector2() } }, 'varying vec2 v;uniform sampler2D t;uniform vec2 s;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 d=(s-v)/22.;vec2 p=v+d*h(gl_FragCoord.xy);vec3 c=vec3(0.);float w=1.;for(int i=0;i<20;i++){c+=texture2D(t,clamp(p,0.,1.)).rgb*w;w*=.94;p+=d;}gl_FragColor=vec4(c/14.,1.);}');
    this.mc = M({ t: t(), b: t(), r: t(), k: { value: 0 }, e: { value: 0 }, n: { value: 0 }, z: { value: 0 } }, `varying vec2 v;uniform sampler2D t,b,r;uniform float k,e,n,z;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){vec3 c=texture2D(t,v).rgb;c+=texture2D(b,v).rgb*.38+texture2D(r,v).rgb*k;vec2 q=v-.5;c*=1.-dot(q,q)*.75;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
vec3 g=gl_FragColor.rgb;float l=dot(g,vec3(.3,.6,.1));g=mix(vec3(l),g,mix(1.06,.74,n*.6));g*=mix(vec3(.94,.99,1.05),vec3(1.05,1.,.93),smoothstep(0.,.55,l));g=mix(g,vec3(l*1.25,l*.72,l*.4),e*.6);gl_FragColor.rgb=g+(h(v+z)-.5)*.0035;
#include <colorspace_fragment>
}`, 1); }
  size(w, h) { this.main.setSize(w, h); const a = Math.max(2, w >> 2), b = Math.max(2, h >> 2); for (const t of [this.a, this.b, this.r]) t.setSize(a, b); this.w = a; this.h = b; }
  pass(m, t) { this.q.material = m; this.ren.setRenderTarget(t); this.ren.render(this.sc, this.cam); }
  render(scene, cam, sun, k, eye, night, time) { const R = this.ren; R.setRenderTarget(this.main); R.render(scene, cam); this.info = { ...R.info.render }; this.mb.uniforms.t.value = this.main.texture; this.pass(this.mb, this.a); const p = new T.Vector3().copy(sun).multiplyScalar(500).add(cam.position).project(cam), f = new T.Vector3(); cam.getWorldDirection(f); const vis = Math.max(0, f.dot(sun)) ** 2 * k; if (vis > .02) { this.mr.uniforms.t.value = this.a.texture; this.mr.uniforms.s.value.set(p.x * .5 + .5, p.y * .5 + .5); this.pass(this.mr, this.r); } const u = this.mg.uniforms; for (const s of [1, 2]) { u.t.value = this.a.texture; u.d.value.set(s / this.w, 0); this.pass(this.mg, this.b); u.t.value = this.b.texture; u.d.value.set(0, s / this.h); this.pass(this.mg, this.a); } const c = this.mc.uniforms; c.t.value = this.main.texture; c.b.value = this.a.texture; c.r.value = this.r.texture; c.k.value = vis > .02 ? vis * .9 : 0; c.e.value += (eye - c.e.value) * .15; c.n.value = night; c.z.value = time % 7; this.pass(this.mc, null); }
}
