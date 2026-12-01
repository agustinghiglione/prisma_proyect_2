import { useEffect, useRef, useState } from 'react';

/**
 * Prisma de vidrio en WebGL: un haz dorado (la consulta) entra al prisma y sale
 * abierto en un rayo por cada área de Prisma. El recorrido de cada rayo se
 * calcula con la ley de Snell (refracción real, con reflexión interna total si
 * corresponde) y el vidrio tiene bisel, profundidad, brillo y refracción de lo
 * que hay detrás. El cursor mueve la luz y gira un poco el prisma.
 * Adaptado de "Glass Prism Hero" (21st.dev, romanvasnev): sin texto en la
 * escena, sin scroll fijo y con los colores de las áreas en vez del espectro.
 * Sin WebGL (o con movimiento reducido sin soporte) se muestra `respaldo`.
 */
export interface Rayo {
  color: string;
  nombre: string;
}

interface Props {
  rayos: Rayo[];
  activo: number | null;
  respaldo?: React.ReactNode;
  className?: string;
}

const MAX = 8;

const FS = `precision highp float;
#define NR ${MAX}
uniform vec2 uRes;uniform float uDpr,uFade;
uniform vec3 uBg,uFg,uIn;
uniform vec2 uV0,uV1,uV2;uniform float uRound;uniform vec2 uDepth;
uniform vec2 uS,uE,uDir0;
uniform vec2 uX[NR];uniform vec2 uD[NR];uniform float uOk[NR];uniform vec3 uC[NR];uniform float uI[NR];
uniform vec2 uShift,uC0;uniform float uHeadIn,uFanLen;

float sdTri(vec2 p,vec2 p0,vec2 p1,vec2 p2){
  vec2 e0=p1-p0,e1=p2-p1,e2=p0-p2,v0=p-p0,v1=p-p1,v2=p-p2;
  vec2 pq0=v0-e0*clamp(dot(v0,e0)/dot(e0,e0),0.,1.);
  vec2 pq1=v1-e1*clamp(dot(v1,e1)/dot(e1,e1),0.,1.);
  vec2 pq2=v2-e2*clamp(dot(v2,e2)/dot(e2,e2),0.,1.);
  float s=sign(e0.x*e2.y-e0.y*e2.x);
  vec2 d=min(min(vec2(dot(pq0,pq0),s*(v0.x*e0.y-v0.y*e0.x)),vec2(dot(pq1,pq1),s*(v1.x*e1.y-v1.y*e1.x))),vec2(dot(pq2,pq2),s*(v2.x*e2.y-v2.y*e2.x)));
  return -sqrt(d.x)*sign(d.y);
}
float prism(vec2 p){return sdTri(p,uV0,uV1,uV2)-uRound;}
float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}
float dotMask(vec2 p){vec2 g=vec2(22.,22.);vec2 q=mod(p+g*.5,g)-g*.5;return 1.-smoothstep(.5,1.3,length(q));}
vec3 scene(vec2 p){return mix(uBg,uFg,.10*dotMask(p));}

vec3 beams(vec2 p,out float gold){
  vec3 L=vec3(0.);
  vec2 head=uS+uDir0*uHeadIn;
  float di=seg(p,uS,head);
  float wi=exp(-di*di/5.)+.25*exp(-di*di/160.);
  gold=wi;L+=uIn*wi*1.1;
  for(int i=0;i<NR;i++){
    if(uOk[i]<.5)continue;
    vec2 q=p-uX[i];float t=dot(q,uD[i]);
    if(t<0.)continue;
    float d=abs(q.x*uD[i].y-q.y*uD[i].x);
    float w=2.2+t*.035;
    float f=(exp(-d*d/(w*w))+.3*exp(-d*d/(w*w*14.)))*smoothstep(uFanLen,uFanLen-120.,t)/(1.+t*.0009);
    L+=uC[i]*f*uI[i]*1.25;
  }
  return L*uFade;
}
vec3 inner(vec2 p){
  vec3 L=vec3(0.);
  if(uFanLen<=0.)return L;
  for(int i=0;i<NR;i++){if(uOk[i]<.5)continue;float d=seg(p,uE,uX[i]);L+=mix(uIn,uC[i],.7)*exp(-d*d/4.)*.35*uI[i];}
  float de=length(p-uE);L+=uIn*exp(-de*de/110.)*.8;
  return L*uFade;
}
vec3 luz(vec3 base,vec3 B,float k){
  float I=max(B.r,max(B.g,B.b));
  vec3 hue=B/max(I,1e-4);
  return mix(base,hue,clamp(I*k,0.,.92));
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;
  float aa=.8/uDpr+.35;
  float dF=prism(p);
  float dH=dF;for(int k=1;k<=4;k++){dH=min(dH,prism(p-uDepth*float(k)*.25));}
  float gold;vec3 B=beams(p,gold);
  float dm=dotMask(p);
  vec3 outside=luz(scene(p),B,.9+.6*dm);
  vec3 side=luz(scene(p-uDepth*.6)*.95,B*.4,.9);
  vec3 col=mix(side,outside,smoothstep(-aa,aa,dH));
  if(dF<2.){
    float e=1.;
    vec2 g=vec2(prism(p+vec2(e,0.))-prism(p-vec2(e,0.)),prism(p+vec2(0.,e))-prism(p-vec2(0.,e)));g=g/max(length(g),1e-4);
    float h=clamp(-dF/18.,0.,1.);float slope=pow(1.-h,1.6);
    vec3 N=normalize(vec3(g*slope*1.35,1.));
    vec2 off=-N.xy*30.-(p-uC0)*.22+uShift;
    vec3 refr=vec3(scene(p+off).r,scene(p+off*1.07).g,scene(p+off*1.15).b);
    vec3 glass=refr*vec3(.93,.95,.99);
    float fr=pow(1.-N.z,1.5);
    vec3 Ld=normalize(vec3(-uDir0,.9));vec3 H=normalize(Ld+vec3(0.,0.,1.));
    float sp=pow(max(dot(N,H),0.),48.);
    float band=exp(-pow(dot(p-uC0,vec2(.8,-.6))/(length(uV0-uC0)*.22)-.35,2.));
    vec3 iri=.5+.5*cos(6.2831*(dot(p-uC0,vec2(.004,.003))+vec3(0.,.33,.67)));
    glass+=vec3(1.)*(sp*.9+band*.06)+iri*fr*.10-vec3(fr*.16);
    glass=luz(glass,inner(p),1.1);
    col=mix(glass,col,smoothstep(-aa,aa,dF));
  }
  vec2 b0=uV0+uDepth,b1=uV1+uDepth,b2=uV2+uDepth;
  vec3 lineC=vec3(.13,.2,.28);
  float lf=1.-smoothstep(0.,aa*1.6,abs(dF));
  float eb=abs(min(min(seg(p,b0,b1),seg(p,b1,b2)),seg(p,b2,b0))-uRound);float lb=1.-smoothstep(0.,aa*1.6,eb);
  float ec=min(min(seg(p,uV0+normalize(uV0-uC0)*uRound,b0+normalize(uV0-uC0)*uRound),seg(p,uV1+normalize(uV1-uC0)*uRound,b1+normalize(uV1-uC0)*uRound)),seg(p,uV2+normalize(uV2-uC0)*uRound,b2+normalize(uV2-uC0)*uRound));float lc=1.-smoothstep(.2,.2+aa*1.6,ec);
  col=mix(col,lineC,lb*.16);col=mix(col,lineC,lc*.22);col=mix(col,lineC,lf*.5);
  gl_FragColor=vec4(col,1.);
}`;
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

