// Projects as glass charms on a chain. Each holds a small moving model of its idea.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { std, box, cyl, ball, at, makeCube } from './parts.js';
import { T, onTheme } from './theme.js';
import { PROJECTS, cardHTML } from './projects.js';

const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const blue = 'main', warm = 'warm', tinted = { main: new Set(), warm: new Set() };
const glow = (c, i = .5) => { const m = std(T[c], { emissive: T[c], emissiveIntensity: i, roughness: .4 }); tinted[c].add(m); return m; };
const UP = new THREE.Vector3(0, 1, 0);
function rod(a, b, r, mat) { const m = cyl(r, r, 1, mat, 10); setRod(m, a, b); return m; }
function setRod(m, a, b) { const d = b.clone().sub(a), l = d.length() || .001; m.position.copy(a).addScaledVector(d, .5); m.scale.y = l; m.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); }
const tube = (fn, r, mat, n = 60) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => fn(i / n))), n * 2, r, 8), mat);

const MODELS = [
  g => { // candlesticks that keep trading
    const c = Array.from({ length: 7 }, (_, i) => { const up = [1, 1, 0, 1, 0, 1, 1][i], m = up ? glow(blue, .35) : glow(warm, .25); const x = (i - 3) * .2; return { b: at(box(.13, 1, .13, m, .02), x, 0, 0, g), w: at(cyl(.014, .014, 1, m, 6), x, 0, 0, g), i }; });
    return t => c.forEach(({ b, w, i }) => { const h = .24 + .2 * Math.abs(Math.sin(t * .9 + i * 1.7)), y = -.25 + i * .085 + .1 * Math.sin(t * .8 + i); b.scale.y = h; w.scale.y = h + .3; b.position.y = w.position.y = y; });
  },
  g => { // a rough path and the smooth filter running through it
    const f = x => .3 * Math.sin(x * 5.2);
    g.add(tube(u => { const x = u * 2 - 1; return new THREE.Vector3(x * .72, f(x) + .17 * Math.sin(u * 97) * Math.cos(u * 41), -.1); }, .016, std('#7f93b3'), 90));
    g.add(tube(u => { const x = u * 2 - 1; return new THREE.Vector3(x * .72, f(x), .1); }, .042, glow(blue, .4)));
    const p = at(ball(.095, glow(warm, .9)), 0, 0, .1, g);
    return t => { const x = Math.sin(t * .8); p.position.set(x * .72, f(x), .1); };
  },
  g => { // logistic curve, ability sliding along it
    const s = x => 1 / (1 + Math.exp(-x * 5)) - .5;
    g.add(tube(u => { const x = u * 2 - 1; return new THREE.Vector3(x * .72, s(x) * 1.05, 0); }, .045, glow(blue, .4)));
    for (const y of [-.53, .53]) g.add(rod(new THREE.Vector3(-.65, y, 0), new THREE.Vector3(.65, y, 0), .01, std('#7f93b3')));
    const p = at(ball(.11, glow(warm, .9)), 0, 0, 0, g), d = cyl(.012, .012, 1, glow(warm, .4), 8); g.add(d);
    return t => { const x = Math.sin(t * .7) * .9, y = s(x) * 1.05; p.position.set(x * .72, y, 0); setRod(d, new THREE.Vector3(x * .72, -.53, 0), p.position.clone()); };
  },
  g => { // small network with pulses moving forward
    const L = [3, 4, 4, 2].map((n, l) => Array.from({ length: n }, (_, i) => new THREE.Vector3((l - 1.5) * .42, (i - (n - 1) / 2) * .33, .16 * Math.sin(l * 2 + i * 1.9))));
    const wire = std('#4d648c'), nodes = [], pulses = [];
    L.forEach((ps, l) => ps.forEach(p => { const m = glow(blue, .2), b = ball(.08, m, 14); b.position.copy(p); g.add(b); nodes.push({ m, l }); if (L[l + 1]) L[l + 1].forEach(q => g.add(rod(p, q, .007, wire))); }));
    for (let i = 0; i < 6; i++) { const b = ball(.035, glow(warm, 1.2), 10); g.add(b); pulses.push({ b, k: i / 6, path: L.map(ps => ps[i % ps.length]) }); }
    return t => { nodes.forEach(({ m, l }) => { m.emissiveIntensity = .2 + .8 * Math.max(0, Math.sin(t * 2.2 - l * 1.1)) ** 4; }); pulses.forEach(o => { const u = ((t * .28 + o.k) % 1) * 3, l = Math.min(2, u | 0); o.b.position.lerpVectors(o.path[l], o.path[l + 1], u - l); }); };
  },
  g => { // a vector and its projection onto a plane
    const y0 = -.42, plane = at(new THREE.Mesh(new THREE.CircleGeometry(.76, 48), std('#2d4a7a', { side: 2, transparent: true, opacity: .85 })), 0, y0, 0, g); plane.rotation.x = -Math.PI / 2;
    const O = new THREE.Vector3(0, y0 + .02, 0), v = cyl(.032, .032, 1, glow(blue, .5), 10), s = cyl(.03, .03, 1, std('#0a0f1c'), 10), r = cyl(.012, .012, 1, glow(warm, .6), 8), tip = ball(.085, glow(blue, .6));
    g.add(v, s, r, tip); g.rotation.x = .3;
    return t => { const a = t * .6, h = .72 + .2 * Math.sin(t * .9), T = new THREE.Vector3(Math.cos(a) * .52, y0 + h, Math.sin(a) * .52), S = new THREE.Vector3(T.x, y0 + .02, T.z); setRod(v, O, T); setRod(s, O, S); setRod(r, S, T); tip.position.copy(T); };
  },
  g => { const c = makeCube(.98); g.add(c.group); c.group.rotation.set(.45, .6, 0); let last = 0;
    return t => { const dt = Math.min(.05, Math.max(0, t - last)); last = t; if (!c.busy()) c.history.length < 8 ? c.scramble(8) : c.solve(); c.update(dt, 1.6); }; },
];

