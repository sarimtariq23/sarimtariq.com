// ASCII scenes on 2D canvases. Points are splatted into a character grid with a depth buffer.
const RAMP = ' .`:-=+*cx#%@';
import { T, onTheme } from './theme.js';
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function grid(cv, cols, rows, fs) {
  const dpr = Math.min(devicePixelRatio || 1, 2), g = cv.getContext('2d');
  const font = `500 ${fs}px "JetBrains Mono",ui-monospace,Menlo,Consolas,monospace`;
  g.font = font;
  const cw = g.measureText('MMMMMMMMMM').width / 10 || fs * .6;
  cv.width = cols * cw * dpr; cv.height = rows * fs * dpr;
  cv.style.width = cols * cw + 'px'; cv.style.height = rows * fs + 'px';
  const L = new Float32Array(cols * rows), Z = new Float32Array(cols * rows);
  return {
    cols, rows, L, Z, asp: cw / fs,
    clear() { L.fill(0); Z.fill(1e9); },
    plot(x, y, z, l) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= cols || y >= rows) return; const i = y * cols + x; if (z < Z[i]) { Z[i] = z; L[i] = l; } },
    // one string per row and colour band keeps this cheap on phones
    draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cols * cw, rows * fs); g.font = font; g.textBaseline = 'top';
      for (let b = 0; b < 4; b++) {
        g.fillStyle = T.ascii[b];
        for (let y = 0; y < rows; y++) {
          let s = '', any = false;
          for (let x = 0; x < cols; x++) {
            const l = L[y * cols + x], k = clamp(l * RAMP.length | 0, 0, RAMP.length - 1);
            if (k && clamp(l * 4 | 0, 0, 3) === b) { s += RAMP[k]; any = true; } else s += ' ';
          }
          if (any) g.fillText(s, 0, y * fs);
        }
      }
    },
  };
}
// draws at about 30 fps, only while on screen; with reduced motion it draws one settled frame
function loop(cv, frame) {
  let on = false, last = 0;
  const tick = now => { if (!on) return; if (now - last > 30) { last = now; frame(now); } requestAnimationFrame(tick); };
  if (still) { const draw = () => frame(1e5); draw(); addEventListener('resize', draw); onTheme(draw); return; }
  new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(tick); } else on = v; }).observe(cv);
}

// Intro: characters start as pure noise and settle into a probability surface. The pointer pulls a second peak; a tap scatters it.
export function surface(cv) {
  let G, start = performance.now(), px = .35, py = .1, tx = px, ty = py, moved = -1e9;
  const size = () => {
    const small = innerWidth < 700, cols = small ? 84 : 170, rows = small ? 52 : 58;
    G = grid(cv, cols, rows, Math.min(innerWidth * .98 / (cols * .6), innerHeight * .68 / rows));
  };
  size(); addEventListener('resize', size); document.fonts?.ready.then(size);
  addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(); if (r.bottom < 0) return;
    tx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); ty = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1); moved = performance.now();
  });
  cv.addEventListener('click', () => { start = performance.now(); });
  loop(cv, now => {
    const t = now / 1000, e = clamp((now - start - 250) / 2600, 0, 1), order = still ? 1 : e * e * (3 - 2 * e), chaos = 1 - order;
    if (now - moved > 3500 || still) { tx = .6 * Math.cos(t * .5); ty = .5 * Math.sin(t * .7); }
    px += (tx - px) * .09; py += (ty - py) * .09;
    const { cols, rows, asp } = G, yaw = .5 + t * .07 + px * .25, c = Math.cos(yaw), s = Math.sin(yaw);
    // pointer position turned back into the surface's own axes
    const qx = (px * c + py * s) * 1.25, qy = (-px * s + py * c) * 1.25;
    const S = cols * (cols < 100 ? .41 : .3), N = cols < 100 ? 150 : 230, H = [];
    const h = (x, y) => { const m = Math.exp(-(x * x + y * y) * 4.2); return 1.15 * m + .62 * (1 - m * .85) * Math.exp(-((x - qx) ** 2 + (y - qy) ** 2) * 9) + .045 * Math.sin(x * 7 + t * 1.6) * Math.cos(y * 6 - t); };
    G.clear();
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const x = i / N * 3 - 1.5, y = j / N * 3 - 1.5, r2 = x * x + y * y; if (r2 > 2.25) continue;
      const z = h(x, y), gx = (h(x + .02, y) - z) * 50, gy = (h(x, y + .02) - z) * 50;
      const X = x * c - y * s, Y = x * s + y * c, n = chaos ? (Math.random() - .5) * chaos * 2.4 : 0;
      const k = 4.6 / (4.6 - Y), sy = (Y * .36 - (z + n) * .8) * k;
      const lit = clamp(.2 + z * .5 + (-gx * .6 * c + gy * .5) * .16 + (i % 12 === 0 || j % 12 === 0 ? .16 : 0), .09, 1) * clamp((2.25 - r2) * 1.4, .1, 1);
      G.plot(cols / 2 + X * k * S, rows * .57 + sy * S * asp, -Y, lit);
    }
    if (chaos > .02) for (let i = 0; i < G.L.length; i++) if (Math.random() < chaos * .55) G.L[i] = Math.random() * .7 * (.3 + chaos * .7);
    G.draw();
  });
}