type V2 = [number, number];
const sub = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V2, s: number): V2 => [a[0] * s, a[1] * s];
const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];
const norm = (a: V2): V2 => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };

function hitEdges(o: V2, d: V2, V: V2[], skip: number) {
  let best: { t: number; k: number; p: V2 } | null = null;
  for (let k = 0; k < 3; k++) {
    if (k === skip) continue;
    const a = V[k], e = sub(V[(k + 1) % 3], a), den = d[0] * e[1] - d[1] * e[0];
    if (Math.abs(den) < 1e-9) continue;
    const w = sub(a, o), t = (w[0] * e[1] - w[1] * e[0]) / den, u = (w[0] * d[1] - w[1] * d[0]) / den;
    if (t > 1e-4 && u >= 0 && u <= 1 && (!best || t < best.t)) best = { t, k, p: add(o, mul(d, t)) };
  }
  return best;
}
function outward(V: V2[], k: number, C: V2): V2 {
  const a = V[k], b = V[(k + 1) % 3];
  let n = norm([b[1] - a[1], -(b[0] - a[0])]);
  if (dot(n, sub(a, C)) < 0) n = mul(n, -1);
  return n;
}
function refract(d: V2, n: V2, eta: number): V2 | null {
  const ci = -dot(n, d), k = 1 - eta * eta * (1 - ci * ci);
  if (k < 0) return null;
  return norm(add(mul(d, eta), mul(n, eta * ci - Math.sqrt(k))));
}
function hexARgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export default function PrismaVidrio({ rayos, activo, respaldo, className = '' }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const etiqueta = useRef<HTMLSpanElement>(null);
  const activoRef = useRef<number | null>(activo);
  const [sinGL, setSinGL] = useState(false);
  activoRef.current = activo;

  useEffect(() => {
    const stage = caja.current!, cv = lienzo.current!;
    const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false, alpha: false });
    if (!gl) { setSinGL(true); return; }
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shader = (tipo: number, src: string) => {
      const o = gl.createShader(tipo)!; gl.shaderSource(o, src); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null; }
      return o;
    };
    const vs = shader(gl.VERTEX_SHADER, VS), fs = shader(gl.FRAGMENT_SHADER, FS), pr = gl.createProgram();
    if (!vs || !fs || !pr) { setSinGL(true); return; }
    gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { setSinGL(true); return; }
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    const U: Record<string, WebGLUniformLocation | null> = {};
    ['uRes', 'uDpr', 'uFade', 'uBg', 'uFg', 'uIn', 'uV0', 'uV1', 'uV2', 'uRound', 'uDepth', 'uS', 'uE', 'uDir0', 'uX', 'uD', 'uOk', 'uC', 'uI', 'uShift', 'uC0', 'uHeadIn', 'uFanLen']
      .forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));

    const n = Math.min(MAX, rayos.length);
    const colores = new Float32Array(MAX * 3);
    rayos.slice(0, n).forEach((r, i) => colores.set(hexARgb(r.color), i * 3));
    gl.uniform3fv(U.uC, colores);
    gl.uniform3fv(U.uBg, hexARgb('#f7f6f3'));
    gl.uniform3fv(U.uFg, hexARgb('#223c54'));
    gl.uniform3fv(U.uIn, hexARgb('#e4b15e'));
    // Índice de refracción exagerado para que el abanico se abra bien.
    const IOR = Array.from({ length: n }, (_, i) => 1.38 + (i / Math.max(1, n - 1)) * 0.22);

    let W = 1, H = 1, DPR = 1;
    const resize = () => {
      const r = stage.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height)); DPR = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * DPR; cv.height = H * DPR; gl.viewport(0, 0, cv.width, cv.height);
    };
    resize();

    const mouse = { x: 0.5, y: 0.5, on: false };
    let ang = 0, src = 0.74, tilt: V2 = [0, 0], t0 = performance.now();
    const intens = new Float32Array(MAX).fill(0.85);

    const geometria = () => {
      const R = Math.min(W * 0.21, H * 0.31), C: V2 = [W * 0.4, H * 0.48], a = ang + 0.04;
      const V = [0, 1, 2].map((k) => { const t = a + (k * 2 * Math.PI) / 3; return [C[0] + R * Math.sin(t), C[1] - R * Math.cos(t)] as V2; });
      const rr = Math.max(4, R * 0.05);
      const Vs = V.map((v) => add(C, mul(sub(v, C), 1 - (2 * rr) / R)));
      const S: V2 = [-60, H * src], d0 = norm(sub([C[0] - R * 0.3, C[1] - R * 0.02], S));
      const h = hitEdges(S, d0, V, -1);
      const X: number[] = [], D: number[] = [], ok: number[] = [];
      for (let i = 0; i < MAX; i++) {
        let bien = 0, x: V2 = [0, 0], dir: V2 = [1, 0];
        if (h && i < n) {
          let d = refract(d0, outward(V, h.k, C), 1 / IOR[i]), o = h.p, skip = h.k;
          for (let b = 0; b < 4 && d; b++) {
            const g = hitEdges(o, d, V, skip); if (!g) break;
            const N = outward(V, g.k, C), t = refract(d, mul(N, -1), IOR[i]);
            if (t) { x = g.p; dir = t; bien = 1; break; }
            d = norm(sub(d, mul(N, 2 * dot(d, N)))); o = g.p; skip = g.k;
          }
        }
        X.push(...x); D.push(...dir); ok.push(bien);
      }
      return { R, C, Vs, rr, S, d0, E: h ? h.p : C, X, D, ok };
    };

    let raf = 0, vivo = true, visible = true;
    const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const frame = (ahora: number) => {
      if (!vivo) return;
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = reducir ? 99 : (ahora - t0) / 1000;
      const angT = mouse.on ? (mouse.x - 0.5) * 0.22 : reducir ? 0 : Math.sin(ahora / 1000 * 0.35) * 0.05;
      const srcT = mouse.on ? 0.62 + Math.min(1, Math.max(0, mouse.y)) * 0.24 : 0.74 + (reducir ? 0 : Math.sin(ahora / 1000 * 0.45) * 0.03);
      const tiltT: V2 = mouse.on ? [(mouse.x - 0.5) * 16, (mouse.y - 0.5) * 10] : [0, 0];
      ang += (angT - ang) * 0.06; src += (srcT - src) * 0.05;
      tilt = [tilt[0] + (tiltT[0] - tilt[0]) * 0.06, tilt[1] + (tiltT[1] - tilt[1]) * 0.06];
      const act = activoRef.current;
      for (let i = 0; i < MAX; i++) {
        const meta = act == null ? 0.85 : i === act ? 1.25 : 0.32;
        intens[i] += (meta - intens[i]) * 0.1;
      }
      const G = geometria();
      const L0 = Math.hypot(G.E[0] - G.S[0], G.E[1] - G.S[1]);
      gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, DPR); gl.uniform1f(U.uFade, 1);
      gl.uniform2fv(U.uV0, G.Vs[0]); gl.uniform2fv(U.uV1, G.Vs[1]); gl.uniform2fv(U.uV2, G.Vs[2]); gl.uniform1f(U.uRound, G.rr);
      gl.uniform2f(U.uDepth, G.R * 0.12 + tilt[0], -G.R * 0.13 + tilt[1]); gl.uniform2fv(U.uC0, G.C);
      gl.uniform2fv(U.uS, G.S); gl.uniform2fv(U.uE, G.E); gl.uniform2fv(U.uDir0, G.d0);
      gl.uniform2fv(U.uX, G.X); gl.uniform2fv(U.uD, G.D); gl.uniform1fv(U.uOk, G.ok); gl.uniform1fv(U.uI, intens);
      const sa = ang + 0.6; gl.uniform2f(U.uShift, Math.cos(sa) * G.R * 0.04, Math.sin(sa) * G.R * 0.03);
      gl.uniform1f(U.uHeadIn, L0 * ease(t / 0.9));
      gl.uniform1f(U.uFanLen, t < 0.9 ? 0 : Math.hypot(W, H) * 1.2 * ease((t - 0.9) / 1.4) + 120);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // Etiqueta al final del rayo encendido.
      const el = etiqueta.current;
      if (el) {
        if (act != null && G.ok[act] && t > 2) {
          const x0 = G.X[act * 2], y0 = G.X[act * 2 + 1], dx = G.D[act * 2], dy = G.D[act * 2 + 1];
          const xF = W * 0.86, y = y0 + (dy / Math.max(dx, 0.05)) * (xF - x0);
          el.style.opacity = '1';
          el.style.transform = `translate(${xF}px, ${Math.min(H - 20, Math.max(20, y))}px) translate(-100%, -50%)`;
        } else el.style.opacity = '0';
      }
    };

    const mover = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width; mouse.y = (e.clientY - r.top) / r.height; mouse.on = true; };
    const salir = () => { mouse.on = false; };
    let rt = 0;
    const ro = new ResizeObserver(() => { window.clearTimeout(rt); rt = window.setTimeout(resize, 120); });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    ro.observe(stage); io.observe(stage);
    stage.addEventListener('pointermove', mover); stage.addEventListener('pointerleave', salir);
    raf = requestAnimationFrame(frame);
    return () => {
      vivo = false; cancelAnimationFrame(raf); window.clearTimeout(rt); ro.disconnect(); io.disconnect();
      stage.removeEventListener('pointermove', mover); stage.removeEventListener('pointerleave', salir);
      gl.deleteBuffer(buf); gl.deleteProgram(pr); gl.deleteShader(vs); gl.deleteShader(fs);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rayos.map((r) => r.color).join()]);

  const rayoActivo = activo != null ? rayos[activo] : null;
  return (
    <div ref={caja} className={`relative h-full w-full ${className}`}>
      {sinGL ? respaldo : <canvas ref={lienzo} aria-hidden className="absolute inset-0 h-full w-full" />}
      {!sinGL && (
        <span
          ref={etiqueta}
          className="pointer-events-none absolute top-0 left-0 hidden items-center gap-2 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink opacity-0 shadow-soft backdrop-blur-md transition-opacity duration-300 sm:flex"
        >
          {rayoActivo && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: rayoActivo.color }} />}
          {rayoActivo?.nombre}
        </span>
      )}
    </div>
  );
}