const chrome = std('#cfdced', { metalness: 1, roughness: .22 }), rims = new Set();
onTheme(t => { chrome.color.set(t.metal); for (const k in tinted) tinted[k].forEach(m => { m.color.set(t[k]); m.emissive.set(t[k]); }); rims.forEach(tintRim); });
function tintRim(r) { r.uniforms.c.value.set(T.rim); r.blending = T.light ? THREE.NormalBlending : THREE.AdditiveBlending; r.needsUpdate = true; }
function charm(i) { // hangs from its own origin
  const g = new THREE.Group(), inner = new THREE.Group(), R = 1.12;
  const glass = new THREE.MeshPhysicalMaterial({ color: '#a9c9f0', transparent: true, opacity: .13, roughness: .04, clearcoat: 1, depthWrite: false });
  const rim = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: .55 }, c: { value: new THREE.Color() } },
    vertexShader: 'varying float f;void main(){vec3 n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);f=pow(1.-abs(dot(n,normalize(-p.xyz))),2.6);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying float f;uniform float k;uniform vec3 c;void main(){gl_FragColor=vec4(c,f*k);\n#include <colorspace_fragment>\n}' }); rims.add(rim); tintRim(rim);
  const cy = -R - .75; const orb = at(ball(R, glass, 40), 0, cy, 0, g); at(ball(R * 1.005, rim, 40), 0, cy, 0, g); orb.userData.i = i;
  at(cyl(.2, .27, .2, chrome), 0, cy + R + .03, 0, g);
  const ring = at(new THREE.Mesh(new THREE.TorusGeometry(.15, .035, 10, 28), chrome), 0, cy + R + .25, 0, g); ring.rotation.y = .5;
  at(new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 10, 28), chrome), 0, -.2, 0, g);
  at(inner, 0, cy, 0, g);
  return { g, inner, orb, rim, step: MODELS[i](inner) };
}
function renderer(cv) {
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .8;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .75;
  const k = new THREE.DirectionalLight('#fff', 2); k.position.set(-4, 6, 8); scene.add(k); return { r, scene };
}

