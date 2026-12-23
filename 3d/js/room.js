// The study: a cutaway 3D room with a robot to walk and objects to use.
import * as THREE from 'three';
import { std, box, cyl, ball, at, makeCube } from './parts.js';
import { T, onTheme } from './theme.js';
import { EQUATIONS } from './board.js';

const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData = { g, w, h, draw }; return t; };
const redraw = (t, ...a) => { t.userData.draw(t.userData.g, t.userData.w, t.userData.h, ...a); t.needsUpdate = true; };
const math = (s, d = true) => { try { return `<div class="m">${katex.renderToString(s, { displayMode: d })}</div>`; } catch { return `<div class="m">\\(${s}\\)</div>`; } };
function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// simulated series shared by the monitors and the filter lab
const N = 260, truth = [], noisy = []; { const r = rng(77), n = () => r() + r() + r() + r() - 2; for (let i = 0; i < N; i++) { truth.push(Math.sin(i / 26) * .9 + Math.sin(i / 61 + 1) * .7); noisy.push(truth[i] + n() * .62); } }
const ema = a => { const y = [noisy[0]]; for (let i = 1; i < N; i++) y.push((1 - a) * y[i - 1] + a * noisy[i]); return y; };
const rmse = a => { const y = ema(a); let s = 0; for (let i = 20; i < N; i++) s += (y[i] - truth[i]) ** 2; return Math.sqrt(s / (N - 20)); };
function plot(g, w, h, ys, color, lw, n = N) { g.strokeStyle = color; g.lineWidth = lw; g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(i / (N - 1) * w, h / 2 - ys[i] * h * .19); g.stroke(); }

