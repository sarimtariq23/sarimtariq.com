// Looks for the whole site. Each sets the page's CSS variables, the ASCII inks and the 3D materials.
export const THEMES = {
  midnight: { name: 'Midnight', light: false,
    css: { bg: '#0a0f1c', bg2: '#0e1526', panel: '#131c31', line: '#26324c', text: '#eef2f8', soft: '#cbd7e9', muted: '#9fb1cc', dim: '#7f93b3', blue: '#b3cfec', on: '#0a0f1c', deep: '#070b15',
      head: "'Space Grotesk',system-ui,sans-serif", sans: "'Space Grotesk',system-ui,sans-serif", serif: "'Instrument Serif',Georgia,serif", hls: '-.035em', it: 'italic',
      pattern: 'radial-gradient(rgba(179,207,236,.09) 1px,transparent 1px) 0 0/22px 22px' },
    ascii: ['#40587f', '#6f8fbd', '#b3cfec', '#ffffff'],
    main: '#7fb2ee', warm: '#ff9a3d', metal: '#cfdced', rim: '#b3cfec',
    room: { wall: '#35507f', trim: '#dfe8f5', wood: '#a8683d', wood2: '#7a4a2c', soft: '#b3cfec', night: '#070b15', day: '#8fb4da', rug: ['#17294f', '#b3cfec', '#1f3a70', '#eef3fa', '#8b2f3a', '#1f3a70', '#ffb46a', '#17294f', '#b3cfec'] } },
  journal: { name: 'Journal', light: true,
    css: { bg: '#ffffff', bg2: '#f1ecfa', panel: '#ffffff', line: '#d3c8e6', text: '#1d1230', soft: '#3b2e52', muted: '#5f5178', dim: '#8a7ca3', blue: '#5b2bb5', on: '#ffffff', deep: '#ffffff',
      head: "'Newsreader',Georgia,serif", sans: "'Newsreader',Georgia,serif", serif: "'Newsreader',Georgia,serif", hls: '-.025em', it: 'italic', pattern: 'none' },
    ascii: ['#c9b8ea', '#9a7bd6', '#6a3cc4', '#2c0f66'],
    main: '#6a35cf', warm: '#ff6b4a', metal: '#8d80a8', rim: '#5b2bb5',
    room: { wall: '#7a5cc0', trim: '#ffffff', wood: '#c79a6b', wood2: '#9a7048', soft: '#c9b5f2', night: '#241645', day: '#e6def5', rug: ['#3a1c7a', '#ffffff', '#6a35cf', '#f6d9d0', '#ff6b4a', '#6a35cf', '#ffffff', '#3a1c7a', '#c9b5f2'] } },
  terminal: { name: 'Terminal', light: false,
    css: { bg: '#050a06', bg2: '#081109', panel: '#0a170c', line: '#1d4a27', text: '#b9ffc7', soft: '#93e6a5', muted: '#6fc283', dim: '#4e9961', blue: '#45ff74', on: '#031006', deep: '#030603',
      head: "'VT323','Courier New',monospace", sans: "'JetBrains Mono',ui-monospace,monospace", serif: "'VT323','Courier New',monospace", hls: '0', it: 'normal',
      pattern: 'repeating-linear-gradient(rgba(69,255,116,.055) 0 1px,transparent 1px 4px)' },
    ascii: ['#12552a', '#1f9a47', '#45ff74', '#dcffe4'],
    main: '#35e868', warm: '#ffc531', metal: '#9fc9aa', rim: '#45ff74',
    room: { wall: '#1c4a2c', trim: '#8fbf9c', wood: '#4d5a45', wood2: '#333d2f', soft: '#58d67c', night: '#030603', day: '#7fae8c', rug: ['#0b2412', '#45ff74', '#0b2412', '#1f9a47', '#0b2412', '#45ff74', '#0b2412', '#1f9a47', '#ffc531'] } },
  truck: { name: 'Truck art', light: false,
    css: { bg: '#8e1230', bg2: '#0b6b6a', panel: '#5c0a20', line: '#f2a51f', text: '#fff6df', soft: '#ffe9bd', muted: '#ffd98f', dim: '#ffb84a', blue: '#ffd02e', on: '#5c0a20', deep: '#4a0819',
      head: "'Rakkas',Georgia,serif", sans: "'Space Grotesk',system-ui,sans-serif", serif: "'Rakkas',Georgia,serif", hls: '0', it: 'normal',
      pattern: 'radial-gradient(circle at 50% 0,#ffd02e 0 9px,#e8432e 9px 15px,#fff6df 15px 18px,transparent 18.5px) 0 0/44px 22px repeat-x,radial-gradient(circle at 50% 100%,#ffd02e 0 9px,#e8432e 9px 15px,#fff6df 15px 18px,transparent 18.5px) 0 100%/44px 22px repeat-x' },
    ascii: ['#d8475f', '#ff8f3a', '#ffd02e', '#fff6df'],
    main: '#ffc21a', warm: '#ff4f7b', metal: '#ffd97a', rim: '#ffe9a8',
    room: { wall: '#0f8f8a', trim: '#ffd02e', wood: '#d0482c', wood2: '#8e1230', soft: '#ff8f3a', night: '#4a0819', day: '#f7c76a', rug: ['#c21f3a', '#ffd02e', '#0b6b6a', '#fff6df', '#e0317a', '#ffd02e', '#1f8f4d', '#fff6df', '#c21f3a'] } },
  blueprint: { name: 'Blueprint', light: false,
    css: { bg: '#1546b0', bg2: '#123d9c', panel: '#0f3488', line: '#6f97ea', text: '#ffffff', soft: '#e2ebff', muted: '#c8d8ff', dim: '#9dbaf7', blue: '#ffffff', on: '#1546b0', deep: '#0f3488',
      head: "'JetBrains Mono',ui-monospace,monospace", sans: "'Space Grotesk',system-ui,sans-serif", serif: "'JetBrains Mono',ui-monospace,monospace", hls: '-.05em', it: 'normal',
      pattern: 'linear-gradient(rgba(255,255,255,.13) 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,rgba(255,255,255,.13) 1px,transparent 1px) 0 0/28px 28px' },
    ascii: ['#4f7ddd', '#8aabf2', '#c8d8ff', '#ffffff'],
    main: '#ffffff', warm: '#ffd84d', metal: '#dbe6ff', rim: '#ffffff',
    room: { wall: '#2458c9', trim: '#ffffff', wood: '#8fb0f5', wood2: '#5c86e0', soft: '#dbe6ff', night: '#0b2668', day: '#8fb0f5', rug: ['#0f3488', '#ffffff', '#1546b0', '#ffffff', '#1546b0', '#ffffff', '#ffd84d', '#1546b0', '#ffffff'] } },
};
const fns = [];
export let T = THEMES.midnight;
export function onTheme(f) { fns.push(f); f(T); }
export function setTheme(k) {
  if (!THEMES[k]) k = 'midnight'; T = THEMES[k]; const r = document.documentElement;
  for (const [n, v] of Object.entries(T.css)) r.style.setProperty('--' + n, v);
  r.style.colorScheme = T.light ? 'light' : 'dark'; r.dataset.look = k;
  try { localStorage.setItem('look', k); } catch {}
  document.querySelectorAll('#looks button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  fns.forEach(f => f(T));
}
export function initTheme() {
  const box = document.querySelector('#looks');
  box.innerHTML = Object.entries(THEMES).map(([k, t]) => `<button data-k="${k}" aria-label="${t.name}"><s style="background:linear-gradient(135deg,${t.css.bg} 50%,${t.css.blue} 50%)"></s><b>${t.name}</b></button>`).join('');
  box.onclick = e => { const b = e.target.closest('button'); if (b) setTheme(b.dataset.k); };
  let k; try { k = localStorage.getItem('look'); } catch {} setTheme(k || 'midnight');
}