export function start() {
  const wrap = document.querySelector('#chain'), track = wrap.querySelector('.track'), cv = track.querySelector('canvas');
  wrap.hidden = false; document.querySelector('#projects').classList.add('hung');
  const { r, scene } = renderer(cv), cam = new THREE.PerspectiveCamera(20, 1, 1, 100), PX = 52, H = 430;
  const link = new THREE.TorusGeometry(.15, .042, 8, 20); link.scale(1.45, 1, 1);
  let chainMesh = null, W = 0;
  const items = PROJECTS.map((p, i) => {
    const c = charm(i); scene.add(c.g);
    const b = document.createElement('button'); b.textContent = p.short; b.setAttribute('aria-label', 'Open project: ' + p.name); b.onclick = () => { it.w += 1.6; open(i); }; track.append(b);
    const it = { ...c, b, a: 0, w: 0, az: 0, wz: 0, hot: 0 };
    b.onpointerenter = b.onfocus = () => { hover = i; }; b.onpointerleave = b.onblur = () => { hover = -1; };
    return it;
  });
  let hover = -1;
  const cable = x => { const u = x / (W / 2); return 3.55 - 1.0 * (1 - u * u); };
  function size() {
    const view = wrap.clientWidth, w = Math.max(view, items.length * 152), full = Math.min(w, 1500); track.style.width = full + 'px';
    r.setSize(full, H, false); W = full / PX; cam.aspect = full / H; cam.position.set(0, 0, H / PX / 2 / Math.tan(Math.PI / 18)); cam.updateProjectionMatrix();
    if (chainMesh) { scene.remove(chainMesh); chainMesh.dispose(); }
    const pts = []; let x = -W / 2 - .4; while (x < W / 2 + .4) { pts.push(x); const s = 4 * x / (W * W) * 2; x += .33 / Math.hypot(1, s); }
    chainMesh = new THREE.InstancedMesh(link, chrome, pts.length); const o = new THREE.Object3D(); o.rotation.order = 'ZXY';
    pts.forEach((x, i) => { o.position.set(x, cable(x), 0); o.rotation.set(i % 2 ? 1.25 : .15, 0, Math.atan(8 * x / (W * W))); o.updateMatrix(); chainMesh.setMatrixAt(i, o.matrix); }); scene.add(chainMesh);
    const gap = Math.min(W / items.length, 3.75);
    items.forEach((it, i) => { const x = (i - (items.length - 1) / 2) * gap; it.g.position.set(x, cable(x), 0); it.b.style.left = full / 2 + x * PX + 'px'; it.b.style.top = H / 2 - (cable(x) - 3.3) * PX + 'px'; });
  }
  size(); addEventListener('resize', size);

  // pointer: moving past a charm pushes it in the direction of travel
  let lx = null, ly = 0, sl = 0; const ray = new THREE.Raycaster(), v = new THREE.Vector2();
  const hit = e => { const q = cv.getBoundingClientRect(); v.set((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2); ray.setFromCamera(v, cam); return ray.intersectObjects(items.map(i => i.orb))[0]?.object.userData.i ?? -1; };
  cv.addEventListener('pointermove', e => {
    const q = cv.getBoundingClientRect(), x = (e.clientX - q.left - q.width / 2) / PX, y = (q.height / 2 - e.clientY + q.top) / PX;
    if (lx !== null) items.forEach(it => { const d = Math.hypot(x - it.g.position.x, y - it.g.position.y + 1.9); if (d < 1.7) { const k = 1 - d / 1.7; it.w += THREE.MathUtils.clamp(x - lx, -.6, .6) * k * 1.5; it.wz += THREE.MathUtils.clamp(y - ly, -.6, .6) * k; } });
    lx = x; ly = y; hover = hit(e); cv.style.cursor = hover < 0 ? '' : 'pointer';
  });
  cv.addEventListener('pointerleave', () => { lx = null; hover = -1; });
  cv.addEventListener('click', e => { const i = hit(e); if (i >= 0) open(i); });
  wrap.addEventListener('scroll', () => { const d = wrap.scrollLeft - sl; sl = wrap.scrollLeft; items.forEach((it, i) => { it.w -= THREE.MathUtils.clamp(d, -40, 40) * .006 * (1 + i * .05); }); }, { passive: true });

  let on = false, last = 0;
  function frame(now) {
    if (!on) return; const t = now / 1000, dt = Math.min(.033, t - last); last = t;
    if (!modal.open) {
      items.forEach((it, i) => {
        const pull = ((items[i - 1]?.a ?? 0) + (items[i + 1]?.a ?? 0)) * .6;
        it.w += (-16 * Math.sin(it.a) - 1.1 * it.w + pull + (still ? 0 : .12 * Math.sin(t * 1.1 + i))) * dt; it.a = THREE.MathUtils.clamp(it.a + it.w * dt, -1, 1);
        it.wz += (-16 * it.az - 1.3 * it.wz) * dt; it.az = THREE.MathUtils.clamp(it.az + it.wz * dt, -.6, .6);
        it.g.rotation.set(-it.az, 0, it.a); it.inner.rotation.y = (still ? .3 : Math.sin(t * .5 + i) * .55) + it.a;
        it.hot += ((hover === i) - it.hot) * .15; it.rim.uniforms.k.value = .55 + it.hot * .8; it.inner.scale.setScalar(1.22 + it.hot * .1); it.b.classList.toggle('on', hover === i);
        it.step(still ? 1.3 : t);
      });
      r.render(scene, cam);
    }
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(e => { const s = e[e.length - 1].isIntersecting; if (s && !on) { on = true; last = performance.now() / 1000; requestAnimationFrame(frame); } else on = s; }).observe(track);
}

// opened charm: one large copy, dropped in on its string, that you can spin
const modal = document.querySelector('#view'); let V = null, cur = 0;
function open(i) {
  cur = (i + PROJECTS.length) % PROJECTS.length; const card = document.querySelector('#vcard');
  card.innerHTML = cardHTML(PROJECTS[cur], 'vtitle') + '<div class="vnav"><button id="vprev">← Previous</button><button id="vnext">Next →</button></div>';
  card.querySelector('#vprev').onclick = () => open(cur - 1); card.querySelector('#vnext').onclick = () => open(cur + 1);
  const fresh = !modal.open; if (fresh) modal.showModal();
  if (!V) {
    const cv = document.querySelector('#vcanvas'); V = { ...renderer(cv), cam: new THREE.PerspectiveCamera(24, 1, .1, 50), yaw: 0, vy: 0 }; V.cam.position.set(0, -1.6, 8.6);
    let d = null; cv.onpointerdown = e => { d = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointerup = cv.onpointercancel = () => { d = null; };
    cv.onpointermove = e => { if (!d) return; V.vy = (e.clientX - d[0]) * .55; V.pitch = THREE.MathUtils.clamp(V.pitch + (e.clientY - d[1]) * .008, -.9, .9); d = [e.clientX, e.clientY]; };
    document.querySelector('#vclose').onclick = () => modal.close();
  }
  if (V.c) { V.scene.remove(V.c.g); rims.delete(V.c.rim); } V.c = charm(cur); V.scene.add(V.c.g); V.a = still ? 0 : -.6; V.w = 0; V.pitch = 0; V.yaw = 0; V.vy = 0; V.c.inner.scale.setScalar(1.22);
  if (fresh) { V.last = performance.now(); requestAnimationFrame(spin); }
}
function spin(now) {
  if (!modal.open) return; const dt = Math.min(.033, (now - V.last) / 1000), s = V.r.domElement.clientWidth; V.last = now;
  if (V.s !== s) { V.s = s; V.r.setSize(s, s, false); }
  V.w += (-14 * Math.sin(V.a) - 1.6 * V.w) * dt; V.a += V.w * dt; V.vy *= .97; V.yaw += V.vy * dt; if (Math.abs(V.vy) < .05) V.yaw += ((still ? .3 : Math.sin(now / 1600) * .65) - Math.atan2(Math.sin(V.yaw), Math.cos(V.yaw))) * dt * 1.2;
  V.c.g.rotation.z = V.a; V.c.inner.rotation.set(V.pitch, V.yaw, 0); V.c.step(now / 1000); V.r.render(V.scene, V.cam); requestAnimationFrame(spin);
}
