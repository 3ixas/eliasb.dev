import { MOST, STRIDE, vertices as room, YARNS } from "@/components/site/rope-build";

/*
 * How Where I'm headed's rope is drawn (calm climb): each cord is a strip of triangles along its middle line, and a small
 * shader works out, at each pixel, the light on every yarn and which cord is in front. WebGL 2 alone, no library. Without
 * it, or once its context is lost, the same cords are painted finished on a plain canvas, back to front in short lengths.
 */

type Colour = readonly [number, number, number];
type Dye = readonly [Colour, Colour, Colour];
/** What to draw: the canvas's size in CSS px, the cords' radius, how many points each cord has, and the theme. */
export type Picture = { width: number; height: number; r: number; counts: readonly number[]; dark: boolean };

/** The canvas's pixels to one of the page's, fewer only on a window so large that twice would be too many. */
const pixels = ({ width, height }: Picture) => Math.min(2, Math.sqrt(10_000_000 / (width * height)));
/** How far below the rope's middle the ground lies, in cord radii. */
const GROUND = 2.155;

const rgb = (hex: string): Colour => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as unknown as Colour;
const dye = (deep: string, plain: string, lit: string): Dye => [rgb(deep), rgb(plain), rgb(lit)];
/** Each cord's dye: in shadow, in plain light (its subject's own colour) and where the light lies on it. */
const DYES = {
  light: [dye("#04363c", "#07535b", "#3f8489"), dye("#00502f", "#00965e", "#4ab688"), dye("#704824", "#bd8a58", "#e2bf92")],
  dark: [dye("#042a30", "#0c5f68", "#4a9499"), dye("#003a24", "#00915b", "#50bb90"), dye("#553419", "#b07f4f", "#dcb687")],
} as const;
/** The waxed thread each cut end is whipped with. */
const THREAD: Dye = [[0.5, 0.41, 0.29], [0.8, 0.71, 0.56], [0.92, 0.855, 0.72]];

/* ---- With WebGL ---- */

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
const float YARNS=${YARNS}.;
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

type Parallel = { COMPLETION_STATUS_KHR: number };
const UNIFORMS = ["size", "r", "ground", "pass", "deep", "dye", "crown", "dark"] as const;
/** The order a frame is drawn in: the shadows, the cords, their soft edges and stray fibres over them, and the smoothing. */
const PASSES = ["shadow", "solid", "edge", "ease"] as const;
type Pass = (typeof PASSES)[number];

export type Ink = {
  /** The vertices the next picture is drawn from (rope-build.ts writes them). */
  vertices: Float32Array;
  /** Whether the shaders are compiled, asked without waiting for them. */
  ready: () => boolean;
  /** What the graphics driver builds at its first draw, in pieces to be done when nothing moves. */
  warm: readonly (() => void)[];
  draw: (picture: Picture) => void;
  stop: () => void;
};

