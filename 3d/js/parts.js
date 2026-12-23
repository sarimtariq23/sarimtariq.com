import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .6, ...o });
export const box = (w, h, d, mat, r = .03) => new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), mat);
export const cyl = (a, b, h, mat, n = 24) => new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, n), mat);
export const ball = (r, mat, n = 20) => new THREE.Mesh(new THREE.SphereGeometry(r, n, n * .7 | 0), mat);
export const at = (m, x, y, z, p) => { m.position.set(x, y, z); p?.add(m); return m; };

// A working 3×3×3 cube: every quarter turn really permutes the pieces.
export function makeCube(size = 1) {
  const group = new THREE.Group(), s = size / 3, pieces = [], queue = [], history = [];
  const F = { px: '#e5484d', nx: '#ff9447', py: '#f7f8fb', ny: '#ffd84d', pz: '#3f7ee8', nz: '#35b37e' };
  const dark = std('#10141f', { roughness: .4 }), stick = Object.fromEntries(Object.entries(F).map(([k, c]) => [k, std(c, { roughness: .35 })]));
  const bg = new RoundedBoxGeometry(s * .97, s * .97, s * .97, 2, s * .1), sg = new RoundedBoxGeometry(s * .8, s * .8, s * .06, 2, s * .025);
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const g = new THREE.Group(); g.add(new THREE.Mesh(bg, dark));
    const add = (k, px, py, pz, rx, ry) => { const m = new THREE.Mesh(sg, stick[k]); m.position.set(px, py, pz).multiplyScalar(s * .48); m.rotation.set(rx, ry, 0); g.add(m); };
    if (x === 1) add('px', 1, 0, 0, 0, Math.PI / 2); if (x === -1) add('nx', -1, 0, 0, 0, Math.PI / 2);
    if (y === 1) add('py', 0, 1, 0, Math.PI / 2, 0); if (y === -1) add('ny', 0, -1, 0, Math.PI / 2, 0);
    if (z === 1) add('pz', 0, 0, 1, 0, 0); if (z === -1) add('nz', 0, 0, -1, 0, 0);
    g.userData.p = new THREE.Vector3(x, y, z); g.position.copy(g.userData.p).multiplyScalar(s); group.add(g); pieces.push(g);
  }
  let cur = null; const q = new THREE.Quaternion(), ax = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
  const rand = n => Math.floor(Math.random() * n);
  return {
    group, history, busy: () => !!cur || queue.length > 0,
    turn(axis, layer, dir, undo) { queue.push({ axis, layer, dir, undo }); },
    scramble(n = 12) { let prev = ''; for (let i = 0; i < n; i++) { let a; do a = 'xyz'[rand(3)]; while (a === prev); prev = a; this.turn(a, rand(2) * 2 - 1, rand(2) * 2 - 1); } },
    solve() { if (this.busy()) return; [...history].reverse().forEach(m => this.turn(m.axis, m.layer, -m.dir, true)); },
    update(dt, speed = 4) {
      if (!cur && queue.length) {
        cur = { ...queue.shift(), k: 0 };
        cur.set = pieces.filter(p => Math.round(p.userData.p[cur.axis]) === cur.layer).map(p => ({ p, q0: p.quaternion.clone(), p0: p.userData.p.clone() }));
      }
      if (!cur) return;
      cur.k = Math.min(1, cur.k + dt * speed); const e = cur.k * cur.k * (3 - 2 * cur.k);
      q.setFromAxisAngle(ax[cur.axis], cur.dir * e * Math.PI / 2);
      for (const { p, q0, p0 } of cur.set) { p.quaternion.copy(q).multiply(q0); p.userData.p.copy(p0).applyQuaternion(q); p.position.copy(p.userData.p).multiplyScalar(s); }
      if (cur.k === 1) {
        for (const { p } of cur.set) { p.userData.p.round(); p.position.copy(p.userData.p).multiplyScalar(s); }
        if (cur.undo) history.pop(); else history.push(cur);
        cur = null;
      }
    },
  };
}
