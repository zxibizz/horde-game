// The picture: drawn sprites standing on a field under a tilted camera (2.5D), three.js underneath. The battle
// (sim.js) is read, never changed, except S.tip — where a weapon's tip is on the sprite. The battle steps 30 times a
// second; render(alpha) draws the moment between the last two steps, so it moves smoothly on any screen.
// Everything alike is one instanced draw: the horde, the heroes, the trees, the letters. The glow of fire, ice and
// lightning is points and ribbons; `fine` (1..0.45, from the frame times) thins them out on slow phones.
import * as T from './vendor/three.module.min.js';
import { W, TOP, FRONT, CELLS, CZ, HEROES, seatZ, rng } from './sim.js';
import { BLOWS, BOONS } from './forms.js';

const PITCH = 53 * Math.PI / 180, SIN = Math.sin(PITCH), COS = Math.cos(PITCH), CAM = 122, LOOK = -25;
const UPY = COS, UPZ = -SIN;                       // the screen's vertical in the world: sprites stand facing the camera
const BASE_ASPECT = 390 / 844, MAX_ASPECT = 0.64;  // narrower — the camera steps back; wider — the field stays a column
const SIZE = [9.4, 11, 12.6, 14.2], FOOT = 0.082;  // a hero's height by rank
// where a weapon's tip is on the picture of the shot: to the right of the feet and up, in parts of the cell (pack.py measures it)
const TIP = { 'archer-1': [-0.12, 0.56], 'archer-2': [-0.12, 0.62], 'archer-a3': [-0.14, 0.7], 'archer-a4': [-0.16, 0.74], 'archer-b3': [0.02, 0.85], 'archer-b4': [0.01, 0.91], 'fire-1': [0.13, 0.62], 'fire-2': [0.12, 0.72], 'fire-a3': [0.08, 0.82], 'fire-a4': [0.14, 0.9], 'fire-b3': [0.03, 0.91], 'fire-b4': [-0.07, 0.9], 'frost-1': [0.17, 0.59], 'frost-2': [0.07, 0.69], 'frost-a3': [0.07, 0.8], 'frost-a4': [0.12, 0.9], 'frost-b3': [0, 0.91], 'frost-b4': [-0.05, 0.91], 'storm-1': [0.22, 0.73], 'storm-2': [0.17, 0.79], 'storm-a3': [0.14, 0.83], 'storm-a4': [0, 0.92], 'storm-b3': [0.08, 0.86], 'storm-b4': [0.06, 0.92], 'druid-1': [0.05, 0.62], 'druid-2': [0.03, 0.72], 'druid-a3': [-0.03, 0.82], 'druid-a4': [0.01, 0.9], 'druid-b3': [0.04, 0.82], 'druid-b4': [0.11, 0.85], 'tinker-1': [0, 0.73], 'tinker-2': [0, 0.88], 'tinker-a3': [0, 0.92], 'tinker-a4': [0, 0.92], 'tinker-b3': [0, 0.92], 'tinker-b4': [0, 0.92] };
const FOE_H = { goblin: 4.7, spear: 4.8, armor: 4.9, runner: 6, shaman: 6.4, bomber: 6, bat: 5.2, troll: 10.5, thief: 8, totem: 11.5, boss: 19, witch: 19, ram: 20, wolf: 6, bear: 9 };
const HUE = { archer: [1, 0.78, 0.25], fire: [1, 0.45, 0.1], frost: [0.35, 0.75, 1], storm: [0.6, 0.5, 1], druid: [0.25, 0.9, 0.85], tinker: [1, 0.6, 0.25], heal: [1, 0.3, 0.3], haste: [1, 0.85, 0.3], powder: [1, 0.55, 0.2], ice: [0.4, 0.8, 1] };
const NUM = { fire: [1, 0.71, 0.24], frost: [0.66, 0.93, 1], storm: [0.84, 0.79, 1], archer: [1, 0.94, 0.72], druid: [0.6, 1, 0.92], tinker: [1, 0.8, 0.55] };
const BACK = { archer: ['#6ea336', '#3f6b1f'], fire: ['#e8793a', '#a33a1c'], frost: ['#4aa3e0', '#2462a6'], storm: ['#7a6be0', '#43359c'], druid: ['#3fb0a6', '#1d6b69'], tinker: ['#d99a3c', '#8a5520'], heal: ['#f08a7a', '#b23a3a'], haste: ['#e8b04a', '#a3681c'], powder: ['#e0603a', '#7a2418'], ice: ['#7fd0f0', '#2c78ad'] };
// the pictures of the six heroes: ranks 1 and 2, then 3 and 4 of each way
export const LOOKS = ['1', '2', 'a3', 'a4', 'b3', 'b4'];
export const lookOf = (k, lv, way) => `${k}-${lv > 2 ? (way || 'a') + lv : lv}`;
const FOG = 0xbfd8a8;
// where a battle is fought: the colour of the distance; pictures in art/place/
const PLACE = { meadow: 0xbfd8a8, snow: 0xe4eef8, swamp: 0x5f8f80, ember: 0xa88a7a };
const h1 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u; });
function texOf(source) {
  const t = new T.Texture(source);
  t.colorSpace = T.NoColorSpace; t.premultiplyAlpha = true; t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
// (Safari before 16 has no roundRect)
const round = (x, l, t, w, h, r) => { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// ---------- shaders ----------
const SPRITE_V = `attribute vec4 pos; attribute vec4 fr; attribute vec4 col; attribute vec4 uvr; varying vec2 vu; varying vec4 vc;
uniform vec3 up; uniform vec4 sh; uniform float shadow;
void main(){ vec2 p=uv; float w=pos.w*fr.z; vec3 P; float x=(p.x-.5)*w; float y=(p.y-fr.w)*pos.w;
 if(shadow>.5){ float h=max(y,0.); P=vec3(pos.x+x+h*sh.x,.02,pos.z-h*sh.y+min(y,0.)*-.4); }
 else { float a=fr.y,c=cos(a),s=sin(a); P=pos.xyz+vec3(1.,0.,0.)*(x*c-y*s)+up*(y*c+x*s); }
 vu=uvr.xy+clamp(p,vec2(.006),vec2(.994))*uvr.zw; vc=col; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
// vc.a: 0..1 a white flash of a hit, 2 — frozen
const SPRITE_F = `uniform sampler2D map; varying vec2 vu; varying vec4 vc;
void main(){ vec4 t=texture2D(map,vu); if(t.a<.02) discard; vec3 c=t.rgb/max(t.a,.001)*vc.rgb; float ice=step(1.5,vc.a);
 c=mix(c,vec3(1.,.96,.85),clamp(vc.a,0.,1.)*(1.-ice)*.6); c=mix(c,vec3(.62,.88,1.)*(.45+.75*dot(c,vec3(.33))),ice*.8); gl_FragColor=vec4(c*t.a,t.a); }`;
const SHADE_F = 'uniform sampler2D map; uniform vec4 sh; varying vec2 vu; varying vec4 vc; void main(){ float a=texture2D(map,vu).a*sh.z; gl_FragColor=vec4(vec3(.06,.05,.14)*a,a); }';
// letters: red — the letter itself, green — it with its outline; col.a — opacity; fr.x — the outline, 0 dark, 1 cream
const TEXT_V = `attribute vec4 pos; attribute vec4 fr; attribute vec4 col; attribute vec4 uvr; varying vec2 vu; varying vec4 vc; varying float vo; uniform vec3 up;
void main(){ vec3 P=pos.xyz+vec3(1.,0.,0.)*((uv.x-.5)*pos.w*fr.z)+up*((uv.y-.5)*pos.w); vu=uvr.xy+uv*uvr.zw; vc=col; vo=fr.x; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const TEXT_F = `uniform sampler2D map; varying vec2 vu; varying vec4 vc; varying float vo;
void main(){ vec4 t=texture2D(map,vu); float a=max(t.r,t.g)*vc.a; if(a<.01) discard; vec3 o=mix(vec3(.16,.09,.07),vec3(1.,.95,.86),vo); gl_FragColor=vec4(mix(o,vc.rgb,t.r)*a,a); }`;
const POINT_V = 'attribute vec4 col; attribute vec2 sz; varying vec4 vc; varying float vs; uniform float k; void main(){ vc=col; vs=sz.y; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=sz.x*k/-p.z; }';
const POINT_F = (n) => `uniform sampler2D nz; varying vec4 vc; varying float vs; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q)*2.; if(d>1.) discard;
 float e=vs>0.?texture2D(nz,gl_PointCoord*${n[0]}+vec2(vs*.37,vs*.73)).r*${n[1]}:0.; float a=smoothstep(1.,.15,d+e*smoothstep(0.,.5,vs)); gl_FragColor=vec4(vc.rgb,vc.a*a); }`;
const RIB_V = 'attribute vec4 col; attribute float s; varying vec4 c; varying float v; void main(){ c=col; v=s; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }';
const RIB_F = 'varying vec4 c; varying float v; void main(){ float d=1.-abs(v); vec3 k=mix(c.rgb,vec3(1.),smoothstep(.8,1.,d)*.5); gl_FragColor=vec4(k,d*d*c.a); }';
const RING_F = `uniform float p,hot; varying vec2 u; void main(){ vec2 q=u-.5; float r=length(q)*2.; float a=atan(q.x,-q.y)/6.2831853+.5; float on=step(a,p);
 float band=smoothstep(.74,.78,r)*smoothstep(.98,.94,r); float edge=smoothstep(.69,.72,r)*smoothstep(1.,.98,r);
 vec3 c=mix(vec3(.16,.1,.08),mix(vec3(1.,.78,.3),vec3(1.,.95,.6),hot),band*on); float g=hot*smoothstep(1.,.2,r)*.35; gl_FragColor=vec4(mix(vec3(1.,.85,.4),c,edge),max(edge*(.45+.5*on),g)); }`;

export async function createView(host) {
  const names = HEROES.flatMap((k) => LOOKS.map((l) => `${k}-${l}`)), faces = {}, heroI = {};
  const [foesI, decI, extraI, fieldI, tricksI] = await Promise.all(['foes', 'decor', 'extra', 'field', 'tricks'].map((n) => img(`art/${n}.webp`)));
  await Promise.all(names.map((n) => Promise.all([img(`art/face/${n}.webp`).then((i) => { faces[n] = i; }), img(`art/hero/${n}.webp`).then((i) => { heroI[n] = i; })])));
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.domElement.id = 'gl';
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  host.prepend(renderer.domElement);
  const scene = new T.Scene();
  scene.background = new T.Color().setHex(FOG, T.LinearSRGBColorSpace);
  const cam = new T.PerspectiveCamera(30, BASE_ASPECT, 10, 300);
  cam.position.set(0, SIN * CAM, LOOK + COS * CAM); cam.lookAt(0, 0, LOOK); cam.updateMatrixWorld();
  const up = new T.Vector3(0, UPY, UPZ), R = rng(91);
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3();
  let vw = 390, vh = 844, left = 0, fine = 1;

  // ---------- sprites ----------
  // rect: [u, v, du, dv] of a picture, v from the bottom
  const cell = (x, y, w, h, aw, ah) => [x / aw, 1 - (y + h) / ah, w / aw, h / ah];
  const WHITE = [1, 1, 1, 0];
  function layer(map, n, order, { shade = false, text = false } = {}) {
    const maps = [];
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), a = {};
    g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    for (const k of ['pos', 'fr', 'col', 'uvr']) { a[k] = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, a[k]); }
    const mesh = (s) => {
      const u = { map: { value: map }, up: { value: up }, sh: { value: new T.Vector4(0.55, 0.22, 0.34, 0) }, shadow: { value: s ? 1 : 0 } };
      maps.push(u.map);
      const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: text ? TEXT_V : SPRITE_V, fragmentShader: text ? TEXT_F : s ? SHADE_F : SPRITE_F, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false }));
      m.frustumCulled = false; m.renderOrder = s ? 2 : order; scene.add(m);
    };
    mesh(false); if (shade) mesh(true);
    let i = 0;
    return {
      use(t) { for (const m of maps) m.value = t; },
      begin() { i = 0; },
      put(x, y, z, h, r, rot = 0, asp = 1, foot = 0.08, c = WHITE) {
        if (i >= n) return;
        const o = i * 4, P = a.pos.array, F = a.fr.array, C = a.col.array, U = a.uvr.array;
        P[o] = x; P[o + 1] = y; P[o + 2] = z; P[o + 3] = h; F[o] = text ? foot : 0; F[o + 1] = rot; F[o + 2] = asp; F[o + 3] = foot;
        C[o] = c[0]; C[o + 1] = c[1]; C[o + 2] = c[2]; C[o + 3] = c[3]; U[o] = r[0]; U[o + 1] = r[1]; U[o + 2] = r[2]; U[o + 3] = r[3]; i++;
      },
      end() { g.instanceCount = i; for (const k in a) { a[k].clearUpdateRanges(); a[k].addUpdateRange(0, i * 4); a[k].needsUpdate = true; } },
    };
  }
  // foes.webp: the big ones in the first row, 4 × 4 pictures each (the chief 2 × 2), then eight sheets, then the barrel
  const FA = 3072, SHEET = { troll: [0, 0, 256], bear: [2048, 0, 256] }, foeR = {};
  ['goblin', 'spear', 'armor', 'runner', 'shaman', 'bomber', 'bat', 'wolf'].forEach((k, i) => { SHEET[k] = [(i % 4) * 768, 1024 + (i >> 2) * 768, 192]; });
  for (const k in SHEET) { const [x, y, c] = SHEET[k]; foeR[k] = Array.from({ length: 16 }, (_, f) => cell(x + (f & 3) * c, y + (f >> 2) * c, c, c, FA, FA)); }
  foeR.boss = [0, 1, 2, 3].map((f) => cell(1024 + (f & 1) * 512, (f >> 1) * 512, 512, 512, FA, FA));
  foeR.witch = foeR.ram = foeR.boss; foeR.thief = foeR.runner; foeR.totem = [0, 1].map((f) => cell(2048 + f * 512, 2560, 512, 512, FA, FA));   // (the chief of this run is copied into the first one's place)
  const barR = [0, 1, 2, 3].map((f) => cell(f * 512, 2560, 512, 512, FA, FA));
  const heroR = [0, 1, 2, 3].map((f) => cell((f & 1) * 384, (f >> 1) * 384, 384, 384, 768, 768)), heroT = {};
  // a hero's picture goes to the graphics memory when he first comes: of thirty-six a battle needs a few
  const lookT = (n) => (heroT[n] ||= texOf(heroI[n]));
  const boxR = [0, 1].map((i) => cell(i * 512, 512, 512, 512, 1024, 1024));
  const decR = [0, 1, 2, 3, 4, 5].map((i) => cell((i % 3) * 512, Math.floor(i / 3) * 512, 512, 512, 1536, 1024));

  // the ground
  const ground = new T.Mesh(new T.PlaneGeometry(60, 111), new T.ShaderMaterial({
    uniforms: { map: { value: texOf(fieldI) }, fog: { value: scene.background } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 u; varying float d; void main(){ u=uv; vec4 p=modelMatrix*vec4(position,1.); d=-p.z; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: 'uniform sampler2D map; uniform vec3 fog; varying vec2 u; varying float d; void main(){ gl_FragColor=vec4(mix(texture2D(map,u).rgb,fog,smoothstep(58.,88.,d)*.55),1.); }',
  }));
  ground.rotation.x = -Math.PI / 2; ground.position.z = -36; scene.add(ground);

  // little things drawn here: an arrow, a stone, a crystal of ice
  const [mc, mx] = canvas(768, 128);
  {
    const x = mx, shape = (pts, f, lw = 6) => { x.beginPath(); pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.closePath(); x.lineWidth = lw; x.strokeStyle = '#2a1b1c'; x.stroke(); x.fillStyle = f; x.fill(); };
    x.lineJoin = x.lineCap = 'round';
    shape([[61, 30], [67, 30], [67, 112], [61, 112]], '#c99a5e'); shape([[64, 6], [76, 34], [64, 28], [52, 34]], '#dfe6ea'); shape([[64, 96], [76, 104], [76, 122], [64, 112], [52, 122], [52, 104]], '#e9e2cf', 5);
    x.translate(128, 0); shape([[40, 30], [72, 20], [100, 40], [108, 72], [90, 102], [52, 108], [24, 84], [22, 52]], '#8b8780'); x.fillStyle = '#aaa59b'; x.beginPath(); x.ellipse(58, 48, 24, 16, -0.4, 0, 7); x.fill();
    x.translate(128, 0);
    for (const [a, b, h, r] of [[38, 112, 52, -0.28], [90, 114, 60, 0.25], [64, 118, 96, 0]]) { const tx = a + h * r; shape([[a - 13, b], [tx - 8, b - h * 0.8], [tx, b - h], [tx + 9, b - h * 0.75], [a + 13, b]], '#a6e2f8', 5); x.fillStyle = '#e6faff'; x.beginPath(); x.moveTo(a - 9, b - 3); x.lineTo(tx - 6, b - h * 0.78); x.lineTo(tx, b - h * 0.95); x.lineTo(a - 1, b - 3); x.fill(); }
    const ball = (X, Y, r, f, hi) => { x.beginPath(); x.arc(X, Y, r, 0, 7); x.lineWidth = 6; x.strokeStyle = '#1d1311'; x.stroke(); x.fillStyle = f; x.fill(); x.fillStyle = hi; x.beginPath(); x.ellipse(X - r * 0.35, Y - r * 0.4, r * 0.3, r * 0.2, -0.6, 0, 7); x.fill(); };
    x.translate(128, 0); // a mine: a round iron thing with spikes and a red button
    for (let i = 0; i < 8; i++) { const a = i * 0.785; shape([[64 + Math.cos(a - 0.2) * 34, 70 + Math.sin(a - 0.2) * 26], [64 + Math.cos(a) * 56, 70 + Math.sin(a) * 42], [64 + Math.cos(a + 0.2) * 34, 70 + Math.sin(a + 0.2) * 26]], '#c9963f', 5); }
    x.save(); x.translate(64, 68); x.scale(1, 0.78); x.translate(-64, -68); ball(64, 68, 40, '#4a4340', '#8d8480'); x.restore(); ball(64, 60, 13, '#e23c2a', '#ff9d8a');
    x.translate(128, 0); ball(64, 64, 46, '#4a4340', '#9a908a');   // a cannon's ball
    x.translate(128, 0); shape([[64, 8], [78, 44], [72, 120], [56, 120], [50, 44]], '#cfd8de', 6); x.fillStyle = '#f4f8fa'; x.beginPath(); x.moveTo(64, 14); x.lineTo(60, 46); x.lineTo(58, 116); x.lineTo(64, 116); x.fill();   // a heavy bolt
  }
  const bitT = texOf(mc), bitR = [0, 1, 2, 3, 4, 5].map((i) => cell(i * 128, 0, 128, 128, 768, 128)), [ARROW, STONE, ICE, MINE, BALL, SPEAR] = bitR;

  // the cards: what the hero will look like, with the rank's diamonds; CW × CH in the atlas
  const CW = 192, CH = 306, CK = 0.75, [cc, cx] = canvas(2048, 2048), cardR = {};
  {
    const x = cx, begin = (i, k, leg) => {
      const X = (i % 10) * 204, Y = Math.floor(i / 10) * CH;
      x.save(); x.translate(X, Y); x.scale(CK, CK);
      const g = x.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, BACK[k][0]); g.addColorStop(1, BACK[k][1]);
      x.fillStyle = '#24130f'; round(x, 6, 6, 244, 396, 34); x.fill();
      x.fillStyle = leg ? '#ffcf4a' : '#e9d6ae'; round(x, 14, 14, 228, 380, 28); x.fill();
      x.fillStyle = g; round(x, 27, 27, 202, 354, 18); x.fill(); x.save(); x.clip();
      if (leg) for (let j = 0; j < 12; j++) { x.fillStyle = 'rgba(255,240,170,.28)'; x.beginPath(); x.moveTo(128, 190); x.arc(128, 190, 300, j * 0.5236, j * 0.5236 + 0.24); x.fill(); }
      return cell(X, Y, CW, CH, 2048, 2048);
    };
    names.forEach((n, i) => {
      const [k, l] = n.split('-'), lv = +l.slice(-1), w = [176, 190, 206, 216][lv - 1];
      cardR[n] = begin(i, k, lv === 4);
      x.drawImage(faces[n], 128 - w / 2, 322 - w, w, w);
      const g = x.createLinearGradient(0, 290, 0, 381); g.addColorStop(0, BACK[k][1] + '00'); g.addColorStop(0.5, BACK[k][1]); x.fillStyle = g; x.fillRect(27, 290, 202, 91);
      x.restore();
      for (let j = 0; j < 3; j++) { const px = 78 + j * 50, py = 350; x.beginPath(); x.moveTo(px, py - 20); x.lineTo(px + 18, py); x.lineTo(px, py + 20); x.lineTo(px - 18, py); x.closePath(); x.fillStyle = j < lv ? '#ffd84a' : 'rgba(30,14,10,.55)'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#24130f'; x.stroke(); }
      x.restore();
    });
    // a card of rank 3 before the way is picked: both ways on it, divided
    HEROES.forEach((k, i) => [3, 4].forEach((lv, j) => {
      cardR[`${k}-?${lv}`] = begin(names.length + i * 2 + j, k, lv === 4);
      ['a', 'b'].forEach((w, side) => { x.save(); x.beginPath(); if (side) { x.moveTo(27, 381); x.lineTo(229, 27); x.lineTo(229, 381); } else { x.moveTo(27, 381); x.lineTo(27, 27); x.lineTo(229, 27); } x.closePath(); x.clip(); x.drawImage(faces[`${k}-${w}${lv}`], side ? 96 : 12, side ? 172 : 30, 152, 152); x.restore(); });
      x.lineWidth = 7; x.strokeStyle = '#ffe9a8'; x.beginPath(); x.moveTo(27, 381); x.lineTo(229, 27); x.stroke();
      const g = x.createLinearGradient(0, 300, 0, 381); g.addColorStop(0, BACK[k][1] + '00'); g.addColorStop(0.5, BACK[k][1]); x.fillStyle = g; x.fillRect(27, 300, 202, 81);
      x.restore();
      for (let q = 0; q < 3; q++) { const px = 78 + q * 50, py = 350; x.beginPath(); x.moveTo(px, py - 20); x.lineTo(px + 18, py); x.lineTo(px, py + 20); x.lineTo(px - 18, py); x.closePath(); x.fillStyle = q < lv ? '#ffd84a' : 'rgba(30,14,10,.55)'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#24130f'; x.stroke(); }
      x.restore();
    }));
    BOONS.forEach((k, i) => { cardR[k] = begin(names.length + 12 + i, k, false); if (i < 2) x.drawImage(extraI, i * 512, 0, 512, 512, 30, 104, 196, 196); else x.drawImage(tricksI, i * 192, 576, 192, 192, 30, 100, 196, 196); x.restore(); x.restore(); });
  }
  // what the card of k will make of him: of rank l + 1
  const cardOf = (k, l) => { if (BOONS.includes(k)) return cardR[k]; const lv = clamp(l + 1, 1, 4), q = S.hero(k); return cardR[lv > 2 && !q?.way ? `${k}-?${lv}` : lookOf(k, lv, q?.way)]; }, CA = CW / CH;

  // digits, ×, a diamond; 96 px high
  const GL = '0123456789×/◆', [gc, gx] = canvas(1152, 128), glyph = {};
  {
    const x = gx; x.font = '900 84px "Arial Black", "Nunito", system-ui, sans-serif'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.globalCompositeOperation = 'lighter';
    let X = 4;
    for (const ch of GL) {
      const w = ch === '◆' ? 72 : Math.ceil(x.measureText(ch).width), W2 = w + 22;
      const path = (f) => { if (ch === '◆') { x.beginPath(); x.moveTo(X + 11 + w / 2, 24); x.lineTo(X + 11 + w, 64); x.lineTo(X + 11 + w / 2, 104); x.lineTo(X + 11, 64); x.closePath(); f ? x.fill() : x.stroke(); } else if (f) x.fillText(ch, X + 11, 66); else x.strokeText(ch, X + 11, 66); };
      x.strokeStyle = x.fillStyle = '#0f0'; x.lineWidth = 18; path(0); path(1);
      x.fillStyle = '#f00'; path(1);
      glyph[ch] = { r: cell(X, 0, W2, 128, 1152, 128), a: W2 / 128, w: w / 128 };
      X += W2 + 2;
    }
  }
  const glyphT = new T.Texture(gc); glyphT.colorSpace = T.NoColorSpace; glyphT.generateMipmaps = true; glyphT.minFilter = T.LinearMipmapLinearFilter; glyphT.needsUpdate = true;

  const foeT = texOf(foesI), placeI = { meadow: [fieldI, decI] }, chiefI = {};
  let decT = texOf(decI), nowPlace = 'meadow', nowChief = 'boss';
  const low = layer(bitT, 90, 3), foe = layer(foeT, 620, 4, { shade: true }), dec = layer(decT, 60, 4.5, { shade: true }), ice = layer(bitT, 400, 4.6);
  const blank = texOf(canvas(2, 2)[0]), own = [0, 1, 2, 3].map((i) => layer(blank, 1, 9 + i * 0.01, { shade: true })), loot = layer(texOf(extraI), 8, 16), air = layer(bitT, 400, 10), cards = layer(texOf(cc), 16, 17), text = layer(glyphT, 420, 18, { text: true });
  const _c = [1, 1, 1, 1];
  // a number in the world, `h` high, centred
  function write(str, x, y, z, h, c, alpha, cream = 0) {
    let w = 0;
    for (const ch of str) w += glyph[ch].w * h;
    let X = x - w / 2;
    _c[0] = c[0]; _c[1] = c[1]; _c[2] = c[2]; _c[3] = alpha;
    for (const ch of str) { const g = glyph[ch]; X += g.w * h / 2; text.put(X, y, z, h, g.r, 0, g.a, cream, _c); X += g.w * h / 2; }
  }

  // ---------- light ----------
  const [nc, nx] = canvas(64, 64);
  { // a soft noise that repeats without a seam
    const d = nx.createImageData(64, 64), G = Array.from({ length: 64 }, () => R());
    const at = (i, j) => G[(j & 7) * 8 + (i & 7)], sm = (f) => f * f * (3 - 2 * f);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const i = x >> 3, j = y >> 3, fx = sm((x & 7) / 8), fy = sm((y & 7) / 8), v = (at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy, o = (y * 64 + x) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = v * 255; d.data[o + 3] = 255; }
    nx.putImageData(d, 0, 0);
  }
  const noise = new T.CanvasTexture(nc); noise.wrapS = noise.wrapT = T.RepeatWrapping; noise.colorSpace = T.NoColorSpace;
  const pointK = { value: 1 };
  function points(n, add, order) {
    const g = new T.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 4), s = new Float32Array(n * 2);
    const at = { position: new T.BufferAttribute(p, 3), col: new T.BufferAttribute(c, 4), sz: new T.BufferAttribute(s, 2) };
    for (const k in at) { at[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, at[k]); }
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending, uniforms: { k: pointK, nz: { value: noise } }, vertexShader: POINT_V, fragmentShader: POINT_F(add ? ['.5', '.55'] : ['.44', '.75']) }));
    m.frustumCulled = false; m.renderOrder = order; scene.add(m);
    let i = 0;
    return {
      begin() { i = 0; },
      add(x, y, z, size, r, gg, b, a, rough = 0) {
        if (i >= n || a <= 0.004) return;
        const j = i * 3, k = i * 4, l = i * 2;
        p[j] = x; p[j + 1] = y; p[j + 2] = z; c[k] = r; c[k + 1] = gg; c[k + 2] = b; c[k + 3] = a; s[l] = size; s[l + 1] = rough; i++;
      },
      end() { g.setDrawRange(0, i); for (const k in at) { at[k].clearUpdateRanges(); at[k].addUpdateRange(0, i * at[k].itemSize); at[k].needsUpdate = true; } },
    };
  }
  const smoke = points(1600, false, 5), glow = points(7000, true, 6), behind = points(400, true, 8.5), front = points(900, true, 9.5);
  const decal = (n, col, op) => {
    const [c, x] = canvas(128, 128);
    for (let i = 0; i < 70; i++) { const a = R() * 6.28, d = R() * 42, r = 8 + R() * 16, X = 64 + Math.cos(a) * d, Y = 64 + Math.sin(a) * d, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
    const g = new T.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2);
    const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: col, transparent: true, opacity: op, depthTest: false, depthWrite: false }), n);
    m.frustumCulled = false; m.renderOrder = 1; m.count = 0; scene.add(m);
    return { begin() { m.count = 0; }, put(X, Z, r) { if (m.count >= n) return; _m.compose(_v.set(X, 0.04, Z), _q.setFromEuler(_e.set(0, X * 7, 0)), _s.set(r, 1, r)); m.setMatrixAt(m.count++, _m); }, end() { m.instanceMatrix.needsUpdate = true; } };
  };
  const scorch = decal(50, 0x3a2416, 0.42), rime = decal(40, 0xc9f0ff, 0.8);
  const RN = 7000, rp = new Float32Array(RN * 3), rc = new Float32Array(RN * 4), rs = new Float32Array(RN), rg = new T.BufferGeometry();
  const ra = { position: new T.BufferAttribute(rp, 3), col: new T.BufferAttribute(rc, 4), s: new T.BufferAttribute(rs, 1) };
  for (const k in ra) { ra[k].setUsage(T.DynamicDrawUsage); rg.setAttribute(k, ra[k]); }
  { const m = new T.Mesh(rg, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: RIB_V, fragmentShader: RIB_F })); m.frustumCulled = false; m.renderOrder = 6.8; scene.add(m); }
  let ri = 0;
  const vert = (x, y, z, s, c, a) => { const i = ri++; rp[i * 3] = x; rp[i * 3 + 1] = y; rp[i * 3 + 2] = z; rc[i * 4] = c[0]; rc[i * 4 + 1] = c[1]; rc[i * 4 + 2] = c[2]; rc[i * 4 + 3] = a; rs[i] = s; };
  // a ribbon of light through the points, `w` wide; taper: thins out to the end
  function ribbon(P, w, c, a, taper = 0) {
    let lx = 0, ly = 0, lz = 0, qx = 0, qz = 0, la = 0;
    for (let i = 0; i < P.length; i++) {
      const A = P[Math.max(0, i - 1)], B = P[Math.min(P.length - 1, i + 1)], dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz) + 1e-4, f = i / (P.length - 1), ww = w * (1 - taper * f) / 2, p = P[i];
      const x0 = p[0] - dz / L * ww, z0 = p[2] + dx / L * ww, x1 = p[0] + dz / L * ww, z1 = p[2] - dx / L * ww, al = a * (taper ? 1 - f * 0.5 : 1);
      if (i && ri < RN - 6) { vert(lx, ly, lz, -1, c, la); vert(qx, ly, qz, 1, c, la); vert(x0, p[1], z0, -1, c, al); vert(qx, ly, qz, 1, c, la); vert(x1, p[1], z1, 1, c, al); vert(x0, p[1], z0, -1, c, al); }
      lx = x0; ly = p[1]; lz = z0; qx = x1; qz = z1; la = al;
    }
  }
  const jag = (x0, y0, z0, x1, y1, z1, n, w, sd) => Array.from({ length: n + 1 }, (_, j) => { const f = j / n, k = j && j < n ? w : 0; return [x0 + (x1 - x0) * f + (h1(j + sd, x1) - 0.5) * k, y0 + (y1 - y0) * f, z0 + (z1 - z0) * f + (h1(x1, j + sd) - 0.5) * k * 0.5]; });

  // the places of the heroes, the rings of the legends' charge, the ring of the target
  const flat = (w, h, mat, order) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.rotation.x = -Math.PI / 2; m.renderOrder = order; scene.add(m); return m; };
  const [tc, tx] = canvas(256, 256); tx.lineWidth = 16; tx.strokeStyle = '#fff3b0'; tx.beginPath(); tx.arc(128, 128, 108, 0, 7); tx.stroke(); tx.lineWidth = 6; tx.strokeStyle = '#3a2416'; tx.beginPath(); tx.arc(128, 128, 120, 0, 7); tx.stroke();
  const ringT = new T.CanvasTexture(tc), ringM = (o) => new T.MeshBasicMaterial({ map: ringT, transparent: true, opacity: o, depthTest: false, depthWrite: false });
  const target = flat(1, 1, ringM(1), 2.5);
  const seats = CELLS.map((x, i) => {
    const [c, g] = canvas(256, 256);
    for (let j = 0; j < 46; j++) { const a = h1(j, i) * 6.28, d = h1(i, j) * 62, r = 26 + h1(j, 9) * 30, X = 128 + Math.cos(a) * d, Y = 128 + Math.sin(a) * d, k = g.createRadialGradient(X, Y, 0, X, Y, r); k.addColorStop(0, 'rgba(122,86,48,.3)'); k.addColorStop(1, 'rgba(122,86,48,0)'); g.fillStyle = k; g.fillRect(0, 0, 256, 256); }
    const spot = flat(8.4, 7.4, new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false }), 1.2), empty = flat(4.6, 4.6, ringM(0.38), 1.6);
    const ult = flat(9, 9, new T.ShaderMaterial({ uniforms: { p: { value: 0 }, hot: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: RING_F }), 1.8);
    spot.position.set(x, 0.02, seatZ(i) - 0.4); empty.position.set(x, 0.03, seatZ(i) - 0.4); ult.position.set(x, 0.04, seatZ(i) - 0.2);
    return { spot, empty, ult };
  });
  const DEC = [];
  for (let i = 0; i < 38; i++) { const s = i % 2 ? 1 : -1, z = -84 + i * 2.35; DEC.push([s * (16.6 + R() * 2.2 + (z + 84) * (z > -10 ? -0.035 : -0.02)), z, R() < 0.62 && z < -8 ? (R() < 0.5 ? 0 : 1) : 2 + Math.floor(R() * 4), 0]); }
  DEC.push([-14.8, -33, 5, 1]); DEC.sort((a, b) => a[1] - b[1]);

  // ---------- the battle's frame ----------
  let S = null, scars = [];
  const list = [];
  const tipOf = (q) => { const [a, b] = TIP[lookOf(q.k, q.lv, q.way)], H = SIZE[q.lv - 1], h = (b - FOOT) * H; return [q.x + a * H, h * UPY, q.z + h * UPZ]; };

  function foes(t, A) {
    list.length = 0;
    for (const e of S.e) { e.dz = e.oz + (e.z - e.oz) * A; e.dx = e.ox + (e.x - e.ox) * A; e.sort = e.dz - (e.dead ? 2 : 0); list.push(e); }
    const leap = S.rocks.some((r) => r.k === 'bear');
    for (const p of S.pets) if (!p.dead && !leap) { p.dz = p.oz + (p.z - p.oz) * A; p.dx = p.ox + (p.x - p.ox) * A; p.sort = p.dz; list.push(p); }
    for (const w of S.runs) { w.dz = (w.oz ?? w.z) + (w.z - (w.oz ?? w.z)) * A; w.dx = (w.ox ?? w.x) + (w.x - (w.ox ?? w.x)) * A; w.sort = w.dz; list.push(w); }
    for (const b of S.barrels) { b.dz = b.oz + (b.z - b.oz) * A; b.dx = b.x; b.sort = b.dz; list.push(b); }
    list.sort((a, b) => a.sort - b.sort);
    for (const e of list) {
      const x = e.dx, z = e.dz;
      if (e.bar) { const k = e.gone ? Math.max(0, 1 - e.gone / 0.6) : 1, f = e.hp / e.max; _c[0] = _c[1] = _c[2] = 1; _c[3] = e.hit * 0.35; foe.put(x, Math.abs(Math.sin(t * 5 + e.id)) * 0.12, z, 8.4 * k, barR[f > 0.66 ? 0 : f > 0.3 ? 1 : 2], Math.sin(t * 5 + e.id) * 0.035, 1, 0.09, _c); continue; }
      if (e.hit instanceof Set) { // a wolf of the pack: runs through everybody
        _c[0] = 0.75; _c[1] = 1; _c[2] = 1; _c[3] = 0.25; foe.put(x, Math.abs(Math.sin(t * 13 + e.ph)) * 0.7, z, 7, foeR.wolf[2 + Math.floor(t * 18 + e.ph) % 8], 0, 1, 0.08, _c);
        for (let i = 0; i < 5; i++) glow.add(x + (h1(i, e.ph) - 0.5) * 1.5, 1 + h1(e.ph, i), z + i * 0.9, 2.1 - i * 0.3, 0.2, 0.85, 0.85, 0.4 - i * 0.06, 0.7 + i); continue;
      }
      if (e.i !== undefined) { // the druid's animal
        const bear = e.kind === 'bear', fr = e.atk > 0.5 ? 10 + Math.floor(t * 9 + e.ph) % 6 : e.mv ? 2 + Math.floor(e.ph / 6.283 * 8) % 8 : Math.floor(t * 2 + e.i) % 2, size = FOE_H[e.kind] * (bear && S.hero('druid')?.lv > 3 ? 1.2 : 1) * (e.rage > 0 ? 1.15 : 1);
        _c[0] = 1; _c[1] = _c[2] = 1 - e.hit * 0.35; _c[3] = e.rage > 0 ? 0.2 : 0;
        glow.add(x, 0.4, z, bear ? 8 : 4.5, 0.2, 0.8, 0.8, 0.22);
        foe.put(x, Math.abs(Math.sin(e.ph)) * 0.25 * e.mv, z, size, foeR[e.kind][fr], 0, 1, 0.08, _c);
        if (e.hp < e.max * 0.98) bar(x, z, size * (bear ? 0.85 : 0.9), e.hp / e.max, bear ? 6 : 3, [0.5, 0.9, 0.5]);
        continue;
      }
      const k = e.kind === 'goblin' && e.id % 5 < 2 ? 'spear' : e.kind, size = FOE_H[k] * e.sz, d = e.dead, v = 0.93 + h1(e.id, 3) * 0.12;
      if (d) {
        const f = Math.min(1, d * (e.big ? 2 : 3.4)), s = d > 0.9 ? Math.max(0.01, 1 - (d - 0.9) / 0.6) : 1, side = e.id % 2 ? 1 : -1;
        _c[0] = 0.8 * v; _c[1] = 0.72 * v; _c[2] = 0.78 * v; _c[3] = Math.max(0, 0.9 - d * 5);
        if (e.totem) foe.put(x, 0, z, size * s, foeR.totem[1], 0, 1, 0.08, _c); else foe.put(x, Math.sin(f * 3.14) * 1.4, z - f * 1.2, size * s, foeR[k][e.ram ? 3 : 0], side * f * (e.ram ? 0.5 : 1.45), 1, 0.12, _c); continue;
      }
      const hot = e.burn > 0 ? 0.25 : 0, air = e.air ? 3.4 + Math.sin(t * 4 + e.id) * 0.5 : 0, pale = e.warded > 0 ? 1 : 0;
      let fr;
      if (e.totem) fr = 0;
      else if (e.ram) fr = e.tired > 0 ? 3 : e.wind ? 2 : Math.floor(t * (e.phase === 'charge' ? 14 : 6)) % 2;
      else if (e.witch) fr = e.cast ? 2 : e.daze > 0 ? 3 : e.kept && Math.sin(t * 2.2) > 0.2 ? 2 : Math.floor(e.ph / 3.1416) % 2;
      else if (e.boss && e.wind) fr = 2;
      else if (e.boss) fr = e.atk > 0.5 ? (Math.sin(t * 5) > 0 ? 2 : 3) : Math.floor(e.ph / 3.1416) % 2;
      else if (e.air) fr = e.atk > 0.5 ? 10 + Math.floor(t * 9 + e.ph) % 6 : e.frozen > 0 ? 2 : Math.floor(t * 13 + e.id) % 10;
      else fr = e.frozen > 0 ? 4 : e.atk > 0.5 ? 10 + Math.floor(t * 8 + e.ph) % 6 : e.mv < 0.12 ? Math.floor(t * 2 + e.id) % 2 : 2 + Math.floor(e.ph / 6.283 * 8) % 8;
      _c[0] = v * (1 + hot) * (1 - pale * 0.3); _c[1] = v * (1 - hot * 0.3) * (1 + pale * 0.08); _c[2] = v * (1 - hot) * (1 - pale * 0.25); _c[3] = e.frozen > 0 ? 2 : e.hit * (e.big ? 0.3 : 0.8);
      foe.put(x, air + Math.abs(Math.sin(e.ph)) * (e.boss ? 0.4 : 0.12) * e.mv, z, size, foeR[k][fr], Math.sin(e.ph) * 0.035 * e.mv, 1, 0.08, _c);
      if (e.thief) { glow.add(x, 3, z, 15 + Math.sin(t * 8) * 2, 1, 0.8, 0.2, 0.85); for (let i = 0; i < 6; i++) { const p = (t * 1.5 + i / 6) % 1; glow.add(x - e.vx * 0.08 * i, 1 + p * 3, z - e.vz * 0.08 * i, 1.1 * (1 - p), 1, 0.85, 0.3, 1 - p); } }
      if (e.totem) glow.add(x, 9.4 * UPY, z + 9.4 * UPZ, 8 + Math.sin(t * 9 + e.id) * 1.5, 0.35, 1, 0.1, 0.6);
      if (e.kept) { glow.add(x, 6 * UPY, z + 6 * UPZ, 24, 0.2, 0.9, 0.15, 0.35); for (const o of S.e) if (o.totem && !o.dead) ribbon(jag(o.x, 9.4 * UPY, o.z + 9.4 * UPZ, x, 8 * UPY, z + 8 * UPZ, 8, 0.9, Math.floor(t * 9) + o.id), 0.9, [0.35, 1, 0.2], 0.75); }
      if (e.ram) {
        if (e.wind || e.phase === 'charge') { const q = e.wind ? e.wind.q : e.q, p = e.wind ? e.wind.t / e.wind.life : 1, d = Math.hypot(q.x - x, q.z - z) || 1, nx = -(q.z - z) / d * 3.4, nz = (q.x - x) / d * 3.4, b = 0.45 + 0.5 * Math.abs(Math.sin(t * (5 + p * 12))); for (const k of [-1, 1]) ribbon([[x + nx * k, 0.1, z + nz * k], [q.x + nx * k, 0.1, q.z + nz * k]], 0.9, [1, 0.25, 0.12], b); for (let i = 0; i < 9; i++) { const f = (i / 9 + t * 1.2) % 1; glow.add(x + (q.x - x) * f, 0.2, z + (q.z - z) * f, 6, 1, 0.25, 0.1, 0.3 * p); } }
        if (e.phase === 'charge') for (let i = 0; i < 8; i++) smoke.add(x + (h1(i, Math.floor(t * 20)) - 0.5) * 7, 0.6, z - 2 - i * 1.3, 3, 0.8, 0.68, 0.5, 0.5, 0.8 + i);
        if (e.tired > 0) stars(t, x, z, size * 0.8, 3);
      }
      if (pale && e.id % 2) glow.add(x, 1.6 + air, z, size * 0.75, 0.35, 1, 0.2, 0.2);
      if (e.ward) { // the ward: a ring on the ground, a green flame
        const r = e.ward * (1 + Math.sin(t * 2.5 + e.id) * 0.03), P = Array.from({ length: 37 }, (_, i) => [x + Math.cos(i / 36 * 6.283 + t * 0.4) * r * (i % 2 ? 1 : 0.965), 0.1, z + Math.sin(i / 36 * 6.283 + t * 0.4) * r * (i % 2 ? 1 : 0.965)]);
        ribbon(P, 0.9, [0.35, 1, 0.15], 0.55); glow.add(x, 0.3, z, r * 2, 0.2, 0.7, 0.1, 0.16); glow.add(x + 1.6, 5 * UPY, z + 5 * UPZ, 4, 0.4, 1, 0.1, 0.6, 1);
        if (e.hp < e.max) bar(x, z, size * 0.95, e.hp / e.max, 4);
      }
      if (e.bomb) { const X = x + 0.35, h = size * 0.83, b = Math.sin(t * 17 + e.id) > 0 ? 1 : 0.5; glow.add(X, h * UPY, z + h * UPZ, 2.6 * b, 1, 0.7, 0.2, 0.9); for (let i = 0; i < 4; i++) { const p = (t * 2.4 + h1(i, e.id)) % 1; glow.add(X + (h1(e.id, i) - 0.5) * 2 * p, h * UPY + p * 1.2, z + h * UPZ, 0.5 * (1 - p), 1, 0.8, 0.3, 1 - p); } }
      if (e.chest) { const h = size * 0.9 + Math.sin(t * 4) * 0.2; glow.add(x, h * UPY, z + h * UPZ, 7, 1, 0.8, 0.3, 0.5); loot.put(x, h * UPY, z + h * UPZ, 3.6, boxR[0], Math.sin(t * 3) * 0.08, 1, 0.3); }
      if (e.wind && e.kind === 'boss') { // the chief with a rock over his head: break it off
        const p = e.wind.t / e.wind.life, h = 15.5, q = e.wind.q;
        air2(x, h * UPY, z + h * UPZ, 5 + p * 2.5, STONE, t * 2); glow.add(x, h * UPY, z + h * UPZ, 10 + Math.sin(t * 20), 1, 0.3, 0.1, 0.5 * p);
        for (const r of [1 + (1 - p) * 2.2, 1]) ribbon(Array.from({ length: 33 }, (_, i) => [q.x + Math.cos(i / 32 * 6.283) * 4 * r, 0.1, q.z + Math.sin(i / 32 * 6.283) * 4 * r]), 0.9, [1, 0.25, 0.12], 0.9);
      }
      if (e.daze > 0) stars(t, x, z, size * (e.big ? 0.85 : 0.95) + air / UPY, e.big ? 3 : 1);
      if (e.thief && e.hp < e.max) bar(x, z, size * 0.95, e.hp / e.max, 4, [1, 0.8, 0.3]);
      if (e.burn > 0) for (let i = 0, n = e.big ? 10 : fine > 0.7 ? 3 : 2; i < n; i++) { const p = (t * 1.9 + h1(e.id, i)) % 1, w = e.boss ? 3.5 : e.big ? 2 : 0.6; glow.add(x + (h1(i, e.id) - 0.5) * w * 2, (e.big ? 3 : 1.2) + air + p * 2.6, z + 0.3, (1.5 - p) * 1.2, 1, 0.5 - p * 0.3, 0.1, 0.6 * (1 - p), 0.7 + h1(e.id, i)); }
      if (e.frozen > 0) ice.put(x + 0.5, air * 0.8, z + 0.3, 1.7, ICE, 0, 1, 0.06);
      if (e.big && !e.boss && e.hp < e.max) bar(x, z, size * 0.78, e.hp / e.max);
    }
  }
  // a troll's health: a row of diamonds over its head
  function stars(t, x, z, h, r) { for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.571; write('◆', x + Math.cos(a) * r, h * UPY, z + h * UPZ + Math.sin(a) * r * 0.5, 1 + r * 0.2, [1, 0.9, 0.35], 1); } }
  const air2 = (x, y, z, h, r, rot) => { _c[0] = _c[1] = _c[2] = 1; _c[3] = 0; air.put(x, y, z, h, r, rot, 1, 0.5, _c); };
  function bar(x, z, h, f, n = 7, c = [0.95, 0.36, 0.27]) { for (let i = 0; i < n; i++) write('◆', x + (i - (n - 1) / 2) * 0.62, h * UPY, z + h * UPZ, 0.9, i < Math.ceil(f * n) ? c : [0.23, 0.16, 0.14], 1); }

  function fields(t) {
    for (const f of S.fires) if (!f.scar) { f.scar = 1; scars.push(f); if (scars.length > 46) scars.shift(); }
    for (const f of scars) scorch.put(f.x, f.z, f.r * 1.2);
    for (const f of S.ices) {
      const k = Math.max(0, Math.min(1, f.t * 6) * Math.min(1, (f.life - f.t) * 2));
      rime.put(f.x, f.z, f.r * 1.5 * k);
      for (let i = 0; i < 5; i++) { const a = i * 1.257 + f.x, d = f.r * (0.6 + 0.6 * h1(i, f.z)); ice.put(f.x + Math.cos(a) * d, 0, f.z + Math.sin(a) * d, (2 + h1(f.x, i) * 1.8) * k, ICE, 0, 1, 0.06); }
      glow.add(f.x, 1, f.z, 7, 0.25, 0.6, 1, 0.14 * k);
    }
    const n = Math.round((S.fires.length > 8 ? 38 : 56) * fine);
    for (const f of S.fires) {
      const fade = Math.max(0, Math.min(1, (f.life - f.t) * 1.1) * Math.min(1, f.t * 8));
      glow.add(f.x, 0.6, f.z, f.r * 5.5, 1, 0.36, 0.06, (f.lava ? 0.34 : 0.22) * fade);
      if (f.lava) for (let i = 0; i < 16; i++) { const a = i * 2.4 + f.x, d = f.r * Math.sqrt((i + 0.5) / 16), b = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7); glow.add(f.x + Math.cos(a) * d, 0.1, f.z + Math.sin(a) * d * 0.9, f.r * 0.85, 1, 0.28 + b * 0.25, 0.02, 0.62 * fade * b, 0.5 + i); }
      for (let i = 0; i < n; i++) { const sd = h1(i, f.x), p = (t * (1.1 + sd * 0.7) + sd) % 1, a = i * 2.39996, d = f.r * Math.sqrt((i + 0.5) / n) * (1 - p * 0.35), q = 1 - d / f.r * 0.45; glow.add(f.x + Math.cos(a) * d, 0.4 + p * 5.6 * q, f.z + Math.sin(a) * d + 0.6, (2.9 - p * 1.6) * q, 1, 0.58 - p * 0.46, 0.12 - p * 0.11, 0.5 * (1 - p) * fade, 0.6 + sd); }
      if (S.fires.length < 12) for (let i = 0; i < 6; i++) { const p = (t * 0.42 + h1(i, f.z)) % 1; smoke.add(f.x + Math.sin(i * 5 + t * 0.4) * 1.4 + p * 2, 3 + p * 7, f.z + Math.cos(i * 3) * 1.3, 1.8 + p * 3.6, 0.2, 0.16, 0.17, 0.3 * Math.sin(p * 3.14) * fade, 0.9 + i); }
      for (let i = 0; i < 5; i++) { const p = (t * 0.8 + h1(f.z, i)) % 1; glow.add(f.x + Math.sin(i * 9 + p * 4) * f.r, p * 8, f.z + Math.cos(i * 7) * f.r, 0.28, 1, 0.7, 0.3, (1 - p) * fade); }
    }
  }
  function things(t, dt) {
    for (const m of S.mines) {
      const p = Math.min(1, (m.t + dt) / 0.45), x = m.x0 + (m.x - m.x0) * p, z = m.z0 + (m.z - m.z0) * p, y = Math.sin(p * 3.14) * 6, on = m.t > m.arm;
      (p < 1 ? air : low).put(x, y, z, m.raw ? 2.9 : 2.4, MINE, p < 1 ? t * 9 : 0, 1, 0.4);
      if (on && Math.sin(t * 6 + m.id) > 0.4) glow.add(x, 0.9, z, 1.8, 1, 0.2, 0.1, 0.9);
    }
    for (const w of S.walls) {
      const k = Math.max(0, Math.min(1, w.t * 5) * Math.min(1, (w.life - w.t) * 3)), n = 17;
      for (let i = 0; i < n; i++) { const x = w.x + (i / (n - 1) * 2 - 1) * w.w; ice.put(x, 0, w.z + (i % 2) * 0.7, (5.4 + h1(i, 3) * 2.2) * k, ICE, (h1(i, 5) - 0.5) * 0.3, 1, 0.08); if (i % 2) { rime.put(x, w.z, 2.2 * k); glow.add(x, 2, w.z, 6, 0.3, 0.7, 1, 0.2 * k); } if (i % 3 === 0) { const p = (t * 0.6 + h1(i, 7)) % 1; glow.add(x, p * 5, w.z, 0.7, 0.8, 1, 1, Math.sin(p * 3.14) * k); } }
    }
    for (const c of S.clouds) {
      const a = Math.max(0, Math.min(1, c.t * 3) * Math.min(1, (c.life - c.t) * 2)), big = c.k === 'fists' ? 1.25 : 1;
      for (let i = 0; i < 22; i++) { const an = i * 2.4 + t * 0.25, d = c.r * big * 0.8 * Math.sqrt((i + 0.5) / 22); smoke.add(c.x + Math.cos(an) * d, 10 + Math.sin(t + i) * 0.5, c.z - 7 + Math.sin(an) * d * 0.45, 9, 0.17, 0.17, 0.27, 0.8 * a, 0.7 + i * 0.3); }
      for (let i = 0; i < 12; i++) smoke.add(c.x + Math.cos(i * 2.4) * c.r * 0.6, 0.2, c.z + Math.sin(i * 2.4) * c.r * 0.5, 7, 0.06, 0.06, 0.16, 0.12 * a);
      if (Math.sin(t * 23) > 0.5) glow.add(c.x + Math.sin(t * 9) * 4, 10, c.z - 7, 9, 0.6, 0.6, 1, 0.5 * a);
    }
    for (const r of S.rocks) {
      const p = clamp((r.t + dt) / r.life, 0, 1), P = (n, k) => ribbon(Array.from({ length: 37 }, (_, i) => [r.x + Math.cos(i / 36 * 6.283) * r.r * k, 0.1, r.z + Math.sin(i / 36 * 6.283) * r.r * k]), 1, n, 0.8);
      if (r.k === 'bear') { const x = r.x0 + (r.x - r.x0) * p, z = r.z0 + (r.z - r.z0) * p; P([0.3, 1, 0.9], 1); _c[0] = _c[1] = _c[2] = 1; _c[3] = 0.15; foe.put(x, Math.sin(p * 3.14) * 11, z, 14, foeR.bear[11 + Math.floor(p * 3)], 0, 1, 0.08, _c); continue; }
      const y = (1 - p) * 46, x = r.x + (1 - p) * 13, z = r.z - (1 - p) * 4;
      P([1, 0.35, 0.1], 1); P([1, 0.6, 0.2], 1 - p * 0.8);
      for (let i = 0; i < 26; i++) { const f = i / 26, g = f * 17; glow.add(x + g * 0.28 + (h1(i, 1) - 0.5) * 3 * f, y + g, z - g * 0.1, 9 * (1 - f * 0.75), 1, 0.6 - f * 0.4, 0.1, 0.7 * (1 - f), 0.8 + h1(i, Math.floor(t * 20))); }
      air2(x, y, z, 8, STONE, t * 5); glow.add(x, y, z, 12, 1, 0.45, 0.1, 0.8, 0.6);
    }
    for (const b of S.bolts) {
      const at = Math.min(b.len, b.at + b.v * dt), x = b.x0 + b.dx * at, z = b.z0 + b.dz * at, y = 1.2 + (b.y0 - 1.2) * Math.max(0, 1 - at / 14), rot = -Math.atan2(b.dx, -b.dz * SIN);
      const tail = Math.min(at, b.k === 'spear' ? 30 : b.k === 'bolt' ? 13 : 7), c = b.k === 'lance' ? [0.4, 0.8, 1] : b.k === 'spear' ? [1, 0.75, 0.25] : [1, 0.85, 0.55];
      ribbon([0, 0.33, 0.66, 1].map((f) => [x - b.dx * tail * f, y, z - b.dz * tail * f]), b.w * (b.k === 'spear' ? 2 : 1.3), c, 0.75, 0.9);
      if (b.k === 'lance') air2(x, y, z, 4.2, ICE, rot); else air2(x, y, z, b.k === 'spear' ? 9 : 5, SPEAR, rot);
      glow.add(x, y, z, b.w * 3.4, ...c, 0.6);
      for (let i = 0; i < 6; i++) glow.add(x - b.dx * i * 1.5 + (h1(i, Math.floor(t * 30)) - 0.5) * 2, y, z - b.dz * i * 1.5, 0.8, ...c, 0.9);
    }
    for (const l of S.loot) { const p = clamp((l.t + dt) / l.life, 0, 1); loot.put(l.x, 1 + Math.sin(Math.min(1, p * 2.2) * 3.14) * 4, l.z, 5 + p * 2.5, boxR[p > 0.55 ? 1 : 0], Math.sin(p * 20) * 0.1 * (1 - p), 1, 0.1); glow.add(l.x, 3, l.z, 8 + p * 14, 1, 0.8, 0.3, 0.3 + p * 0.5); for (let i = 0; i < 14; i++) front.add(l.x + Math.cos(i * 2.4) * p * 7, 2 + Math.sin(p * 3.14) * 6 * h1(i, 2), l.z + Math.sin(i * 2.4) * p * 5, 0.9 * (1 - p), 1, 0.85, 0.35, 1); }
  }
  // where the next blow would strike: what the finger is choosing
  let aim = null;
  function mark(t) {
    if (!aim) return;
    const { q, x, z } = aim, B = BLOWS[S.form(q)], G = S.goal(q, x, z), c = G.ok ? [1, 0.82, 0.25] : HUE[q.k], b = 0.75 + Math.sin(t * 22) * 0.2;
    const poly = (P) => { ribbon(P, 1.5, c, 0.5); ribbon(P, 0.6, [1, 1, 1], b); };
    if (B.shape === 'ring') { poly(Array.from({ length: 41 }, (_, i) => [x + Math.cos(i / 40 * 6.283) * B.r, 0.1, z + Math.sin(i / 40 * 6.283) * B.r])); glow.add(x, 0.2, z, B.r * 2.3, ...c, 0.4); }
    if (B.shape === 'band') { poly([[x - B.w, 0.1, z - B.r], [x + B.w, 0.1, z - B.r], [x + B.w, 0.1, z + B.r], [x - B.w, 0.1, z + B.r], [x - B.w, 0.1, z - B.r]]); for (let i = -4; i <= 4; i++) glow.add(x + i * 2.4, 0.2, z, 5, ...c, 0.4); }
    if (B.shape === 'lane') {
      const d = Math.hypot(x - q.x, z - q.z) || 1, dx = (x - q.x) / d, dz = (z - q.z) / d, L = Math.min(62, (TOP + 4 - q.z) / Math.min(-0.2, dz)), side = (k, f, w) => [q.x + dx * f - dz * k * w, 0.1, q.z + dz * f + dx * k * w], w0 = S.form(q) === 'fire-a' ? 1 : B.r;
      poly([side(-1, 5, w0), side(-1, L, B.r)]); poly([side(1, 5, w0), side(1, L, B.r)]);
      for (let i = 0; i < 12; i++) { const f = 5 + ((i / 12 + t * 2) % 1) * (L - 5); glow.add(q.x + dx * f, 0.2, q.z + dz * f, B.r * 1.6, ...c, 0.35); }
    }
  }
  // how many of those his blow is made for are there: enough — it turns gold, and a diamond comes back
  function tally(t) {
    if (!aim) return;
    const { q, x, z } = aim, G = S.goal(q, x, z), B = BLOWS[S.form(q)], y = z - (B.shape === 'ring' ? B.r * 0.8 : 4) - 2, h = G.ok ? 4.6 + Math.sin(t * 12) * 0.4 : 3.4;
    write(`${Math.min(99, G.n)}/${G.need}`, clamp(x, -9, 9), 0, y, h, G.ok ? [1, 0.86, 0.3] : [1, 0.96, 0.88], 1);
    if (G.ok) write('◆', clamp(x, -9, 9), 0, y - 4.4, 4.2, [0.45, 0.95, 1], 1);
  }
  function effects(t, dt) {
    if (S.shield > 0) { const a = Math.min(1, S.shield) * 0.9; ribbon(Array.from({ length: 25 }, (_, i) => [(i / 24 - 0.5) * 30, 0.2, -7.2 - Math.sin(i / 24 * 3.14) * 3]), 1.8, [0.5, 0.9, 1], a); for (let i = 0; i < 15; i++) ice.put((i - 7) * 2.1, 0, -7 - Math.sin(i / 14 * 3.14) * 3, 3.4 + (i % 3) * 0.7, ICE, 0, 1, 0.06); }
    if (S.tricks.feet) for (let i = 0; i < 9; i++) glow.add((i - 4) * 3.6, 0.2, -10 - (i % 2) * 2, 7, 0.3, 0.7, 1, 0.16 + 0.05 * Math.sin(t * 2 + i));
    for (const b of S.fx) {
      const p = clamp((b.t + dt) / b.life, 0, 1), q = 1 - p;
      switch (b.k) {
        case 'boom': glow.add(b.x, 1.4, b.z, 9 * q, 1, 0.75, 0.4, 0.8 * q); for (let i = 0; i < 12; i++) glow.add(b.x + Math.cos(i * 2.4) * p * 4, 1 + Math.sin(p * 3.1) * 2.5 * h1(i, b.x), b.z + Math.sin(i * 2.4) * p * 4, 0.7 * q, 1, 0.6, 0.2, 1); break;
        case 'dust': for (let i = 0; i < 20; i++) { const a = i * 2.4, d = b.r * (0.2 + p) * (0.4 + 0.6 * h1(i, b.z)); smoke.add(b.x + Math.cos(a) * d, 0.5 + p * 2.4 * h1(b.x, i), b.z + Math.sin(a) * d, 2.5 * (0.6 + p), 0.78, 0.66, 0.5, 0.6 * q, 0.8 + i); } if (p < 0.6) for (let i = 0; i < 9; i++) air.put(b.x + Math.cos(i * 2.1) * p * 7, Math.sin(p * 5) * 3 * h1(i, 1), b.z + Math.sin(i * 2.1) * p * 7, 0.9, STONE, i, 1, 0.5); break;
        case 'burst': glow.add(b.x, 2, b.z, 15 * q, 1, 0.8, 0.4, q); if (p < 0.4) { _c[0] = _c[1] = _c[2] = 1; _c[3] = 0.3; foe.put(b.x, 0, b.z, 8.4 + p * 8, barR[3], 0, 1, 0.09, _c); }
          for (let i = 0; i < 22; i++) { const a = i * 2.4, d = p * (3 + 6 * h1(i, 2)); glow.add(b.x + Math.cos(a) * d, 1.5 + Math.sin(p * 3.14) * 4 * h1(i, 5), b.z + Math.sin(a) * d, 0.8 * q, 1, 0.75, 0.3, q); } for (let i = 0; i < 12; i++) smoke.add(b.x + Math.cos(i * 2.4) * p * 5, 1 + p * 2, b.z + Math.sin(i * 2.4) * p * 5, 2 + p * 3, 0.8, 0.68, 0.5, 0.5 * q, 0.8 + i); break;
        case 'stuck': if (b.z < -15) air.put(b.x, 0, b.z, 1.9, ARROW, 3.14 - b.a * 0.4, 1, 0.8); break;
        case 'strike': {
          const a = q ** 0.7, sd = Math.floor(b.t * 26);
          for (let k = 0; k < 2; k++) { const P = jag(b.x0, b.y0, b.z0, b.x, 1, b.z, 12, 2.4, sd + k * 31); ribbon(P, 2.6 * a, [0.35, 0.4, 1], 0.6 * a); ribbon(P, a, [0.75, 0.8, 1], a); }
          glow.add(b.x, 1.2, b.z, 13 * a, 0.5, 0.55, 1, 0.85 * a); front.add(b.x0, b.y0, b.z0, 5 * a, 0.6, 0.6, 1, 0.5 * a);
          for (let i = 0; i < 5; i++) { const an = i * 1.257 + b.x; ribbon(jag(b.x, 0.8, b.z, b.x + Math.cos(an) * 5, 0.5, b.z + Math.sin(an) * 5, 5, 1.6, sd + i * 7), 0.8 * a, [0.6, 0.65, 1], 0.9 * a, 0.7); }
          break;
        }
        case 'nova': { const k = b.s || 1; ribbon(Array.from({ length: 33 }, (_, i) => [b.x + Math.cos(i / 32 * 6.283) * (2 + p * 9) * k, 0.4, b.z + Math.sin(i / 32 * 6.283) * (2 + p * 9) * k]), (2.4 * q + 0.2) * Math.sqrt(k), [0.5, 0.9, 1], q); glow.add(b.x, 1, b.z, 20 * q * k, 0.5, 0.85, 1, 0.9 * q); break; }
        case 'gain': write('◆', b.x, 5 + p * 6, b.z - 2, 4.4 * (p < 0.2 ? p * 5 : 1), [0.45, 0.95, 1], Math.min(1, q * 2.5)); front.add(b.x, 5 + p * 6, b.z - 2, 11 * q, 0.4, 0.9, 1, 0.8 * q); for (let i = 0; i < 12; i++) front.add(b.x + Math.cos(i * 2.4) * p * 6, 5 + p * 5 + Math.sin(i * 2.4) * p * 4, b.z - 2, 0.9 * q, 0.6, 1, 1, q); break;
        case 'curse': { const P = jag(b.x, 9.4 * UPY, b.z + 9.4 * UPZ, b.x1, 4, b.z1 - 2, 9, 1.4, Math.floor(b.t * 26)); ribbon(P, 2 * q, [0.2, 0.8, 0.1], 0.7 * q); ribbon(P, 0.8 * q, [0.8, 1, 0.5], q); front.add(b.x1, 4, b.z1 - 2, 9 * q, 0.4, 1, 0.2, 0.8 * q); break; }
        case 'roots': for (let i = 0; i < 9; i++) { const a = i * 0.698 + b.x, P = jag(b.x, 0.2, b.z, b.x + Math.cos(a) * 5.5 * Math.min(1, p * 6), 0.2, b.z + Math.sin(a) * 4.6 * Math.min(1, p * 6), 6, 1.2, i * 9); ribbon(P, 0.8, [0.2, 0.32, 0.12], Math.min(1, q * 4)); ribbon(P, 0.3, [0.5, 0.75, 0.25], Math.min(1, q * 4)); } break;
        case 'steam': for (let i = 0; i < 12; i++) { const a = i * 2.4; smoke.add(b.x + Math.cos(a) * (1 + p * 3), 0.6 + p * (3 + h1(i, 2) * 3), b.z + Math.sin(a) * (1 + p * 2), 2.4 + p * 3, 0.93, 0.96, 1, 0.55 * q, 0.8 + i); } glow.add(b.x, 1, b.z, 9 * q, 0.8, 0.95, 1, 0.6 * q); break;
        case 'over': { const sd = Math.floor(b.t * 30); for (let i = 0; i < 7; i++) { const a = i * 0.9 + b.x; ribbon(jag(b.x, 1, b.z, b.x + Math.cos(a) * (3 + p * 3), 0.6, b.z + Math.sin(a) * (3 + p * 3), 5, 1.8, sd + i * 7), 1.1 * q, i % 2 ? [1, 0.6, 0.2] : [0.7, 0.6, 1], q, 0.6); } glow.add(b.x, 1, b.z, 12 * q, 1, 0.6, 0.6, 0.8 * q); break; }
        case 'puff': for (let i = 0; i < 10; i++) smoke.add(b.x + Math.cos(i * 2.4) * p * 2.5, 1 + p * 2 * h1(i, 1), b.z + Math.sin(i * 2.4) * p * 2, 2.4, 0.75, 0.95, 0.92, 0.6 * q, 0.8 + i); break;
        case 'cast': behind.add(b.x, 4, b.z - 3, 20 * q + 5, ...HUE[b.c], q); ribbon(Array.from({ length: 29 }, (_, i) => [b.x + Math.cos(i / 28 * 6.283) * (2 + p * 7), 0.1, b.z + Math.sin(i / 28 * 6.283) * (2 + p * 7)]), 2 * q, HUE[b.c], q); break;
        case 'bolt': {
          const w = (0.7 * q + 0.15) * (b.w || 1), s = Math.floor(b.t * 24);
          for (let i = 0; i + 1 < b.pts.length; i++) { const [x0, y0, z0] = b.pts[i], [x1, y1, z1] = b.pts[i + 1], P = jag(x0, y0, z0, x1, y1, z1, 6, 1.8, s + i * 5); ribbon(P, w * 1.9, [0.42, 0.34, 1], 0.55 * q); ribbon(P, w * 0.7, [0.85, 0.8, 1], q); glow.add(x1, y1, z1, 3.8 * q, 0.65, 0.5, 1, 0.8 * q); }
          break;
        }
        case 'rank': {
          const c = HUE[b.c], H = SIZE[b.lv - 1];
          behind.add(b.x, 2, b.z, 18 * q, ...c, q); for (let i = 0; i < 7; i++) behind.add(b.x, 1 + i * 2.6 * UPY, b.z + i * 2.6 * UPZ, 7 * q, ...c, 0.7 * q);
          for (let i = 0; i < 34; i++) { const g = Math.min(1, p * (1 + h1(i, 4))), a = i * 2.4; front.add(b.x + Math.cos(a) * (2 + g * 4), g * H * (0.4 + h1(i, 8) * 0.6), b.z + Math.sin(a) * (1 + g * 3), 0.8 * (1 - g), 1, 0.9, 0.55, 1 - g); }
          break;
        }
        case 'heal': behind.add(b.x, 2, b.z, 14 * q, 0.4, 1, 0.4, 0.8 * q); for (let i = 0; i < 16; i++) { const g = Math.min(1, p * (1 + h1(i, 4) * 0.6)); front.add(b.x + Math.sin(i * 2.4) * 3, g * 8, b.z + Math.cos(i * 2.4) * 1.5, 0.9 * (1 - g), 0.5, 1, 0.45, 1 - g); } break;
      }
    }
  }
  function shots(dt) {
    const at = (s, f) => [s.x0 + (s.x1 - s.x0) * f + (s.bow || 0) * 4 * f * (1 - f), s.y0 + (s.y1 - s.y0) * f + 4 * s.arc * f * (1 - f), s.z0 + (s.z1 - s.z0) * f], n = fine > 0.7 ? 6 : 4;
    for (const s of S.shots) {
      const tt = s.t + dt;
      if (tt < 0) continue;
      const f = Math.min(1, tt / s.T), [x, y, z] = at(s, f);
      if (s.k === 'archer') {
        const [a, b, c] = at(s, f + 0.02), rot = -Math.atan2(a - x, (z - c) * SIN + (b - y) * COS), C = s.col === 2 ? [1, 0.5, 0.12] : s.col ? [0.6, 1, 0.3] : [0.95, 0.95, 0.8];
        for (let i = 0; i < n; i++) { const [u, w, q] = at(s, Math.max(0, f - i * (s.rain ? 0.05 : 0.02))); glow.add(u, w, q, (s.col === 2 ? (s.rain ? 2 : 1.5) : 0.75) - i * 0.1, ...C, (s.col ? 0.6 : 0.28) - i * 0.04, s.col === 2 ? 0.8 + i : 0); }
        air.put(x, y, z, s.rain ? 2.8 : 2.1, ARROW, rot, 1, 0.5);
      } else if (s.k === 'tinker') {
        glow.add(x, y, z, 2.6, 1, 0.55, 0.2, 0.5); for (let i = 1; i < n; i++) { const [u, w, q] = at(s, Math.max(0, f - i * 0.035)); smoke.add(u, w, q, 1 + i * 0.25, 0.3, 0.27, 0.27, 0.4 - i * 0.05, 0.8 + i); }
        air2(x, y, z, s.rain ? 3.2 : 1.5 + s.lv * 0.22, BALL, tt * 6);
      } else if (s.k === 'druid') {
        glow.add(x, y, z, 2.6 + s.lv * 0.2, 0.2, 0.95, 0.85, 0.8); glow.add(x, y, z, 1.1, 0.9, 1, 1, 1); for (let i = 1; i < n; i++) { const [u, w, q] = at(s, Math.max(0, f - i * 0.035)); glow.add(u + Math.sin(i * 2 + tt * 30) * 0.3, w, q, 1.5 - i * 0.2, 0.2, 0.9, 0.7, 0.7 - i * 0.09); }
      } else {
        const F = s.k === 'fire', big = 0.8 + s.lv * 0.16;
        glow.add(x, y, z, 3.8 * big, F ? 1 : 0.3, F ? 0.5 : 0.75, F ? 0.12 : 1, 0.75);
        for (let i = 0; i < n * 2; i++) { const [u, w, q] = at(s, Math.max(0, f - i * 0.022)); glow.add(u + Math.sin(i * 9 + tt * 40) * 0.2, w, q, (1.9 - i * 0.12) * big, F ? 1 : 0.5, F ? 0.72 - i * 0.05 : 0.85, F ? 0.3 - i * 0.025 : 1, 0.85 - i * 0.06, 0.7 + i); }
      }
    }
  }
  function legends(t) {
    for (const b of S.beams) {
      if (b.x1 === null) continue;
      const a = Math.max(0, Math.min(1, b.t * 7) * Math.min(1, (b.life - b.t) * 5)), w = 1 + Math.sin(t * 41) * 0.1, at = (f) => [b.x0 + (b.x1 - b.x0) * f, b.y0 + (0.9 - b.y0) * f, b.z0 + (b.z1 - b.z0) * f];
      const wave = (sd, am) => Array.from({ length: 19 }, (_, j) => { const f = j / 18, q = at(f); q[0] += Math.sin(f * 15 - t * 24 + sd) * am * Math.min(1, f * 4); return q; });
      ribbon(wave(0, 0.5), 7 * w, [0.9, 0.16, 0.02], 0.6 * a); ribbon(wave(1, 0.4), 3.6 * w, [1, 0.34, 0.03], 0.8 * a); ribbon(wave(2.5, 0.55), 1.6 * w, [1, 0.6, 0.14], 0.8 * a); ribbon(wave(4.2, 0.55), 1.1 * w, [1, 0.85, 0.4], 0.9 * a);
      for (let i = 0, n = Math.round(60 * fine); i < n; i++) { const p = (t * (1.3 + h1(i, 4)) + h1(i, 1)) % 1, f = (p + h1(i, 2) * 0.3) % 1, [x, y, z] = at(f), o = (h1(i, 7) - 0.5) * 3.6; glow.add(x + o, y + Math.abs(o) * 0.5, z, 1.7 - p * 0.7, 1, 0.55 - h1(i, 3) * 0.3, 0.08, 0.75 * a * (1 - p * 0.5), 0.6 + h1(i, 5)); }
      front.add(b.x0, b.y0, b.z0, 5.5 * w, 1, 0.6, 0.2, 0.6 * a);
    }
    for (const v of S.vort) {
      const a = Math.max(0, Math.min(1, v.t * 3) * Math.min(1, (v.life - v.t) * 4)), r = v.r * (0.55 + 0.45 * Math.min(1, v.t * 1.6));
      for (let i = 0; i < 9; i++) smoke.add(v.x + Math.cos(i * 2.4 - t * 2) * r * 0.5, 0.3, v.z + Math.sin(i * 2.4 - t * 2) * r * 0.5, r * 1.3, 0.05, 0.14, 0.42, 0.2 * a);
      glow.add(v.x, 0.6, v.z, r * 2.4, 0.05, 0.3, 1, 0.4 * a);
      for (let k = 0; k < 6; k++) { const P = []; for (let j = 0; j <= 20; j++) { const f = j / 20, an = -t * 5.2 + k * 1.047 - f * 3.6, d = r * (1 - f * 0.9); P.push([v.x + Math.cos(an) * d, 0.5 + f * 2.2, v.z + Math.sin(an) * d]); } ribbon(P, 1.9, k % 2 ? [0.08, 0.36, 1] : [0.2, 0.62, 1], 0.9 * a, -0.15); }
      for (let i = 0, n = Math.round(60 * fine); i < n; i++) { const p = (t * 0.7 + h1(i, 1)) % 1, an = -t * 6 - p * 4 + i * 2.4, d = r * (1 - p); glow.add(v.x + Math.cos(an) * d, 0.6 + p * 5, v.z + Math.sin(an) * d, 0.75, 0.8, 0.95, 1, a * Math.sin(p * 3.14)); }
      glow.add(v.x, 2.4, v.z, 5 + Math.sin(t * 19) * 0.5, 0.75, 0.95, 1, 0.9 * a);
    }
  }
  function heroes(t) {
    const lost = S.over === 'lost' ? Math.min(1, (S.t - S.overAt) * 1.6) : 0;
    seats.forEach((s, i) => {
      const q = S.squads.find((o) => o.cell === i), k = q ? 0.8 + q.lv * 0.12 : 1;
      s.spot.visible = !!q; s.empty.visible = !q; s.spot.scale.set(k, k, 1);
      s.ult.visible = !!q?.way && !S.over;
      if (s.ult.visible) { const hot = S.ready(q) ? 1 : 0, z = hot ? 1.06 + Math.sin(t * 6) * 0.06 : 1; s.ult.scale.set(z, z, 1); s.ult.material.uniforms.p.value = hot ? 1 : Math.min(1, S.energy / BLOWS[S.form(q)].cost); s.ult.material.uniforms.hot.value = hot * (0.75 + Math.sin(t * 6) * 0.25); }
    });
    let order = 0;
    for (const q of [...S.squads].sort((a, b) => a.z - b.z)) {
      const k = q.kick, c = HUE[q.k], L = q.lv, beam = S.beams.find((b) => b.q === q && b.x1 !== null), f = q.stun > 0 ? 3 : beam || k > 0.78 ? 2 : k > 0.45 ? 3 : q.cd < 0.22 && !S.over ? 1 : 0;
      const won = S.over === 'won' ? Math.abs(Math.sin(S.t * 5 + q.x)) * 1.3 : 0, jump = (q.pop > 0 ? Math.sin((1 - q.pop) * 3.14) * 1.6 : 0) + won;
      const size = SIZE[L - 1] * (1 + Math.sin(t * 2.2 + q.x) * 0.012 + q.pop * 0.18) * (k > 0.78 ? 1.03 : 1), hurt = S.t - S.hurtAt < 0.18 ? 0.35 : 0;
      const lean = lost ? (q.x < 0 ? 1 : -1) * lost * 1.4 : q.stun > 0 ? Math.sin(t * 7) * 0.09 : beam ? clamp(beam.x1 * -0.006, -0.12, 0.12) : q.tx !== undefined ? clamp((q.tx - q.x) * -0.006, -0.1, 0.1) * Math.min(1, k * 2) : 0;
      const dim = q.stun > 0 ? 0.6 : 1, look = lookOf(q.k, L, q.way), O = own[order++];
      _c[0] = dim; _c[1] = (1 - hurt) * dim; _c[2] = (1 - hurt) * dim; _c[3] = q.pop > 0.6 ? (q.pop - 0.6) * 2 : 0;
      O.use(lookT(look)); O.put(q.x - (look === 'storm-a4' ? 1 : 0), jump, q.z, size, heroR[f], lean, 1, FOOT, _c);
      if (q.stun > 0) stars(t, q.x, q.z, size * 0.85, 2.4);
      if (lost) continue;
      if (L > 1) behind.add(q.x, 1.2, q.z - 0.5, 5 + L * 2.2, ...c, 0.09 + L * 0.06);
      const ready = S.ready(q);
      if (ready) { behind.add(q.x, 4, q.z - 3, 17 + Math.sin(t * 6) * 2, 1, 0.8, 0.3, 0.55); for (let i = 0; i < 12; i++) { const p = (t * 0.9 + i / 12) % 1; front.add(q.x + Math.sin(i * 2.4) * 4, p * 10, q.z + Math.cos(i * 2.4) * 1.6, 0.75, 1, 0.9, 0.45, Math.sin(p * 3.14)); } }
      else if (L > 2) for (let i = 0; i < L * 5 - 8; i++) { const p = (t * 0.7 + h1(i, q.x)) % 1; front.add(q.x + Math.sin(i * 2.4) * (2 + L * 0.5), p * size * 0.6, q.z + Math.cos(i * 2.4) * 1.4, 0.55, ...c, 0.95 * Math.sin(p * 3.14)); }
      if (k > 0.3) { const [x, y, z] = tipOf(q); front.add(x, y, z, (2.4 + L * 1.3) * k, ...c, 0.75 * k); }
      if (q.rapid > 0) for (let i = 0; i < 10; i++) { const p = (t * 1.4 + i / 10) % 1; front.add(q.x + Math.sin(i * 2.4) * 2.6, p * 6, q.z + Math.cos(i * 2.4), 0.6, 0.55, 1, 0.25, 1 - p); }
      for (let i = 0, n = S.topOf(q); i < n; i++) write('◆', q.x + (i - (n - 1) / 2) * 1.15, -0.2 * UPY, q.z + 1.9, (i === L - 1 ? 1 + q.pop * 0.8 : 1) * 1.7, i < L ? (L > 3 ? [1, 0.85, 0.29] : [1, 0.91, 0.72]) : [0.23, 0.16, 0.14], 1);
      // what his blow costs
      if (q.way && !S.over) for (let i = 0, n = BLOWS[S.form(q)].cost; i < n; i++) write('◆', q.x + (i - (n - 1) / 2) * 1.5, 0, q.z + 3.9, 2, ready ? [0.45, 0.95, 1] : [0.2, 0.4, 0.47], 1);
    }
  }
  function barrelCards(t, dt) {
    const lvl = (k) => S.squads.find((q) => q.k === k)?.lv || 0;
    for (const b of S.barrels) {
      if (b.gone) { const k = Math.max(0, 1 - b.gone / 0.6); cards.put(b.x, 7, b.dz, 7.2 * k, cardOf(b.k, lvl(b.k) + b.up - 1), b.gone * 2, CA, 0.1); continue; }
      _c[0] = _c[1] = _c[2] = 1; _c[3] = b.hit * 0.25;
      if (b.up > 1) { glow.add(b.x, 6, b.dz, 15 + Math.sin(t * 5) * 1.5, 1, 0.8, 0.25, 0.4); }
      cards.put(b.x, 7 + Math.sin(t * 3 + b.id) * 0.2, b.dz, 7.2, cardOf(b.k, lvl(b.k) + b.up - 1), Math.sin(t * 2 + b.id) * 0.05, CA, 0.1, _c);
      write(String(Math.ceil(b.hp)), b.x, 2.55 * UPY, b.dz + 2.55 * UPZ, 2.7 + b.hit * 0.6, [0.23, 0.16, 0.14], 1, 1);
    }
    const f = S.focus;
    target.visible = !!f;
    if (f) { const k = (f.bar ? 7.6 : f.r * 4.2) + Math.sin(t * 7) * 0.5; target.position.set(f.dx ?? f.x, 0.05, (f.dz ?? f.z) - 0.3); target.scale.set(k, k, 1); }
    for (const c of S.cards) {
      const p = clamp((c.t + dt) / c.life, 0, 1), e = p < 0.35 ? 0 : ((p - 0.35) / 0.65) ** 2 * (3 - 2 * (p - 0.35) / 0.65), tx = c.to === null ? 0 : CELLS[c.to], s = 6 + Math.sin(Math.min(1, p / 0.35) * 1.57) * 3.4 - e * 5.5, side = c.x < tx ? -3 : 3;
      const at = (g) => [c.x + (tx - c.x) * g + Math.sin(g * 3.14) * side, 5 * (1 - g) + 2, c.z + (CZ - c.z) * g], [x, y, z] = at(e);
      cards.put(x, y, z, s * 1.3, cardOf(c.k, c.lv), Math.sin(p * 9) * 0.08 * (1 - e), CA, 0.3);
      glow.add(x, 5, z, 9, 1, 0.85, 0.45, 0.5);
      if (e > 0) for (let i = 0; i < 12; i++) { const [u, w, q] = at(Math.max(0, e - i * 0.025)); glow.add(u, w, q, 2.4 - i * 0.16, 1, 0.8, 0.35, 0.7 - i * 0.05); }
    }
    for (const n of S.nums) { const p = clamp((n.t + dt) / n.life, 0, 1), h = Math.min(2.5, 1.3 + Math.sqrt(n.v) * 0.04) * (p < 0.15 ? 0.6 + p * 4 : 1.2 - p * 0.2) * 1.25, y = 2 + p * 3.2; write(String(Math.round(n.v)), n.x, y * UPY, n.z + y * UPZ, h, NUM[n.k] || NUM.archer, Math.min(1, (1 - p) * 2.5)); }
  }

  const parts = [low, foe, dec, ice, ...own, loot, air, cards, text, smoke, glow, behind, front, scorch, rime];
  const project = (x, y, z) => { _v.set(x, y, z).project(cam); return [left + (_v.x + 1) / 2 * vw, (1 - _v.y) / 2 * vh]; };
  return {
    renderer,
    get left() { return left; },
    get width() { return vw; },
    set fine(v) { fine = v; },
    // the pictures of a battle's place and of the run's chief, loaded ahead; resolves when they can be shown
    prepare(place, chief) {
      const need = [];
      if (place !== 'meadow' && !placeI[place]) need.push(Promise.all(['field', 'decor'].map((n) => img(`art/place/${place}-${n}.webp`))).then((L) => { placeI[place] = L; }));
      if (chief && !chiefI[chief]) need.push(img(`art/chief/${chief}.webp`).then((i) => { chiefI[chief] = i; }));
      return Promise.all(need);
    },
    setPlace(place, chief) {
      if (place !== nowPlace && placeI[place]) {
        const [f, d] = placeI[place].map(texOf), old = [ground.material.uniforms.map.value, decT];
        ground.material.uniforms.map.value = f; dec.use(d); decT = d; for (const o of old) o.dispose();
        scene.background.setHex(PLACE[place], T.LinearSRGBColorSpace); nowPlace = place;
      }
      if (chief && chief !== nowChief && chiefI[chief]) { const c = texOf(chiefI[chief]); renderer.copyTextureToTexture(c, foeT, null, new T.Vector2(1024, 2048)); c.dispose(); nowChief = chief; }
    },
    setBattle(s) {
      S = s; scars = []; aim = null; S.tip = tipOf;
      for (const n in heroT) if (!HEROES.some((k) => n === k + '-1')) { heroT[n].dispose(); delete heroT[n]; }
      for (const o of own) o.use(blank);   // (a layer with a dropped picture would load it again, for nobody)
    },
    // the pictures that are about to be needed go to the graphics memory before they are: no hitch when they come
    warm(list) { for (const n of list) if (heroI[n] && !heroT[n]) renderer.initTexture(lookT(n)); },
    // {q, x, z}: whose blow is being aimed and where; null — nobody's
    set aim(a) { aim = a; },
    // a point of the ground under a finger
    ground(x, y) { _v.set((x - left) / vw * 2 - 1, 1 - y / vh * 2, 0.5).unproject(cam).sub(cam.position); const k = -cam.position.y / _v.y; return { x: clamp(cam.position.x + _v.x * k, -W + 1, W - 1), z: clamp(cam.position.z + _v.z * k, -60, -8), low: cam.position.z + _v.z * k > FRONT + 1 }; },
    resize(w, h, pr) {
      vh = h; vw = Math.min(w, Math.round(h * MAX_ASPECT)); left = Math.round((w - vw) / 2);
      renderer.setPixelRatio(pr); renderer.setSize(vw, vh); renderer.domElement.style.left = left + 'px';
      cam.aspect = vw / vh; cam.fov = 2 * Math.atan(Math.tan(15 * Math.PI / 180) * Math.max(1, BASE_ASPECT / cam.aspect)) * 180 / Math.PI; cam.updateProjectionMatrix();
      pointK.value = vh * pr / (2 * Math.tan(cam.fov * Math.PI / 360));
    },
    // alpha: how far between the last two steps of the battle (0..1)
    render(alpha) {
      const dt = (alpha - 1) / 30, t = S.t + dt;
      for (const p of parts) p.begin();
      ri = 0;
      for (const [x, z, k, f] of DEC) dec.put(x, 0, z, f ? 3.6 : k < 2 ? 10.5 : 4.6, decR[k], Math.sin(t * 0.8 + x) * 0.012, 1, 0.07);
      foes(t, alpha); fields(t); things(t, dt); mark(performance.now() / 1000); tally(performance.now() / 1000); effects(t, dt); shots(dt); legends(t); heroes(t); barrelCards(t, dt);
      for (const p of parts) p.end();
      rg.setDrawRange(0, ri); for (const k in ra) { ra[k].clearUpdateRanges(); ra[k].addUpdateRange(0, ri * ra[k].itemSize); ra[k].needsUpdate = true; }
      renderer.render(scene, cam);
    },
    screenOf: (o) => { const h = o.flat ? 0 : o.bar ? 7 : 5; return project(o.x, h * UPY, o.z + h * UPZ); },
    // what is under a finger: a barrel with its card, a legend ready to strike, a big enemy
    // aiming: only the heroes count, the rest is ground
    pick(x, y, aiming = false) {
      const hit = (o, w, h, pad) => { const [a, b] = project(o.x - w / 2, 0, o.z), [c, d] = project(o.x + w / 2, h * UPY, o.z + h * UPZ); return x > a - pad && x < c + pad && y < b + pad && y > d - pad; };
      let best = null, bd = 1e9;
      if (!aiming) for (const b of S.barrels) if (!b.done && hit(b, 6, 13.5, 16)) { const [cx2, cy] = project(b.x, 6 * UPY, b.z + 6 * UPZ), d = Math.hypot(cx2 - x, cy - y); if (d < bd) { bd = d; best = b; } }
      if (best) return { barrel: best };
      for (const q of S.squads) if (hit(q, 6, SIZE[q.lv - 1] * 0.85, 6)) { const d = Math.abs(project(q.x, 0, q.z)[0] - x); if (d < bd) { bd = d; best = q; } }
      if (best || aiming) return best && { hero: best };
      for (const e of S.e) if ((e.ward || e.thief) && !e.dead && e.z > -60 && hit(e, 4, 6, 16)) return { foe: e };
      for (const e of S.e) if (e.totem && !e.dead && hit(e, 4, 9, 12)) return { foe: e };
      for (const e of S.e) if (e.big && !e.dead && hit(e, e.r * 2, e.boss ? 14 : 7, 10)) return { foe: e };
      return null;
    },
  };
}