export function start() {
  const cv = $('#rcanvas'), stage = $('#stage');
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.75 : 2));
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 80), bgN = new THREE.Color('#070b15'), bgD = new THREE.Color('#8fb4da'); scene.background = bgN.clone();
  const spots = {}, anim = [], solids = [];
  const solid = (x, z, hx, hz) => solids.push([x - hx - .3, x + hx + .3, z - hz - .3, z + hz + .3]);
  const spot = (id, name, obj, dot) => { obj.userData.id = id; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, depthTest: false, transparent: true })); m.position.set(...dot); m.userData.id = id; scene.add(m); spots[id] = { name, obj, m }; };
  const dotTex = tex(64, 64, g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, '#fff'); r.addColorStop(.28, '#fff'); r.addColorStop(.34, 'rgba(179,207,236,.75)'); r.addColorStop(1, 'rgba(179,207,236,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const grp = (x, y, z) => at(new THREE.Group(), x, y, z, scene);

  // shell
  const wall = std('#35507f', { roughness: .95 }), trim = std('#dfe8f5'), wood = std('#a8683d', { roughness: .7 }), wood2 = std('#7a4a2c'), dark = std('#1a2234', { roughness: .45 }), white = std('#eef3fa'), blue = std('#b3cfec');
  const floorT = tex(1024, 1024, (g, w) => { const r = rng(5); for (let i = 0; i < 12; i++) { let y = -r() * 300; while (y < w) { const l = 220 + r() * 260, k = 118 + r() * 34; g.fillStyle = `rgb(${k + 34},${k - 12},${k - 52})`; g.fillRect(i * w / 12, y, w / 12, l); g.fillStyle = 'rgba(40,20,8,.5)'; g.fillRect(i * w / 12, y, 2, l); g.fillRect(i * w / 12, y, w / 12, 2); y += l; } } });
  at(new THREE.Mesh(new THREE.BoxGeometry(8.3, .3, 8.3), [dark, dark, std('#fff', { map: floorT, roughness: .55 }), dark, dark, dark]), 0, -.15, 0, scene);
  // back wall is built round the window opening (x -3.2..-.8, y 1.35..3.5)
  const W = (w, h, x, y) => at(box(w, h, .2, wall, 0), x, y, -4.1, scene); W(1, 4.3, -3.7, 2.15); W(4.9, 4.3, 1.65, 2.15); W(2.4, 1.35, -2, .675); W(2.4, .8, -2, 3.9);
  at(box(.2, 4.3, 8.4, wall, 0), -4.1, 2.15, 0, scene);
  at(box(8.4, .16, .08, trim), 0, .08, -3.97, scene); at(box(.08, .16, 8.2, trim), -3.97, .08, 0, scene); at(box(8.5, .12, .32, trim), 0, 4.34, -4.08, scene); at(box(.32, .12, 8.5, trim), -4.08, 4.34, 0, scene);

  // window with a Lahore skyline
  const skyT = tex(512, 460, (g, w, h, n = 1) => {
    const s = g.createLinearGradient(0, 0, 0, h); (n > .5 ? ['#0b1536', '#2c3f78', '#c9785a'] : ['#6fb0e6', '#b6dcf2', '#fbe3b6']).forEach((c, i) => s.addColorStop([0, .62, 1][i], c)); g.fillStyle = s; g.fillRect(0, 0, w, h);
    const r = rng(11); if (n > .5) { g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) g.fillRect(r() * w, r() * h * .5, 2, 2); }
    g.fillStyle = n > .5 ? '#fdf3d4' : '#fff6cf'; g.beginPath(); g.arc(405, 80, 26, 0, 7); g.fill();
    g.fillStyle = n > .5 ? '#33457c' : '#9dbdd6'; for (let x = 0; x < w; x += 34) { const t = 40 + r() * 80; g.fillRect(x, h - 70 - t, 32, t + 70); }
    g.fillStyle = n > .5 ? '#141c3d' : '#a4553f'; const dome = (x, y, a) => { g.beginPath(); g.moveTo(x - a, y); g.bezierCurveTo(x - a * 1.35, y - a, x - a * .5, y - a * 1.25, x, y - a * 1.75); g.bezierCurveTo(x + a * .5, y - a * 1.25, x + a * 1.35, y - a, x + a, y); g.fill(); g.fillRect(x - 1.5, y - a * 2.15, 3, a * .5); };
    g.fillRect(120, h - 118, 270, 118); g.fillRect(212, h - 145, 86, 145); [[170, 28], [255, 38], [340, 28]].forEach(([x, a]) => { g.save(); if (n <= .5) g.fillStyle = '#fbf6ec'; dome(x, h - (x === 255 ? 144 : 117), a); g.restore(); });
    for (const x of [78, 432]) { g.fillRect(x - 9, h - 270, 18, 270); g.fillRect(x - 14, h - 276, 28, 9); g.fillRect(x - 13, h - 180, 26, 6); g.save(); if (n <= .5) g.fillStyle = '#fbf6ec'; dome(x, h - 274, 11); g.restore(); }
    if (n > .5) { g.fillStyle = '#ffc873'; for (let i = 0; i < 9; i++) { const x = 134 + i * 28; g.beginPath(); g.arc(x, h - 60, 7, Math.PI, 0); g.fill(); g.fillRect(x - 7, h - 60, 14, 34); } }
  });
  const win = grp(-2, 2.42, -4.1), pane = new THREE.MeshBasicMaterial({ map: skyT, toneMapped: false }); at(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.15), pane), 0, 0, -.05, win);
  for (const [w, h, x, y] of [[2.6, .12, 0, 1.1], [2.75, .12, 0, -1.1], [.12, 2.2, -1.22, 0], [.12, 2.2, 1.22, 0], [.06, 2.15, 0, 0], [2.4, .06, 0, .25]]) at(box(w, h, .22, trim), x, y, .1, win);
  spot('window', 'Lahore window', win, [-2, 3.25, -3.8]);

  // desk, monitors, chair
  const desk = grp(1.75, 0, -3.25); at(box(3.4, .1, 1.3, wood), 0, 1.15, 0, desk); for (const x of [-1.5, 1.5]) at(box(.12, 1.12, 1.1, wood2), x, .56, 0, desk); at(box(2.9, .5, .06, wood2), 0, .85, -.5, desk); solid(1.75, -3.25, 1.7, .65);
  const scr = [0, 1, 2].map(k => tex(384, 240, (g, w, h, t = 0) => {
    g.fillStyle = '#081020'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b2b4b'; g.lineWidth = 1; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * h / 6); g.lineTo(w, i * h / 6); g.stroke(); }
    if (k === 1) { const n = Math.min(N, 30 + (t * 40 % 330) | 0); plot(g, w, h, noisy, '#4f6c9c', 2, n); plot(g, w, h, ema(.12), '#d5e7fb', 5, n); }
    if (k === 0) for (let i = 0; i < 22; i++) { const m = h / 2 + Math.sin(i * .5 + t * .4) * 45, b = 12 + 24 * Math.abs(Math.sin(i * 2.1 + t * .7)); g.fillStyle = Math.sin(i * 1.7 + t * .3) > 0 ? '#b3cfec' : '#3f78cf'; g.fillRect(i * 17 + 12, m - b - 12, 2, b * 2 + 24); g.fillRect(i * 17 + 7, m - b, 12, b * 2); }
    if (k === 2) for (let i = 0; i < 10; i++) { const a = 60 + 100 * Math.abs(Math.sin(i * 1.3 + t * .8)) * (1 - i / 22), b = 60 + 100 * Math.abs(Math.cos(i * 1.7 + t * .6)) * (1 - i / 22); g.fillStyle = '#b3cfec'; g.fillRect(w / 2 - 4 - a, 14 + i * 22, a, 15); g.fillStyle = '#ffb46a'; g.fillRect(w / 2 + 4, 14 + i * 22, b, 15); }
  }));
  scr.forEach((t, k) => { const m = grp(1.75 + (k - 1) * 1.12, 1.78, -3.5 + (k !== 1) * .12); m.rotation.y = (1 - k) * .28; at(box(1.12, .74, .06, dark), 0, 0, 0, m); at(new THREE.Mesh(new THREE.PlaneGeometry(1.04, .65), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })), 0, 0, .034, m); at(cyl(.04, .04, .4, dark), 0, -.42, -.04, m); at(box(.4, .03, .26, dark), 0, -.57, 0, m); m.userData.id = 'desk'; });
  at(box(.95, .035, .3, white), 0, 1.22, .3, desk); for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) at(box(.066, .02, .07, blue, .008), -.4 + i * .08, 1.247, .21 + r * .085, desk); at(ball(.07, white), .68, 1.22, .32, desk).scale.set(.8, .55, 1.2);
  spot('desk', 'Filter lab', desk, [1.75, 2.35, -3.3]);
  let clk = 9; anim.push((t, dt) => { if ((clk += dt) > .12) { clk = 0; scr.forEach(s => redraw(s, t)); } });
  const chair = grp(1.7, 0, -1.95); chair.rotation.y = .5; at(box(.75, .12, .7, blue, .05), 0, .68, 0, chair); at(box(.72, .85, .1, blue, .05), 0, 1.2, .36, chair); at(cyl(.045, .045, .5, dark), 0, .4, 0, chair); for (let i = 0; i < 5; i++) { const a = i * 1.257, l = at(box(.36, .05, .07, dark), Math.cos(a) * .18, .13, Math.sin(a) * .18, chair); l.rotation.y = -a; at(ball(.055, dark, 10), Math.cos(a) * .36, .055, Math.sin(a) * .36, chair); } solid(1.7, -1.95, .35, .35);
  // lamp
  const lampM = std('#fff1d8', { emissive: '#ffb46a' }); const lamp = grp(3.65, 0, -2.3); at(cyl(.22, .25, .05, dark), 0, .03, 0, lamp); at(cyl(.025, .025, 2.4, dark), 0, 1.2, 0, lamp); at(cyl(.2, .36, .42, lampM, 32), 0, 2.5, 0, lamp); solid(3.65, -2.3, .15, .15);

  // low bookcase under the window
  const shelf = grp(-2.1, 0, -3.68); at(box(2.9, .07, .55, wood), 0, 1.2, 0, shelf); at(box(2.9, .07, .55, wood), 0, .1, 0, shelf); at(box(2.76, .05, .5, wood), 0, .64, 0, shelf); for (const x of [-1.42, 0, 1.42]) at(box(.07, 1.16, .55, wood), x, .62, 0, shelf); at(box(2.85, 1.1, .03, wood2), 0, .65, -.26, shelf);
  { const r = rng(21), C = ['#b3cfec', '#eef3fa', '#3f6fb8', '#ffb46a', '#1f335c', '#c25b4a']; for (const y of [.14, .67]) for (const s of [-1.35, .07]) { let x = s; while (x < s + 1.12) { const w = .06 + r() * .07, h = .32 + r() * .12; const b = at(box(w, h, .34, std(C[r() * 6 | 0]), .008), x + w / 2, y + h / 2, .04, shelf); if (r() > .9) b.rotation.z = -.12; x += w + .006; } } } solid(-2.1, -3.68, 1.45, .28);
  spot('books', 'Bookcase', shelf, [-2.1, .95, -3.25]);
  const pot = (x, y, z, s, seed) => { const p = grp(x, y, z); p.scale.setScalar(s); at(cyl(.26, .2, .4, white), 0, .2, 0, p); const r = rng(seed), lm = std('#3f8f63', { side: 2 }), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(.16, .1, .15, .34, 0, .5); sh.bezierCurveTo(-.15, .34, -.16, .1, 0, 0); const lg = new THREE.ShapeGeometry(sh, 6); for (let i = 0; i < 22; i++) { const a = i * 2.4, h = .35 + r() * .75, d = .12 + r() * .34, st = new THREE.Group(); st.position.set(Math.cos(a) * d, .35 + h * .75, Math.sin(a) * d); st.rotation.set(0, -a + Math.PI / 2, 0); const lf = new THREE.Mesh(lg, lm); lf.rotation.x = .5 + r() * .9; lf.scale.setScalar(.8 + r() * .5); st.add(lf); p.add(st); const s1 = cyl(.012, .012, h * .8, lm, 5); s1.position.set(Math.cos(a) * d * .5, .35 + h * .37, Math.sin(a) * d * .5); s1.rotation.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35); p.add(s1); } return p; };
  pot(-3.2, 1.23, -3.65, .55, 4); pot(3.55, 0, -.6, 1.1, 9); solid(3.55, -.6, .25, .25);

  // whiteboard with typeset equations
  const wbT = tex(1024, 720, (g, w, h) => { g.fillStyle = '#fbfcff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#dbe4f1'; g.lineWidth = 3; g.strokeRect(20, 20, w - 40, h - 40); });
  EQUATIONS.forEach((s, i) => { const im = new Image(); im.onload = () => { const k = Math.min(820 / im.width, (i === 2 ? 180 : 105) / im.height), g = wbT.userData.g; g.drawImage(im, 90, [95, 280, 455][i], im.width * k, im.height * k); wbT.needsUpdate = true; }; im.src = 'data:image/svg+xml,' + encodeURIComponent(s); });
  const wb = grp(-3.96, 2.35, -1.55); wb.rotation.y = Math.PI / 2; at(box(2.85, 2.05, .06, trim), 0, 0, 0, wb); at(new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.9), std('#fff', { map: wbT, roughness: .3 })), 0, 0, .035, wb); at(box(1.5, .05, .14, trim), 0, -1.05, .08, wb); ['#e5484d', '#3f6fb8', '#1a2234'].forEach((c, i) => { const m = at(cyl(.022, .022, .24, std(c)), -.35 + i * .3, -1.0, .1, wb); m.rotation.z = 1.57; });
  spot('board', 'Whiteboard', wb, [-3.75, 3.15, -1.55]);

  // Galton board
  const gb = grp(-3.86, 1.1, 1.55); gb.rotation.y = Math.PI / 2; at(box(1.75, 2.9, .1, wood), 0, 1.35, -.03, gb); at(box(1.6, 2.75, .05, std('#101a30')), 0, 1.35, .02, gb);
  const DX = .135, ROWS = 10, TOP = 2.35, DY = .105, pegG = new THREE.InstancedMesh(new THREE.CylinderGeometry(.016, .016, .1, 8), std('#cfdced', { metalness: .7, roughness: .3 }), 66), O = new THREE.Object3D(); { let n = 0; O.rotation.x = Math.PI / 2; for (let r = 0; r < ROWS + 1; r++) for (let i = 0; i <= r; i++) { O.position.set((i - r / 2) * DX, TOP - r * DY, .09); O.updateMatrix(); pegG.setMatrixAt(n++, O.matrix); } pegG.count = n; } gb.add(pegG);
  for (let i = 0; i <= ROWS + 1; i++) at(box(.012, 1.0, .1, blue, 0), (i - (ROWS + 1) / 2) * DX, .57, .09, gb);
  at(box(1.75, .1, .22, wood), 0, -.05, .06, gb);
  const MAXB = 200, balls = new THREE.InstancedMesh(new THREE.SphereGeometry(.026, 10, 8), std('#ffb46a', { emissive: '#ff9447', emissiveIntensity: .35 }), MAXB); balls.frustumCulled = false; gb.add(balls); let drops = [], bins = [], gt = 0, live = false;
  function drop() { bins = Array(ROWS + 1).fill(0); drops = Array.from({ length: MAXB }, (_, i) => { const path = Array.from({ length: ROWS }, () => Math.random() < .5 ? 0 : 1), k = path.reduce((a, b) => a + b, 0), n = bins[k]++; return { path, k, t0: i * .035, x: (k - ROWS / 2) * DX + (n % 2 ? .029 : -.029), y: .1 + (n >> 1) * .046 }; }); gt = still ? 99 : 0; live = true; }
  anim.push((t, dt) => { if (!live) return; gt += dt; let done = true; O.rotation.set(0, 0, 0); drops.forEach((d, i) => {
    const u = (gt - d.t0) / .085; let x = 0, y = TOP + .13;
    if (u >= ROWS) { const f = (u - ROWS) * .085, y0 = TOP - ROWS * DY + .06; x = lerp((d.k - ROWS / 2) * DX, d.x, clamp(f * 4, 0, 1)); y = Math.max(d.y, y0 - 4.5 * f * f); if (y > d.y) done = false; }
    else if (u > 0) { done = false; const r = u | 0, f = u - r; let k = 0; for (let j = 0; j < r; j++) k += d.path[j]; const a = (k - r / 2) * DX; x = lerp(a, a + (d.path[r] - .5) * DX, f); y = TOP - r * DY + .055 - DY * f + Math.sin(f * Math.PI) * .035; } else done = false;
    O.position.set(x, y, .09); O.scale.setScalar(u > 0 ? 1 : .001); O.updateMatrix(); balls.setMatrixAt(i, O.matrix); }); O.scale.setScalar(1); balls.instanceMatrix.needsUpdate = true; if (done) live = false; });
  drop(); gt = 99; spot('galton', 'Galton board', gb, [-3.6, 4.0, 1.55]);

  // collector rack
  const rack = grp(-3.45, 0, 3.4); at(box(.85, 1.55, .85, dark, .05), 0, .78, 0, rack); const leds = []; for (let i = 0; i < 5; i++) { at(box(.05, .22, .72, std('#2b3854')), .42, .25 + i * .27, 0, rack); for (let j = 0; j < 4; j++) { const m = std('#0a0f1c', { emissive: j ? '#8fd0ff' : '#ffb46a' }); at(ball(.026, m, 8), .455, .25 + i * .27, -.26 + j * .1, rack); leds.push(m); } } solid(-3.45, 3.4, .43, .43);
  anim.push(t => leds.forEach((m, i) => { m.emissiveIntensity = Math.sin(t * (3 + i % 5) + i * 2.3) > 0 ? 2.4 : .15; })); spot('rack', 'PSX collector', rack, [-3.3, 1.9, 3.4]);

  // rug, table, cube, tea
  const rugT = tex(512, 512, (g, w, h, C = T.room.rug) => { for (let i = 0; i < 9; i++) { g.fillStyle = C[i]; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = (250 - i * 27) * (k % 2 ? .9 : 1); g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } g.fill(); } });
  const rug = at(new THREE.Mesh(new THREE.CircleGeometry(2.1, 64), std('#fff', { map: rugT, roughness: 1 })), 1, .012, 1.2, scene); rug.rotation.x = -Math.PI / 2;
  const table = grp(1.6, 0, 1.5); at(cyl(.85, .85, .08, wood, 48), 0, .82, 0, table); at(cyl(.07, .1, .8, wood2), 0, .4, 0, table); at(cyl(.45, .5, .05, wood2, 32), 0, .03, 0, table); solid(1.6, 1.5, .6, .6);
  const cube = makeCube(.72); at(cube.group, -.12, 1.28, -.1, table); cube.group.rotation.y = .5; let bob = 0;
  anim.push((t, dt) => { cube.update(dt, still ? 60 : 5); bob = lerp(bob, cube.busy() ? 1 : 0, .1); cube.group.position.y = 1.23 + bob * .28 + (still ? 0 : .02 * Math.sin(t * 1.5)); cube.group.rotation.y += dt * (.12 + bob * .5) * !still; const el = $('#moves'); if (el) el.textContent = cube.history.length; });
  spot('cube', "Rubik's cube", cube.group, [1.5, 2.05, 1.4]);
  const cup = at(new THREE.Group(), .48, .86, .3, table); at(cyl(.12, .09, .18, white), 0, .1, 0, cup); at(cyl(.105, .105, .01, std('#b9753f')), 0, .19, 0, cup); at(cyl(.19, .17, .02, white), 0, .01, 0, cup); const hd = at(new THREE.Mesh(new THREE.TorusGeometry(.055, .015, 8, 16), white), .13, .1, 0, cup);
  const steam = [0, 1, 2, 3].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, opacity: .1, depthWrite: false })); cup.add(s); return s; }); anim.push(t => steam.forEach((s, i) => { const u = (t * .3 + i / 4) % 1; s.position.set(Math.sin(u * 6 + i) * .04, .22 + u * .5, 0); s.scale.setScalar(.1 + u * .16); s.material.opacity = .16 * (1 - u); }));

  // robot
  const bot = grp(.1, 0, 2.7), face = new THREE.MeshBasicMaterial({ color: '#bfe2ff', toneMapped: false }); const body = at(new THREE.Group(), 0, 0, 0, bot);
  at(box(.56, .56, .44, white, .14), 0, .62, 0, body); at(box(.3, .16, .03, blue, .012), 0, .66, .22, body); const head = at(new THREE.Group(), 0, 1.18, 0, body); at(box(.68, .5, .52, white, .16), 0, 0, 0, head); at(box(.54, .34, .04, dark, .015), 0, 0, .255, head); const eyes = [-.12, .12].map(x => at(box(.075, .13, .02, face, .008), x, .01, .28, head)); at(cyl(.014, .014, .2, dark), 0, .34, 0, head); const tipM = std('#ffb46a', { emissive: '#ffb46a', emissiveIntensity: 1 }); at(ball(.05, tipM), 0, .46, 0, head);
  const limb = (x, y, w, h) => { const g = at(new THREE.Group(), x, y, 0, body); at(box(w, h, w * 1.2, blue, .05), 0, -h / 2, 0, g); return g; }; const legs = [limb(-.15, .38, .15, .38), limb(.15, .38, .15, .38)], arms = [limb(-.35, .82, .12, .42), limb(.35, .82, .12, .42)];
  const keys = new Set(); let goal = null, face0 = .6, step = 0, gait = 0, stuck = 0;
  const free = (x, z) => Math.abs(x) < 3.6 && Math.abs(z) < 3.7 && !solids.some(s => x > s[0] && x < s[1] && z > s[2] && z < s[3]);
  anim.push((t, dt) => {
    let dx = 0, dz = 0; const kx = keys.has('r') - keys.has('l'), kz = keys.has('d') - keys.has('u');
    if (kx || kz) { goal = null; const c = Math.cos(orb.yaw), s = Math.sin(orb.yaw); dx = kx * c + kz * s; dz = -kx * s + kz * c; } else if (goal) { dx = goal.x - bot.position.x; dz = goal.z - bot.position.z; if (Math.hypot(dx, dz) < .08) goal = null; }
    const l = Math.hypot(dx, dz), go = l > .05 && (goal || kx || kz);
    if (go) { const v = 2.3 * dt; dx *= v / l; dz *= v / l; const x = bot.position.x, z = bot.position.z; if (free(x + dx, z)) bot.position.x += dx; if (free(x, z + dz)) bot.position.z += dz; if (Math.hypot(bot.position.x - x, bot.position.z - z) < v * .3) { if ((stuck += dt) > .4) goal = null; } else stuck = 0; face0 = Math.atan2(dx, dz); }
    let da = face0 - bot.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); bot.rotation.y += da * Math.min(1, dt * 10); gait += ((go ? 1 : 0) - gait) * .2; step += dt * 11;
    const sw = Math.sin(step) * .65 * gait; legs[0].rotation.x = sw; legs[1].rotation.x = -sw; arms[0].rotation.x = -sw; arms[1].rotation.x = wave > 0 ? -2.7 : sw; arms[1].rotation.z = wave > 0 ? .3 + Math.sin(t * 12) * .3 : 0; wave -= dt;
    body.position.y = Math.abs(Math.sin(step)) * .05 * gait; head.rotation.z = Math.sin(t * .9) * .04; head.rotation.y = Math.sin(t * .6) * .22 * (1 - gait); const bl = (t % 3.7) < .13 ? .1 : 1; eyes.forEach(e => { e.scale.y = bl; });
  }); let wave = 2.5; bot.userData.id = 'bot';

  // light
  const hemi = new THREE.HemisphereLight('#cfe2ff', '#6b4a35', 1), sun = new THREE.DirectionalLight('#fff', 1); sun.position.set(5, 9, 5); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 25 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 5; scene.add(hemi, sun);
  const lp = at(new THREE.PointLight('#ffad60', 1, 11, 1.6), 3.4, 2.5, -2.1, scene), sl = at(new THREE.PointLight('#8dbdff', 1, 5, 1.6), 1.75, 1.9, -2.7, scene), fl = at(new THREE.PointLight('#ffbf85', 1, 9, 1.7), -1.6, 3.2, 2, scene);
  let night = 1, nT = 1, booted = false; const sunN = new THREE.Color('#8fb0ff'), sunD = new THREE.Color('#fff0d6');
  function light() { hemi.intensity = lerp(1.9, .62, night); sun.intensity = lerp(3, .75, night); sun.color.lerpColors(sunD, sunN, night); lp.intensity = lerp(0, 26, night); sl.intensity = lerp(0, 9, night); fl.intensity = lerp(0, 14, night); lampM.emissiveIntensity = lerp(.05, 1.7, night); scene.background.lerpColors(bgD, bgN, night); }
  const setNight = v => { nT = v; redraw(skyT, v); $('#night').textContent = v ? 'Night' : 'Day'; $('#night').setAttribute('aria-pressed', !!v); if (!on && booted) kick(); };
  $('#night').onclick = () => setNight(1 - nT); light();
  scene.traverse(o => { if (o.isMesh && o !== rug && o !== balls && o.material !== pane) { o.castShadow = o.material !== lampM; o.receiveShadow = true; } });

  // camera views
  const VIEWS = { room: ['Whole room', [-.1, 1.45, -.1], 1, .785, .52], desk: ['Desk', [1.75, 1.55, -3.2], .4, .25, .25], board: ['Whiteboard', [-3.9, 2.3, -1.5], .4, 1.3, .16], galton: ['Galton board', [-3.8, 2.3, 1.55], .43, 1.32, .16], cube: ['Cube', [1.55, 1.25, 1.45], .31, .8, .45], books: ['Books', [-2.1, 1.3, -3.6], .45, .3, .25], rack: ['Collector', [-3.4, 1, 3.3], .36, 1.05, .35], window: [null, [-2, 2.3, -4], .4, .3, .12] };
  const orb = { yaw: 1.25, pitch: .7, z: 1.5, c: new THREE.Vector3(0, 1.6, 0) }, to = { yaw: .785, pitch: .52, z: 1, c: new THREE.Vector3(...VIEWS.room[1]) };
  $('#views').innerHTML = Object.entries(VIEWS).filter(([, v]) => v[0]).map(([k, v]) => `<button data-v="${k}">${v[0]}</button>`).join('');
  $('#views').onclick = e => { const k = e.target.dataset.v; if (k) use(k); };
  let base = 20, narrow = false, active = 'room';
  function size() { const w = stage.clientWidth, h = stage.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; narrow = w < 600; const f = Math.tan(Math.PI / 15); base = Math.max(4.35 / f, 6.1 / f / cam.aspect); cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(stage); size();

  // what each object opens
  const P = {
    desk: () => `<h3>Filter lab</h3><p>Slide to choose how fast the filter reacts. Too slow and it lags, too fast and it chases noise.</p><canvas id="lab"></canvas>${math('y_t=(1-\\alpha)\\,y_{t-1}+\\alpha\\,x_t')}<label for="alpha">Reaction speed α = <b id="av"></b></label><input id="alpha" type="range" min="1" max="70" value="45"><p>Error against the true signal: <b id="err"></b></p><button class="act" id="best">Find the best α</button><p class="status" style="margin-top:12px">Simulated data.</p>`,
    galton: () => `<h3>Galton board</h3><p>Each ball makes ten left-or-right coin flips. One path is unpredictable. Two hundred of them form a bell.</p>${math('P(K=k)=\\binom{10}{k}\\,2^{-10}')}<button class="act" id="drop">Drop 200 balls</button>`,
    cube: () => `<h3>A cube is a group</h3><p>Every quarter turn is a permutation matrix acting on the stickers. Do it four times and you are back where you started.</p>${math('P^4=I,\\qquad (P_1P_2)^{-1}=P_2^{-1}P_1^{-1}')}<p>Solving here means undoing each turn in reverse order. Turns to undo: <b id="moves">${cube.history.length}</b></p><div class="acts"><button class="act" id="scr">Scramble</button><button class="act" id="slv">Solve</button></div>`,
    board: () => `<h3>On the whiteboard</h3><p>The best filter weights for momentum, trading forecast strength against risk and trading cost:</p>${math('w^\\ast\\propto(\\Gamma+\\mu T+\\rho D^\\top D)^{-1}\\gamma')}<p>Regression as a projection:</p>${math('\\hat y=X(X^\\top X)^{-1}X^\\top y')}<p>And the Rasch model, which has <a href="https://sarimtariq23.github.io/sarimtariq.com/rasch-model.html" style="text-decoration:underline">its own article</a>.</p>${math('P(X=1\\mid\\theta)=\\frac{1}{1+e^{-(\\theta-b)}}')}`,
    books: () => `<h3>Linear algebra for quant finance</h3><p>The book I am writing, built from first principles. It treats linear algebra as something you use to model the world, from portfolios to a Rubik's cube.</p><button class="act" id="tocube">See the cube</button>`,
    rack: () => `<h3>PSX collector</h3><p>My own pipeline for intraday tick data from the Pakistan Stock Exchange. I built it because waiting for someone else's data was not a plan.</p>`,
  };
  const panel = $('#panel');
  function show(k) {
    panel.hidden = !P[k]; if (!P[k]) return; $('#pbody').innerHTML = P[k](); panel.scrollTop = 0;
    if (k === 'desk') lab(); if (k === 'galton') $('#drop').onclick = drop; if (k === 'books') $('#tocube').onclick = () => use('cube');
    if (k === 'cube') { $('#scr').onclick = () => { if (!cube.busy()) cube.scramble(12); }; $('#slv').onclick = () => cube.solve(); }
  }
  function lab() {
    const c = $('#lab'), s = $('#alpha'), d = Math.min(devicePixelRatio, 2), draw = () => { const ink = T.css, a = s.value / 100, w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d'); c.width = w * d; c.height = h * d; g.scale(d, d); plot(g, w, h, noisy, ink.dim, 1); g.setLineDash([5, 5]); plot(g, w, h, truth, T.warm, 2); g.setLineDash([]); plot(g, w, h, ema(a), ink.text, 2.4); g.font = '13px "Space Grotesk",sans-serif'; [['Price', ink.muted], ['True signal', T.warm], ['Filter', ink.text]].forEach(([n, k], i) => { g.fillStyle = k; g.fillText(n, 4 + [0, 48, 130][i], h - 4); }); $('#av').textContent = a.toFixed(2); $('#err').textContent = rmse(a).toFixed(3); };
    s.oninput = draw; draw(); $('#best').onclick = () => { let b = 1; for (let i = 1; i <= 70; i++) if (rmse(i / 100) < rmse(b / 100)) b = i; s.value = b; draw(); };
  }
  function use(k) {
    if (k === 'bot') { wave = 2; return; } if (k === 'window') { setNight(1 - nT); return; }
    active = k; const v = VIEWS[k]; to.c.set(...v[1]); to.z = v[2]; to.yaw = v[3]; to.pitch = v[4]; show(k); document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-current', b.dataset.v === k));
    if (k === 'galton') drop(); if (k === 'cube' && !cube.busy() && !cube.history.length) cube.scramble(8);
  }
  $('#pclose').onclick = () => { use('room'); cv.focus({ preventScroll: true }); };

  // input
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), tip = $('#rtip'); let drag = null, hov = null;
  function pick(e) { const q = cv.getBoundingClientRect(); v2.set((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2); ray.setFromCamera(v2, cam); for (const h of ray.intersectObjects(scene.children, true)) { let o = h.object; if (steam.includes(o) || (o.isSprite && !o.visible)) continue; while (o && !o.userData.id) o = o.parent; return o?.userData.id || null; } return null; }
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, m: 0 }; if (e.pointerType === 'mouse') cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.m += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; if (drag.m > 6) { to.yaw = clamp(to.yaw - dx * .006, .02, 1.55); if (e.pointerType === 'mouse') to.pitch = clamp(to.pitch + dy * .004, .06, 1.2); tip.hidden = true; } return; }
    if (e.pointerType !== 'mouse') return; hov = pick(e); const n = hov === 'bot' ? 'Say hello' : hov === 'window' ? 'Switch day and night' : spots[hov]?.name; tip.hidden = !n; cv.style.cursor = n ? 'pointer' : 'grab'; if (n) { const q = stage.getBoundingClientRect(); tip.textContent = n; tip.style.left = Math.min(e.clientX - q.left, q.width - 190) + 'px'; tip.style.top = e.clientY - q.top + 'px'; } });
  cv.addEventListener('pointerup', e => { const d = drag; drag = null; if (!d || d.m > 8) return; const k = pick(e); if (k) return use(k); const p = ray.ray.intersectPlane(ground, new THREE.Vector3()); if (p && Math.abs(p.x) < 4 && Math.abs(p.z) < 4) { goal = p; stuck = 0; } });
  cv.addEventListener('pointercancel', () => { drag = null; }); cv.addEventListener('pointerleave', () => { hov = null; tip.hidden = true; });
  const K = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r' };
  cv.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey) return; if (K[e.key]) { keys.add(K[e.key]); e.preventDefault(); } if (e.key === 'Escape') use('room'); }); cv.addEventListener('keyup', e => keys.delete(K[e.key])); cv.addEventListener('blur', () => keys.clear());
  document.querySelectorAll('.pad button').forEach(b => { b.onpointerdown = e => { e.preventDefault(); keys.add(b.dataset.m); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => keys.delete(b.dataset.m); b.oncontextmenu = e => e.preventDefault(); });

  let on = false, last = 0; const look = new THREE.Vector3(), right = new THREE.Vector3();
  function frame(now) {
    if (!on) return; const t = now / 1000, dt = Math.min(.04, t - last); last = t;
    const e = still ? 1 : 1 - Math.exp(-dt * 4.5); orb.yaw = lerp(orb.yaw, to.yaw, e); orb.pitch = lerp(orb.pitch, to.pitch, e); orb.z = lerp(orb.z, to.z, e); orb.c.lerp(to.c, e);
    if (Math.abs(night - nT) > .002) { night = lerp(night, nT, still ? 1 : .08); light(); }
    for (const f of anim) f(t, dt);
    const dist = base * orb.z, k = active === 'room' ? 0 : dist * Math.tan(Math.PI / 15), cp = Math.cos(orb.pitch);
    look.copy(orb.c); right.set(Math.cos(orb.yaw), 0, -Math.sin(orb.yaw)); shift = lerp(shift, k, e); if (narrow) look.y -= shift * .5; else look.addScaledVector(right, shift * cam.aspect * .36);
    cam.position.set(look.x + Math.sin(orb.yaw) * cp * dist, look.y + Math.sin(orb.pitch) * dist, look.z + Math.cos(orb.yaw) * cp * dist); cam.lookAt(look);
    for (const id in spots) { const m = spots[id].m, a = active === 'room'; m.visible = a; m.scale.setScalar((narrow ? .5 : .34) * (1 + (still ? 0 : .16 * Math.sin(t * 3 + m.position.x))) * (hov === id ? 1.4 : 1)); }
    R.render(scene, cam); requestAnimationFrame(frame);
  }
  let shift = 0; booted = true; function kick() { on = true; last = performance.now() / 1000; requestAnimationFrame(frame); }
  onTheme(t => { const c = t.room; wall.color.set(c.wall); trim.color.set(c.trim); wood.color.set(c.wood); wood2.color.set(c.wood2); blue.color.set(c.soft); bgN.set(c.night); bgD.set(c.day); redraw(rugT, c.rug); light(); if ((t.light ? 0 : 1) !== nT) setNight(1 - nT); if ($('#lab')) lab(); });
  use('room'); size(); $('#rover').hidden = true;
  new IntersectionObserver(e => { const s = e[e.length - 1].isIntersecting; if (s && !on) kick(); else on = s; }).observe(stage);
}
