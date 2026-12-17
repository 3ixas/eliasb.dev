/* Where I'm headed: three cords laid into one rope. The cords are drawn on one canvas by a small shader, which works out
   the light on every yarn and which cord is in front at each pixel; this file works out where the cords lie.
   Lengths are CSS px. `s` is the distance along the rope's centre line; a strand winds round it once every `lay` px. */
"use strict";
(() => {
const { clamp, span, lerp, out } = Board;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const TAU = Math.PI * 2;

/* ======== The drawing ======== */
const VERT = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec4 a;   // x, y, z, side (-1, 1)
layout(location=1) in vec4 b;   // tangent xyz, yarn phase
layout(location=2) in vec4 c;   // centre to strand (in strand radii) xyz, how far laid
layout(location=3) in vec4 d;   // rope's axis xy, distance from the cut end, length along
uniform vec2 size; uniform float r, ground; uniform int pass;
out vec4 vB, vC, vD; out vec3 vSide, vFace; out float vV, vZ, vH;
void main(){
  vec3 T=normalize(b.xyz); vec2 s2=vec2(-T.y,T.x); s2/=max(length(s2),1e-4);
  vSide=vec3(s2,0.); vFace=normalize(cross(T,vSide)); if(vFace.z<0.) vFace=-vFace;
  float w=pass==0?2.3:1.5; vec2 p=a.xy+s2*a.w*r*w; vH=max(0.,(a.z+ground)/r);
  if(pass==0) p+=vec2(.3,.5)*(vH*.5+.1)*r;
  vV=a.w*w; vZ=a.z; vB=b; vC=c; vD=d;
  gl_Position=vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0.,1.);
}`;
const FRAG = `#version 300 es
precision highp float; precision highp int;
in vec4 vB, vC, vD; in vec3 vSide, vFace; in float vV, vZ, vH;
uniform float r, dark; uniform int pass; uniform vec3 deep, dye, crown;
out vec4 o;
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
float hash2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);}
vec3 ramp(vec3 a,vec3 b,vec3 c,float t){t=clamp(t,0.,1.);return mix(mix(a,b,smoothstep(0.,.56,t)),c,smoothstep(.5,1.,t));}
const float YARNS=12.;
void main(){
  float e=vD.z, u=vD.w;
  if(pass==0){ // the shadow on the ground: darkest where the cord touches, softer the higher it is
    float soft=.7+.28*vH, x=abs(vV); if(e<-2.) discard;
    float a=(1.-smoothstep(max(.0,1.-soft*.75),1.+soft*.55,x))*smoothstep(-2.,8.,e)*mix(.46,.26,clamp(vH*.22,0.,1.))*(1.+dark*.7);
    o=vec4(mix(vec3(.17,.12,.07),vec3(0),dark)*a,a); gl_FragDepth=.999; return;
  }
  float tuft=8., whip=tuft+25.;
  float inWhip=smoothstep(tuft-.6,tuft+.6,e)*(1.-smoothstep(whip-.6,whip+.6,e)), tip=1.-smoothstep(tuft-.6,tuft+.6,e);
  float wrap=fract((e+vV*1.1)/3.1), bead=sin(wrap*3.14159);
  float R=1.+inWhip*(.06+.035*bead)+tip*.07*(1.-e/tuft);
  float h=vV/R, ah=abs(h), aa=.55/r; // half a pixel and a little, in strand radii
  float edge=1.-smoothstep(1.-aa,1.+aa,ah);
  // a few stray fibres past the edge: fine, short, curling over, in the cord's own colour
  if(ah>1.+aa){
    if(pass==1||e<whip+2.) discard;
    float up=(ah-1.)*r, sd=h>0.?1.:-1., al=0.;
    for(int i=0;i<2;i++){ float fi=float(i), pitch=23.+fi*18., cell=floor(u/pitch), q=hash(cell*1.7+sd*9.+fi*31.), q2=hash(cell*3.1+sd*5.+fi*11.), q3=hash(cell*5.3+sd*3.+fi*7.);
      float lean=(q2-.35)*3.4, bend=(q3-.5)*.5, len=q<.34?0.:1.4+3.4*q*q, at=(cell+.5+.24*(q3-.5))*pitch, dx=u-at-lean*up-bend*up*up, slope=sqrt(1.+pow(lean+2.*bend*up,2.));
      al=max(al,(1.-smoothstep(.05,.55,abs(dx)/slope))*(1.-smoothstep(len*.45,len,up))*step(.01,len)); }
    al*=.5; if(al<.02) discard;
    gl_FragDepth=.5-vZ/4000.; o=vec4(mix(dye,crown,dark*.3)*al,al); return;
  }
  h=clamp(h,-.9995,.9995);
  float th=asin(h), z=sqrt(1.-h*h); vec3 T=normalize(vB.xyz), N=vSide*h+vFace*z, Th=vSide*z-vFace*h;
  // a yarn: round, lying across the strand at its own angle, none quite the width of the next
  float k=YARNS*th/6.28318+vB.w; k+=.17*sin(k*2.3)+.2*(noise(vec2(u*.045,k*.5))-.5);
  float id=floor(k), p=(k-id)*2.-1., ap=abs(p);
  // the cut end: yarns of slightly different length, each a little round
  float next=hash(id+3.+sign(p)), own=hash(id+3.), cut=3.*mix(own,(own+next)*.5,smoothstep(.45,1.,ap))+1.1*ap*ap+.9*noise(vec2(k*5.,1.));
  edge*=smoothstep(cut-.55,cut+.55,e);
  if(edge<.01||(pass==1)!=(edge>.995)) discard;
  vec3 Yd=normalize(T*.6524+Th*.7578), Yp=normalize(Th*.6524-T*.7578);
  float streak=noise(vec2(k*6.,u*.1+id*5.)), fine=noise(vec2(k*17.,u*.24+id*3.)), slub=noise(vec2(id*2.3,u*.03)), y1=hash(id+.5);
  float ease=1.-smoothstep(.72,1.,ap); // the two sides of a groove meet in one shade
  streak=mix(.5,streak,ease); fine=mix(.5,fine,ease); y1=mix(.5,y1,ease); slub=mix(.5,slub,ease);
  vec3 n=normalize(N+Yp*(p*(.6+.4*ap)*ease*mix(.8,1.05,y1)+(streak-.5)*.34+(fine-.5)*.3));
  float gap=1.-smoothstep(.42,1.04,ap)*mix(.42,.66,hash(floor(k+.5)+9.));
  // light from the upper left, wide and warm
  vec3 L=normalize(vec3(-.46,-.66,.6)), H=normalize(L+vec3(0,0,1));
  float lit=clamp(dot(n,L)*.5+.5,0.,1.), big=clamp(dot(N,L)*.5+.5,0.,1.);
  float tL=dot(Yd,H), sheen=pow(max(0.,1.-tL*tL),5.)*smoothstep(.1,1.,dot(N,L));
  // in the lay: deeper down in the groove, and the whole rope is round
  vec3 A=vec3(vD.xy,0.), q=vC.xyz+N; q-=A*dot(q,A); float rho=length(q); vec3 Nr=q/max(rho,1e-3);
  float groove=mix(1.,smoothstep(.5,1.85,rho),vC.w), body=mix(1.,clamp(.64+.42*dot(Nr,L),0.,1.04),vC.w);
  float s=(.04+.56*lit*lit+.3*big*big)*mix(.2,1.,gap)*mix(.04,1.,groove)*body;
  s+=sheen*.13*gap*groove*body+((streak-.5)*.17+(fine-.5)*.19+(y1-.5)*.09+(slub-.5)*.1)*(.35+.65*s);
  s+=smoothstep(.72,.95,fine)*.07*groove*lit+dark*.2*smoothstep(.72,1.,ah)*smoothstep(.1,.9,dot(N,normalize(vec3(-.5,-.85,.1))))*groove;
  s*=mix(1.,.72,smoothstep(whip+6.,whip,e)*step(whip-1.,e))*mix(1.,.8,tip*smoothstep(1.,tuft,e));
  vec3 c=ramp(deep,dye,crown,s);
  // waxed thread, wound tight
  float f=noise(vec2(u*1.1,h*9.)), ws=(.3+.5*big+.3*lit)*mix(.62,1.,smoothstep(0.,.6,bead))*mix(.94,1.04,f);
  c=mix(c,ramp(vec3(.47,.38,.27),vec3(.80,.71,.56),vec3(.92,.855,.72),ws),inWhip);
  gl_FragDepth=.5-(vZ+r*z*vFace.z)/4000.; o=vec4(c*edge,edge);
}`;
/* A last pass that smooths the steps where one cord meets another: blend along an edge, leave the rest alone. */
const FLAT = `#version 300 es
void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(p,0.,1.); }`;
const EASE = `#version 300 es
precision highp float; uniform sampler2D tex; out vec4 o;
float l(vec4 c){return dot(c,vec4(.5,.6,-.1,.5));}
void main(){
  vec2 px=1./vec2(textureSize(tex,0)), at=gl_FragCoord.xy*px; vec4 m=texture(tex,at);
  float a=l(texture(tex,at+vec2(-1,-1)*px)), b=l(texture(tex,at+vec2(1,-1)*px)), c=l(texture(tex,at+vec2(-1,1)*px)), d=l(texture(tex,at+px)), e=l(m);
  float lo=min(e,min(min(a,b),min(c,d))), hi=max(e,max(max(a,b),max(c,d))); if(hi-lo<.05){ o=m; return; }
  vec2 g=vec2(c+d-a-b,a+c-b-d); g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-6.,6.)*px;
  vec4 A=.5*(texture(tex,at-g/6.)+texture(tex,at+g/6.)), B=A*.5+.25*(texture(tex,at-g*.5)+texture(tex,at+g*.5)); float t=l(B);
  o=t<lo||t>hi?A:B;
}`;
const N = 900, F = 16;
function painter(canvas) {
  const data = new Float32Array(3 * N * 2 * F), gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, depth: false });
  if (!gl) return plain(canvas, data);
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const program = (v, f) => { const pr = gl.createProgram(); for (const s of [sh(gl.VERTEX_SHADER, v), sh(gl.FRAGMENT_SHADER, f)]) gl.attachShader(pr, s); gl.linkProgram(pr); return pr; };
  const pr = program(VERT, FRAG), ease = program(FLAT, EASE);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS) || !gl.getProgramParameter(ease, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(pr), gl.getProgramInfoLog(ease));
  const at = Object.fromEntries(["size", "r", "ground", "pass", "deep", "dye", "crown", "dark"].map((n) => [n, gl.getUniformLocation(pr, n)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, F * 4, i * 16); }
  const tex = gl.createTexture(), deep = gl.createRenderbuffer(), off = gl.createFramebuffer(); let tw = 0, th = 0;
  gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindRenderbuffer(gl.RENDERBUFFER, deep); gl.clearColor(0, 0, 0, 0);
  return {
    data,
    draw({ w, h, scale, r, ground, dyes, dark, counts }) {
      const W = Math.round(w * scale), H = Math.round(h * scale);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, off);
      if (tw !== W || th !== H) { tw = W; th = H; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, deep); }
      gl.useProgram(pr); gl.viewport(0, 0, W, H); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.uniform2f(at.size, w, h); gl.uniform1f(at.r, r); gl.uniform1f(at.ground, ground); gl.uniform1f(at.dark, dark);
      const all = (pass) => { gl.uniform1i(at.pass, pass); for (let i = 0; i < 3; i++) if (counts[i] > 1) { gl.uniform3fv(at.deep, dyes[i][0]); gl.uniform3fv(at.dye, dyes[i][1]); gl.uniform3fv(at.crown, dyes[i][2]); gl.drawArrays(gl.TRIANGLE_STRIP, i * N * 2, counts[i] * 2); } };
      gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.blendEquation(gl.MAX); all(0);
      gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); all(1);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); all(2);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.useProgram(ease); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    /* Every pass drawn once while the page loads, so the graphics driver builds them then and not as the first cord runs in. */
    warm(o) { this.draw({ ...o, counts: [8, 8, 8] }); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); },
  };
}
/* Without WebGL: the same cords, finished, painted back to front in short lengths on a plain canvas. */
function plain(canvas, data) {
  const c = canvas.getContext("2d"), css = (v) => `rgb(${v.map((x) => Math.round(x * 255))})`, mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
  return {
    data, still: true,
    draw({ w, h, scale, r, dyes, dark, counts }) {
      canvas.width = w * scale; canvas.height = h * scale; c.scale(scale, scale);
      const bits = []; for (let i = 0; i < 3; i++) for (let j = 1; j < counts[i]; j++) { const q = (i * N + j) * 2 * F, d = data, x = d[q], y = d[q + 1], e = d[q + 14]; if (x < -40 || x > w + 40) continue; const l = Math.hypot(d[q + 4], d[q + 5]) || 1; bits.push({ i, x, y, z: d[q + 2], tx: d[q + 4] / l, ty: d[q + 5] / l, k: d[q + 7], e, laid: d[q + 11] }); }
      c.filter = `blur(${r * 0.3}px)`; c.fillStyle = dark ? "rgb(0 0 0/.7)" : "rgb(60 44 26/.3)"; c.beginPath(); for (const b of bits) { if (b.e < r * 0.8) continue; c.moveTo(b.x + r * 1.3, b.y + r * 0.75); c.arc(b.x + r * 0.45, b.y + r * 0.75, r * 0.86, 0, 7); } c.fill(); c.filter = "none";
      bits.sort((a, b) => a.z - b.z);
      for (const { i, x, y, tx, ty, k, e, laid } of bits) {
        const whip = e > 8 && e < 33, [a, b, d] = whip ? [[0.5, 0.41, 0.29], [0.8, 0.71, 0.56], [0.92, 0.855, 0.72]] : dyes[i], up = ty * -0.46 - tx * -0.66, R = whip ? r * 1.07 : r, g = c.createLinearGradient(x + ty * R, y - tx * R, x - ty * R, y + tx * R), lit = (v) => { const s = clamp(0.5 - v * up * 0.62 + 0.3 * Math.sqrt(1 - v * v) - 0.12 - laid * 0.1); return css(s < 0.5 ? mix(a, b, s * 2) : mix(b, d, s * 2 - 1)); };
        for (const v of [-1, -0.6, -0.2, 0.2, 0.6, 1]) g.addColorStop((v + 1) / 2, lit(v));
        c.strokeStyle = g; c.lineWidth = 4.6; c.beginPath(); c.moveTo(x + ty * R, y - tx * R); c.lineTo(x - ty * R, y + tx * R); c.stroke();
        c.fillStyle = css(a); c.globalAlpha = 0.5; /* the dark between the yarns */
        if (whip) { c.lineWidth = 0.6; c.strokeStyle = css(a); c.globalAlpha = 0.45; c.beginPath(); c.moveTo(x + ty * R, y - tx * R); c.lineTo(x - ty * R, y + tx * R); c.stroke(); } else for (let m = 0; m < 12; m++) { const t = (((m - k) / 12) * TAU) % TAU, co = Math.cos(t), v = Math.sin(t); if (co < 0.08) continue; c.beginPath(); c.ellipse(x - ty * R * v, y + tx * R * v, 3.5, 0.75 * co + 0.25, Math.atan2(ty, tx) + Math.atan2(co * 0.85, 1), 0, 7); c.fill(); }
        c.globalAlpha = 1;
      }
    },
  };
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
/* Each cord's dye: in shadow, in plain light (the subject's own colour) and where the light lies on it. */
const DYES = {
  light: [["#04363c", "#07535b", "#3f8489"], ["#00502f", "#00965e", "#4ab688"], ["#704824", "#bd8a58", "#e2bf92"]],
  dark: [["#042a30", "#0c5f68", "#4a9499"], ["#003a24", "#00915b", "#50bb90"], ["#553419", "#b07f4f", "#dcb687"]],
};
for (const k in DYES) DYES[k] = DYES[k].map((d) => d.map(rgb));

/* ======== Where the cords lie ======== */
/* A centre line from points, as a table by distance. */
function line(points) {
  const T = [], STEP = 4; let acc = 0, next = 0, [px, py] = points[0];
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i], d = Math.hypot(x - px, y - py);
    while (next <= acc + d && d > 0) { const t = (next - acc) / d; T.push([lerp(px, x, t), lerp(py, y, t)]); next += STEP; }
    acc += d; px = x; py = y;
  }
  const at = (s, o) => { const f = Math.max(0, Math.min(T.length - 1.001, s / STEP)), i = f | 0, t = f - i, a = T[i], b = T[Math.min(i + 1, T.length - 1)]; o[0] = lerp(a[0], b[0], t); o[1] = lerp(a[1], b[1], t); const A = T[Math.max(0, i - 2)], B = T[Math.min(T.length - 1, i + 3)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; o[2] = dx / l; o[3] = dy / l; return o; };
  return { at, length: acc };
}
const bezier = (a, b, c, d, n = 160) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, m = 1 - t; return [0, 1].map((k) => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]); });

const PARTS = [
  { aim: "decide what to build", title: "Close enough to users to know what’s worth building.", text: "At Optegra, split tests and dashboards guided what the engineers built next.", link: "The Optegra story", ink: "light-dark(#07535b,#4fc4cd)" },
  { aim: "build it well", title: "Knowing it well enough that people can rely on it.", text: "Six months from never writing C# to shipping production code, in a pricing engine of around 70 projects.", link: "The BNP Paribas story", ink: "var(--green)" },
  { aim: "get it used", title: "All the way, from first idea to how it gets used.", text: "Threshold, from 57 user stories to a live site.", link: "The Threshold case study", ink: "light-dark(#a2683a,#d7a273)" },
];
const HREF = ["/work/optegra", "/work/bnp-paribas", "/projects/threshold"];
const aim = (i) => `<button type="button" class="aim" data-i="${i}" aria-pressed="false" style="--pen-ink:${PARTS[i].ink}">${PARTS[i].aim}</button>`;

Board.addSwitch({ key: "headed", label: "Where I’m headed", options: [["rope", "Rope"], ["type", "Type only"]], value: "rope", onChange() { state.kick?.(); } });

const state = { front: null, pull: [0, 0, 0], vel: [0, 0, 0], on: -1, latched: -1, hold: null, at: [0, 0, 0], side: [0, 0, 0], out: [[0, 0], [0, 0], [0, 0]] };

Board.section("headed", {
  init(el) {
    const heading = $(".heading", el).outerHTML;
    el.classList.remove("section");
    el.innerHTML = `<div class="hd"><canvas class="hd__rope" aria-hidden="true"></canvas><div class="frame hd__frame">${heading}
      <p class="hd__say">I’m working towards the judgement, depth and range to be trusted to <span class="hd__keep">${aim(0)},</span> ${aim(1)} and <span class="hd__keep">${aim(2)}.</span></p>
      <ol class="hd__parts">${PARTS.map((p, i) => `<li class="part" data-i="${i}" style="--pen-ink:${p.ink}"><h3>${p.title}</h3><p>${p.text}</p><a class="pen" href="https://eliasb.dev${HREF[i]}">${p.link} <span aria-hidden="true">→</span></a></li>`).join("")}</ol></div></div>`;
    this.stage = $(".hd", el); this.canvas = $("canvas", el); this.parts = $$(".part", el); this.aims = $$(".aim", el);
    this.paint = painter(this.canvas); this.still = !!this.paint.still;
    state.kick = () => this.kick();
    /* A phrase draws its strand out while it is pointed at or has focus; pressed, the strand stays out. */
    const want = () => { const was = state.on; state.on = state.hold ? state.hold.i : this.over ?? (state.latched >= 0 ? state.latched : -1); if (was !== state.on) { this.aims.forEach((a, i) => a.setAttribute("aria-pressed", state.latched === i)); el.toggleAttribute("data-out", state.on >= 0); this.parts.forEach((p, i) => p.toggleAttribute("data-on", i === state.on)); this.aims.forEach((p, i) => p.toggleAttribute("data-on", i === state.on)); } else this.aims.forEach((a, i) => a.setAttribute("aria-pressed", state.latched === i)); this.kick(); };
    this.want = want;
    this.aims.forEach((a, i) => {
      a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { this.over = i; want(); } });
      a.addEventListener("pointerleave", () => { this.over = undefined; want(); });
      a.addEventListener("focus", () => { if (a.matches(":focus-visible")) { this.over = i; want(); } });
      a.addEventListener("blur", () => { this.over = undefined; want(); });
      a.addEventListener("click", () => { state.latched = state.latched === i ? -1 : i; if (state.latched < 0) this.over = undefined; want(); const p = this.parts[i].getBoundingClientRect(); if (!this.wide && !this.type && state.latched === i && (p.top < 60 || p.bottom > innerHeight - 20)) scrollBy({ top: p.top - innerHeight * 0.36, behavior: Board.env.reduced ? "auto" : "smooth" }); });
    });
    /* Reached by keyboard before the rope is laid, the scene finishes, so nothing has focus that has not arrived. */
    el.addEventListener("focusin", (e) => { if (!this.wide || this.type || !e.target.matches(":focus-visible")) return; const end = el.getBoundingClientRect().bottom - innerHeight; if (Math.abs(end) > 2) scrollBy(0, end); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && state.latched >= 0) { state.latched = -1; this.over = undefined; want(); } });
    /* Taking hold of a cord. */
    const c = this.canvas, spot = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener("pointermove", (e) => {
      const p = spot(e);
      if (state.hold) { state.hold.to = p; this.kick(); return; }
      if (e.pointerType === "mouse") c.style.cursor = this.find(p) ? "grab" : "";
    });
    c.addEventListener("pointerdown", (e) => {
      const p = spot(e), f = this.find(p, e.pointerType === "mouse" ? 4 : 12); if (!f) { if (state.latched >= 0) { state.latched = -1; want(); } return; }
      e.preventDefault(); c.setPointerCapture(e.pointerId); c.style.cursor = "grabbing"; state.hold = { i: f.i, s: f.s, from: p, to: p, t: performance.now() }; state.at[f.i] = f.s; want();
    });
    const drop = (e) => { const h = state.hold; if (!h) return; state.hold = null; c.style.cursor = ""; const tap = e.type === "pointerup" && performance.now() - h.t < 320 && Math.hypot(h.to[0] - h.from[0], h.to[1] - h.from[1]) < 7; state.latched = tap && state.latched !== h.i ? h.i : -1; want(); };
    c.addEventListener("pointerup", drop); c.addEventListener("pointercancel", drop);
    new MutationObserver(() => this.kick()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  },
  find([x, y], slop = 4) { /* the front-most cord under a point */
    let best = null; const r = this.r;
    for (let i = 0; i < 3; i++) for (let j = 0, o = i * N * 2 * F, d = this.paint?.data; d && j < this.counts[i]; j += 2) { const q = o + j * 2 * F, dist = Math.hypot(d[q] - x, d[q + 1] - y); if (dist < r + slop && (!best || d[q + 2] - dist > best.z)) best = { i, s: this.sAt[i][j], z: d[q + 2] - dist }; }
    return best;
  },
  measure(el, env) {
    const type = document.documentElement.dataset.headed === "type", wide = env.vw >= 1025; this.wide = wide; this.type = type;
    el.classList.toggle("is-wide", wide); el.classList.toggle("is-type", type);
    this.room = type || !wide || env.reduced || this.still ? 0 : Math.round(env.vh * 1.5);
    el.style.setProperty("--hd-room", this.room + "px");
    if (type) return;
    const box = this.stage.getBoundingClientRect(), frame = $(".hd__frame", el).getBoundingClientRect(), y0 = box.top;
    this.w = env.vw; const rows = this.parts.map((p) => { const r = p.getBoundingClientRect(), h = p.firstElementChild.getBoundingClientRect(); return { top: r.top - y0, bottom: r.bottom - y0, left: r.left, right: r.right, h: h.bottom - h.top, mid: h.top - y0 + h.height / 2 }; });
    if (wide) {
      const u = Math.max(0.82, Math.min(1.12, Math.min(env.vw / 1432, env.vh / 850))), say = $(".hd__say", el).getBoundingClientRect();
      this.top = Math.max(0, say.bottom - y0 - 6); this.h = box.height - this.top; this.r = 25 * u; this.lay = 13.4 * this.r;
      const x = frame.left + 408 * u, ys = rows.map((r) => r.mid - this.top);
      this.ends = [[x + 16 * u, ys[0] - 2], [x - 14 * u, ys[1]], [x + 34 * u, ys[2] + 2]];
      const a = this.ends[1], end = env.vw + 130;
      this.line = line(bezier(a, [a[0] + 400 * u, a[1] + 26 * u], [end - 420 * u, a[1] + 40 * u], [end, a[1] - 128 * u]));
      this.rest = 372 * u; this.S = this.line.length; this.pullAt = this.S - 420 * u;
    } else {
      /* Down the left of the words; each part gives its cord from the right; then off the right edge. */
      this.top = 0; this.h = box.height; this.r = 14; this.lay = 13.4 * this.r;
      const x = 46, b = 46; this.joins = []; const ys = rows.map((r) => r.top - 30), turn = rows[2].bottom + 26;
      const down = [[x, ys[0] + b], [x, turn]], sweep = bezier([x, turn], [x, turn + 92], [x + 70, turn + 104], [x + 170, turn + 96], 60), off = bezier([x + 170, turn + 96], [x + 262, turn + 89], [env.vw - 60, turn + 60], [env.vw + 60, turn + 28], 60);
      this.line = line([...down, ...sweep.slice(1), ...off.slice(1)]); this.S = this.line.length;
      this.entry = ys.map((y, i) => { const right = Math.min(env.vw - 34 - [0, 46, 18][i], rows[i].right), L = line([[right, y + 3], ...bezier([right - 40, y], [x + 150, y - 5 + i * 4], [x + 2, y - 10], [x, y + b], 60)]); return { L, s: y - ys[0] }; });
      /* the twist is timed so that each cord joins at the back of the others and comes round to the front */
      const [, e1, e2] = this.entry.map((e) => e.s + this.r * 2.2), gap = e2 - e1; this.lay = gap / (Math.max(0, Math.ceil(gap / this.lay - 1)) + 5 / 6); this.off = (-TAU * e1) / this.lay;
      this.pullAt = null; this.rows = rows; this.turn = turn;
    }
    const cs = this.canvas.style; cs.top = this.top + "px"; cs.left = -box.left + "px"; cs.width = this.w + "px"; cs.height = this.h + "px";
    state.front = null;
    if (!this.warmed) { this.warmed = true; this.paint.warm?.({ w: this.w, h: this.h, scale: 2, r: this.r, ground: this.r * 2.155, dyes: DYES.light, dark: 0 }); }
  },
  /* Where a strand drawn out by its button leaves the rope: where it passes over the side it is drawn to, so that it goes
     out in front of the others and back in behind them, nearest the middle of what is laid. */
  crown(i) {
    const p = state.front ?? 1, g = this.wide ? this.across(p) : this.down(p), lay = this.lay, up = this.wide ? [TAU / 4, -TAU / 12, (7 * TAU) / 12][i] : (i * TAU) / 3 + this.off, from = this.wide ? g.front : 0;
    const near = this.wide ? this.pullAt : this.entry[i].s + this.r * 11, z = from - (up / TAU) * lay + (this.wide && i === 2 ? -lay : lay) / 4;
    return z + Math.round((near - z) / lay) * lay;
  },
  kick() { if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame((t) => this.step(t)); } },
  frame(top, env) { this.topNow = top; if (this.type) { this.aims.forEach((a, i) => a.style.setProperty("--drawn", env.reduced ? 1 : span((env.vh * 0.8 - top - 150 - i * 34) / (env.vh * 0.5), 0, 1))); return; } this.aims.forEach((a) => a.style.removeProperty("--drawn")); this.kick(); },
  /* The scroll says where the lay should be; it gets there with a little weight, so a wheel's steps don't show. */
  step(t) {
    this.raf = 0; if (this.type || !this.line) return;
    const env = Board.env, dt = this.last ? Math.min(0.034, (t - this.last) / 1000) : 0.016; this.last = t;
    const p = env.reduced || this.still ? 1 : this.wide ? clamp((env.vh * 0.3 - this.topNow) / (env.vh * 0.3 + this.room * 0.95)) : clamp((env.vh * 0.74 - this.topNow) / this.h);
    if (state.front === null || env.reduced) state.front = p; else state.front += (p - state.front) * (1 - Math.exp(-dt * 11));
    if (Math.abs(p - state.front) < 0.0004) state.front = p;
    let moving = state.front !== p;
    for (let i = 0; i < 3; i++) {
      const goal = state.on === i ? 1 : 0, held = state.hold?.i === i;
      if (env.reduced) state.pull[i] = goal;
      else { const a = (goal - state.pull[i]) * (goal ? 120 : 95) - state.vel[i] * (goal ? 17 : 14); state.vel[i] += a * dt; state.pull[i] += state.vel[i] * dt; if (Math.abs(goal - state.pull[i]) < 0.002 && Math.abs(state.vel[i]) < 0.02) { state.pull[i] = goal; state.vel[i] = 0; } else moving = true; }
      const want = held ? [state.hold.to[0] - state.hold.from[0], state.hold.to[1] - state.hold.from[1]] : [0, 0], o = state.out[i];
      for (const k of [0, 1]) { if (goal || state.pull[i] < 0.02) { const was = o[k]; o[k] += ((goal ? want[k] : 0) - o[k]) * (env.reduced ? 1 : 1 - Math.exp(-dt * 20)); if (Math.abs(o[k] - was) > 0.05) moving = true; } }
      if (!held && goal && state.atHeld !== i && !state.at[i]) state.at[i] = this.crown(i);
      if (held) { /* taken by its front, it goes out over the side it is pulled to */
        const c = this.line.at(state.hold.s, [0, 0, 0, 0]), n = (this.wide ? 1 : 1) * (o[0] * c[3] - o[1] * c[2]) / (this.r * 2.5), q = (this.lay / 4) * Math.max(-1, Math.min(1, n));
        state.side[i] = q; state.at[i] = state.hold.s + q; state.atHeld = i; } else if (!goal && state.pull[i] < 0.02) { state.at[i] = 0; state.side[i] = 0; if (state.atHeld === i) state.atHeld = -1; }
    }
    this.draw(state.front);
    if (moving) this.raf = requestAnimationFrame((n) => this.step(n)); 
  },
  draw(p) {
    const g = this.wide ? this.across(p) : this.down(p), dark = document.documentElement.dataset.theme === "dark" ? 1 : 0;
    this.counts = [0, 1, 2].map((i) => this.lie(i, g));
    this.paint.draw({ w: this.w, h: this.h, scale: Math.min(2, Math.max(2, devicePixelRatio)), r: this.r, ground: this.r * 2.155, dyes: DYES[dark ? "dark" : "light"], dark, counts: this.counts });
  },
  /* Wide: the cords run in from the right, ends first, each to its own words; then the lay comes back along them. */
  across(p) {
    const S = this.S, come = [0, 1, 2].map((i) => { const t = span(p, 0.0 + i * 0.05, 0.27 + i * 0.05); return 1 - Math.pow(1 - t, 2.2); });
    const t = span(p, 0.3, 1), front = lerp(S + 260, this.rest, t * (1.35 - 0.35 * t)); /* slows as it nears home */
    this.parts.forEach((el, i) => { el.style.opacity = span(come[i], 0.86, 1); });
    return { front, from: come.map((c) => (1 - c) * (S + 40)), to: [S, S, S] };
  },
  /* Narrow: the cords hang down beside the words, and the lay follows the reader down. */
  down(p) {
    this.parts.forEach((el) => { el.style.opacity = 1; });
    const y = p * this.h, y0 = this.line.at(0, [0, 0, 0, 0])[1], past = y - this.turn, front = past > 0 ? this.turn - y0 + past * ((this.S + 60 - this.turn + y0) / 120) : y - y0;
    return { front, tail: this.S };
  },
  /* One cord's points into the buffer: where it is, which way it runs, how it is turned, how far into the lay. */
  lie(i, g) {
    const d = this.paint.data, r = this.r, A = r * 1.155, lay = this.lay, wide = this.wide, c = [0, 0, 0, 0], STEP = wide ? 3.2 : 2.6, base = i * N * 2 * F, sAt = (this.sAt ||= [[], [], []])[i];
    const YC = -12 * 0.64 / (TAU * r), ROLL = -12 / lay * 0.5, TURN = wide ? (-12 * g.front) / lay : 0, up0 = wide ? [TAU / 4, -TAU / 12, (7 * TAU) / 12][i] : this.off + (i * TAU) / 3;
    const ent = wide ? null : this.entry[i], s0 = wide ? g.from[i] : ent.s - ent.L.length, s1 = wide ? g.to[i] : Math.max(s0, g.tail);
    let n = Math.min(N, Math.floor((s1 - s0) / STEP) + 1); if (n < 4) return 0;
    const P = (this.P ||= new Float32Array(N * 9));
    for (let j = 0; j < n; j++) {
      const s = s0 + j * STEP, o = j * 9; sAt[j] = s;
      let x, y, tx, ty, w, ox = 0, oy = 0, open = 0;
      if (wide) {
        this.line.at(s, c); [x, y, tx, ty] = c;
        const loose = g.front - s, E = this.ends[i], E1 = this.ends[1];
        if (loose > 0) {
          const L = Math.max(this.rest, g.front), q = clamp(loose / L), k = smooth(Math.pow(clamp(loose / Math.min(L, r * 21)), 0.92));
          ox = (E[0] - E1[0]) * k; oy = (E[1] - E1[1]) * k * (1 - 0.6 * smooth((s - this.rest * 0.6) / (this.S - this.rest * 0.6)));
          /* slack: a long bend, and a shorter one that remembers the twist */
          const slack = Math.min(L, r * 40) * 0.026 + 6, e = smooth(loose / (r * 9)) * smooth((L - loose) / (r * 6)); oy += e * (slack * Math.sin((L - loose) / (r * 5.6) + [0.3, 2.9, 4.6][i]) + 3.5 * Math.sin((L - loose) / (r * 1.75) + i * 2.1));
          w = 1 - smooth((k * Math.abs(E[1] - E1[1] || this.ends[2][1] - E1[1])) / (r * 2.5)); w += (1 - w) * 0.14 * smooth(loose / (r * 5)) * Math.exp(-loose / (r * 7));
        } else w = 1;
      } else {
        const own = s - ent.s; if (own < 0) { ent.L.at(ent.L.length + own, c); } else this.line.at(s, c); [x, y, tx, ty] = c;
        const joined = smooth((own + r * 1.5) / (r * 5)); w = joined;
        const loose = s - g.front; if (loose > 0) open = 1 - Math.exp(-Math.pow(loose / 60, 2));
      }
      /* round the centre */
      const rel = s - g.front, far = wide ? rel < 0 : rel > 0, psi = up0 + (TAU * ((far ? Math.sign(rel) * 1.2 * r * (1 - Math.exp(-Math.abs(rel) / (1.2 * r))) : rel) + (wide ? 0 : g.front))) / lay; let R = A, dz = 0, laid = w, px = 0, py = 0;
      if (!wide) { const third = smooth((s - this.entry[2].s + r * 1.5) / (r * 5)), second = smooth((s - this.entry[1].s + r * 1.5) / (r * 5)); R = lerp(lerp(0, r, second), A, third); if (i === 2) R = A * third; laid *= (0.25 + 0.75 * (R / A)) * (1 - 0.8 * open); R *= 1 + 0.6 * open; if (R < 1) laid = 0; else laid *= smooth(R / r); }
      const ang = wide ? psi : psi + (i === 1 ? (TAU / 6) * (1 - smooth((s - this.entry[2].s + r * 1.5) / (r * 5))) : 0);
      /* a strand drawn out, and the others easing apart round where it was */
      for (let m = 0; m < 3; m++) {
        const q = state.pull[m]; if (q < 0.001 && q > -0.001) continue;
        const half = r * 5.2, away = Math.abs(s - state.at[m]), b = smooth(1 - away / half), f = smooth(1.15 - away / (half * 1.7));
        if (m === i) {
          const way = wide ? (i === 2 ? 1 : -1) : 1, far = r * (wide ? 1.5 + 2.6 * w : 0.4 + 1.8 * w), o2 = state.out[m], held = Math.hypot(o2[0], o2[1]) > 1;
          let ux = -ty * way * far, uy = tx * way * far; if (!wide) { ux = Math.abs(ux) > 1 ? Math.abs(ux) : ux; }
          if (held) { const lim = r * 8, l = Math.hypot(o2[0], o2[1]), z = lim * (1 - Math.exp(-l / lim)) / l; ux = ux * 0.25 + o2[0] * z; uy = uy * 0.25 + o2[1] * z; }
          px += ux * b * q; py += uy * b * q; px -= tx * state.side[m] * 0.45 * b * q; py -= ty * state.side[m] * 0.45 * b * q; dz += r * 1.5 * b * q; R *= 1 - Math.min(1, q) * b * 0.94; laid *= 1 - Math.min(1, Math.max(0, q)) * smooth(b * 2.6);
        } else { const way = wide ? (m === 2 ? -1 : 1) : -1; R *= 1 + 0.16 * f * q; px += -ty * way * r * 0.55 * f * q; py += tx * way * r * 0.55 * f * q; laid *= 1 - 0.45 * f * Math.min(1, Math.max(0, q)); }
      }
      const hu = Math.sin(ang) * R * w, hz = Math.cos(ang) * R * w;
      P[o] = x + ox + px + ty * hu; P[o + 1] = y + oy + py - tx * hu; if (wide && P[o + 1] < r * 2.3) P[o + 1] = r * 1.2 + r * 1.1 * Math.exp((P[o + 1] - r * 2.3) / (r * 1.1)); /* never up over the statement */
      P[o + 2] = hz + dz - (1 - w) * (A * 0.9 + (wide && i === 2 ? r * 1.7 : 0)); /* loose, the third cord lies under the other two */
      P[o + 3] = (ty * hu) / r; P[o + 4] = (-tx * hu) / r; P[o + 5] = hz / r; P[o + 6] = laid; P[o + 7] = tx; P[o + 8] = ty;
    }
    /* length along the cord, kept still where it is laid, and from its cut end */
    let len = 0; const L = (this.L ||= new Float32Array(N)); L[0] = 0;
    for (let j = 1; j < n; j++) { const a = (j - 1) * 9, b = j * 9; len += Math.hypot(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]); L[j] = len; }
    for (let j = 0; j < n; j++) {
      const o = j * 9, a = Math.max(0, j - 1) * 9, b = Math.min(n - 1, j + 1) * 9, s = s0 + j * STEP, loose = wide ? Math.max(0, g.front - s) : Math.max(0, s - g.front);
      const along = wide ? L[j] - len - s0 * 1.0 : L[j], phase = YC * along + TURN + (wide ? -1 : 1) * ROLL * loose, q = base + j * 2 * F;
      for (let k = 0; k < 2; k++) {
        const v = q + k * F;
        d[v] = P[o]; d[v + 1] = P[o + 1]; d[v + 2] = P[o + 2]; d[v + 3] = k ? 1 : -1;
        d[v + 4] = P[b] - P[a]; d[v + 5] = P[b + 1] - P[a + 1]; d[v + 6] = P[b + 2] - P[a + 2]; d[v + 7] = phase + i * 5 + 200;
        d[v + 8] = P[o + 3]; d[v + 9] = P[o + 4]; d[v + 10] = P[o + 5]; d[v + 11] = P[o + 6];
        d[v + 12] = P[o + 7]; d[v + 13] = P[o + 8]; d[v + 14] = L[j]; d[v + 15] = along + 3000;
      }
    }
    return n;
  },
});
})();