/** The rope's drawing on this canvas, its shaders compiling; null where there is no WebGL 2. */
export function ropeInk(canvas: HTMLCanvasElement): Ink | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, depth: false });
  if (!gl) return null;
  const parallel = gl.getExtension("KHR_parallel_shader_compile") as Parallel | null;
  const program = (vertex: string, fragment: string) => {
    const made = gl.createProgram();
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    return made;
  };
  const cords = program(VERT, FRAG);
  const ease = program(FLAT, EASE);
  const vertices = room();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices.byteLength, gl.DYNAMIC_DRAW);
  for (let at = 0; at < 4; at++) {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 4, gl.FLOAT, false, STRIDE * 4, at * 16);
  }
  // The cords are drawn off the canvas, with a depth of their own, and smoothed on to it.
  const sheet = gl.createTexture();
  const depth = gl.createRenderbuffer();
  const off = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, sheet);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  let sized = "";
  const size = (wide: number, high: number) => {
    if (sized === `${wide}:${high}`) return;
    sized = `${wide}:${high}`;
    canvas.width = wide;
    canvas.height = high;
    gl.bindFramebuffer(gl.FRAMEBUFFER, off);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, wide, high, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, wide, high);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sheet, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
  };

  let places: Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null> | null = null;
  const draw = ({ width, height, r, counts, dark }: Picture, passes: readonly Pass[]) => {
    places ??= Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(cords, name)])) as NonNullable<typeof places>;
    const at = places;
    const scale = pixels({ width, height, r, counts, dark });
    const [wide, high] = [Math.round(width * scale), Math.round(height * scale)];
    size(wide, high);
    gl.viewport(0, 0, wide, high);
    gl.bindFramebuffer(gl.FRAMEBUFFER, off);
    gl.depthMask(true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(cords);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices);
    gl.uniform2f(at.size, width, height);
    gl.uniform1f(at.r, r);
    gl.uniform1f(at.ground, r * GROUND);
    gl.uniform1f(at.dark, dark ? 1 : 0);
    const all = (pass: number) => {
      gl.uniform1i(at.pass, pass);
      DYES[dark ? "dark" : "light"].forEach(([deep, plain, lit], cord) => {
        if (counts[cord] < 2) return;
        gl.uniform3fv(at.deep, deep);
        gl.uniform3fv(at.dye, plain);
        gl.uniform3fv(at.crown, lit);
        gl.drawArrays(gl.TRIANGLE_STRIP, cord * MOST * 2, counts[cord] * 2);
      });
    };
    for (const pass of passes) {
      if (pass === "shadow") {
        // Where two shadows meet the darker is kept, and they do not add up.
        gl.enable(gl.BLEND);
        gl.disable(gl.DEPTH_TEST);
        gl.blendEquation(gl.MAX);
        all(0);
        gl.blendEquation(gl.FUNC_ADD);
      } else if (pass === "solid") {
        gl.disable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        all(1);
      } else if (pass === "edge") {
        gl.enable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        all(2);
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.disable(gl.BLEND);
        gl.disable(gl.DEPTH_TEST);
        gl.useProgram(ease);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }
  };
  return {
    vertices,
    ready: () => !parallel || [cords, ease].every((one) => gl.getProgramParameter(one, parallel.COMPLETION_STATUS_KHR)),
    warm: PASSES.map((pass) => () => {
      draw({ width: 8, height: 8, r: 2, counts: [4, 4, 4], dark: false }, [pass]);
      gl.flush();
    }),
    draw: (picture) => draw(picture, PASSES),
    stop: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/* ---- Without it ---- */

const css = (colour: readonly number[]) => `rgb(${colour.map((part) => Math.round(part * 255)).join(" ")})`;
const mix = (a: Colour, b: Colour, t: number) => a.map((part, at) => part + (b[at] - part) * t);
const TAU = Math.PI * 2;
/** Where a cut end's yarns stop and its whipping starts, and where that ends, in px from the end (the shader's `tuft` and `whip`). */
const TUFT = 8;
const WHIP = 33;

/** Paints the cords on a plain canvas, from the same vertices. */
export function paintRope(canvas: HTMLCanvasElement, vertices: Float32Array, { width, height, r, counts, dark }: Picture) {
  const scale = pixels({ width, height, r, counts, dark });
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const on = canvas.getContext("2d");
  if (!on) return;
  on.scale(scale, scale);
  type Bit = { cord: number; x: number; y: number; z: number; tx: number; ty: number; phase: number; laid: number; end: number };
  const bits: Bit[] = [];
  counts.forEach((count, cord) => {
    for (let j = 1; j < count; j++) {
      const at = (cord * MOST + j) * 2 * STRIDE;
      const [x, y, z, , dx, dy, , phase] = vertices.subarray(at, at + 8);
      if (x < -40 || x > width + 40) continue;
      const run = Math.hypot(dx, dy) || 1;
      bits.push({ cord, x, y, z, tx: dx / run, ty: dy / run, phase, laid: vertices[at + 11], end: vertices[at + 14] });
    }
  });

  // One soft shadow on the ground, down and to the right.
  on.filter = `blur(${r * 0.3}px)`;
  on.fillStyle = dark ? "rgb(0 0 0 / 0.7)" : "rgb(60 44 26 / 0.3)";
  on.beginPath();
  for (const { x, y, end } of bits) {
    if (end < r * 0.8) continue;
    on.moveTo(x + r * 1.3, y + r * 0.75);
    on.arc(x + r * 0.45, y + r * 0.75, r * 0.86, 0, 7);
  }
  on.fill();
  on.filter = "none";

  bits.sort((a, b) => a.z - b.z);
  for (const { cord, x, y, tx, ty, phase, laid, end } of bits) {
    const whipped = end > TUFT && end < WHIP;
    const [deep, plain, lit] = whipped ? THREAD : DYES[dark ? "dark" : "light"][cord];
    const half = whipped ? r * 1.07 : r;
    const across = () => {
      on.beginPath();
      on.moveTo(x + ty * half, y - tx * half);
      on.lineTo(x - ty * half, y + tx * half);
      on.stroke();
    };
    // Round, with the light from the upper left.
    const facing = tx * 0.66 - ty * 0.46;
    const shade = on.createLinearGradient(x + ty * half, y - tx * half, x - ty * half, y + tx * half);
    for (const v of [-1, -0.6, -0.2, 0.2, 0.6, 1]) {
      const light = Math.min(1, Math.max(0, 0.38 - v * facing * 0.62 + 0.3 * Math.sqrt(1 - v * v) - laid * 0.1));
      shade.addColorStop((v + 1) / 2, css(light < 0.5 ? mix(deep, plain, light * 2) : mix(plain, lit, light * 2 - 1)));
    }
    on.strokeStyle = shade;
    on.lineWidth = 4.6;
    across();
    on.strokeStyle = on.fillStyle = css(deep);
    if (whipped) {
      on.globalAlpha = 0.45;
      on.lineWidth = 0.6;
      across();
    } else {
      // The dark between the yarns.
      on.globalAlpha = 0.5;
      for (let yarn = 0; yarn < YARNS; yarn++) {
        const round = ((yarn - phase) / YARNS) * TAU;
        const near = Math.cos(round);
        const v = Math.sin(round);
        if (near < 0.08) continue;
        on.beginPath();
        on.ellipse(x - ty * half * v, y + tx * half * v, 3.5, 0.75 * near + 0.25, Math.atan2(ty, tx) + Math.atan2(near * 0.85, 1), 0, 7);
        on.fill();
      }
    }
    on.globalAlpha = 1;
  }
}