// Small ASCII Rubik's cubes in the corners; scrolling spins them faster.
export function cube(cv, idx) {
  let G; const size = () => { G = grid(cv, 58, 34, Math.min(320, Math.max(150, innerWidth * .25)) / (58 * .6)); }; size(); addEventListener('resize', size);
  let a = idx * 2, last = scrollY;
  loop(cv, () => {
    a += .025 + Math.min(.2, Math.abs(scrollY - last) * .002); last = scrollY;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(.6), sb = Math.sin(.6);
    G.clear();
    for (let f = 0; f < 6; f++) for (let i = 0; i < 48; i++) for (let j = 0; j < 48; j++) {
      const u = (i + .5) / 24 - 1, v = (j + .5) / 24 - 1, w = f % 2 ? 1 : -1, ax = f >> 1;
      const p = ax === 0 ? [w, u, v] : ax === 1 ? [u, w, v] : [u, v, w], edge = (i % 16 < 2) || (j % 16 < 2);
      const x = p[0] * ca - p[2] * sa, z0 = p[0] * sa + p[2] * ca, y = p[1] * cb - z0 * sb, z = p[1] * sb + z0 * cb, k = 5 / (5 + z);
      const tile = ((i / 16 | 0) * 5 + (j / 16 | 0) * 3 + f * 2) % 3;
      G.plot(29 + x * k * 16, 17 + y * k * 16 * G.asp, z, edge ? .02 : [.42, .62, .9][(f + tile) % 3]);
    }
    G.draw();
  });
}

// Contact: a calm sea of characters.
export function sea(cv) {
  let G; const size = () => { const cols = innerWidth < 700 ? 74 : 190; G = grid(cv, cols, 34, innerWidth * 1.02 / (cols * .6)); }; size(); addEventListener('resize', size);
  loop(cv, now => {
    const t = now / 1000; G.clear();
    for (let y = 0; y < G.rows; y++) {
      const d = y / G.rows, far = 1 / (d + .12);
      for (let x = 0; x < G.cols; x++) {
        const X = (x - G.cols / 2) * far * .05;
        const v = Math.sin(X + t * .6) + Math.sin(far * 3.1 + t + X * .5) + .6 * Math.sin(X * 2.3 - t * .8 + far * 2);
        G.L[y * G.cols + x] = clamp((v + 1.1) * .2 * Math.min(1, d * 1.7), 0, .8);
      }
    }
    G.draw();
  });
}
