// Pratimų laukas: mokomasis silikono padas ant žalios drobulės, įrankiai ir siūlės. Tik piešinys.
const ats = s => () => (s = s * 16807 % 2147483647) / 2147483647;
export function padelis(W, H, r, [x, y, w, a]) {
  const c = document.createElement('canvas'); c.width = W * r; c.height = H * r; const g = c.getContext('2d'), at = ats(7); g.scale(r, r);
  g.fillStyle = '#5f8f86'; g.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const k = at() * W, gr = g.createLinearGradient(k - 40, 0, k + 40, 0), v = at() > 0.5 ? '255,255,255' : '10,40,36'; gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(0.5, `rgba(${v},.06)`); gr.addColorStop(1, `rgba(${v},0)`); g.fillStyle = gr; g.save(); g.translate(k, 0); g.rotate((at() - 0.5) * 0.5); g.translate(-k, 0); g.fillRect(k - 40, -H, 80, H * 3); g.restore(); }
  const m = Math.max(6, w * 0.02), px = x + m, py = y + m, pw = w - 2 * m, pa = a - 2 * m, R = Math.min(26, pa * 0.09), forma = () => { g.beginPath(); g.roundRect(px, py, pw, pa, R); };
  g.save(); g.shadowColor = 'rgba(12,36,32,.5)'; g.shadowBlur = 22; g.shadowOffsetY = 9; g.fillStyle = '#c98f74'; forma(); g.fill(); g.restore();
  const gr = g.createLinearGradient(px, py, px + pw * 0.4, py + pa); gr.addColorStop(0, '#efc7ad'); gr.addColorStop(0.55, '#e6b699'); gr.addColorStop(1, '#d9a387'); g.fillStyle = gr; forma(); g.fill();
  g.save(); forma(); g.clip(); for (let i = 0; i < pw * pa / 210; i++) { g.fillStyle = at() > 0.5 ? 'rgba(255,240,228,.16)' : 'rgba(150,84,60,.10)'; g.beginPath(); g.arc(px + at() * pw, py + at() * pa, 0.6 + at() * 1.1, 0, 7); g.fill(); }
  g.lineWidth = 5; g.strokeStyle = 'rgba(255,244,234,.55)'; g.beginPath(); g.roundRect(px + 1, py + 2, pw - 2, pa, R); g.stroke(); g.strokeStyle = 'rgba(128,66,46,.28)'; g.beginPath(); g.roundRect(px + 1, py - 3, pw - 2, pa, R); g.stroke(); g.restore(); return c;
}
export function siule(g, a, b, tempia) {
  const vx = (a[0] + b[0]) / 2, vy = (a[1] + b[1]) / 2; g.lineCap = 'round'; for (const [dy, sp, w] of [[2.5, 'rgba(90,40,30,.35)', 4], [0, '#20333f', 2.8]]) { g.strokeStyle = sp; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1] + dy); g.quadraticCurveTo(vx + 4, vy + dy, b[0], b[1] + dy); g.stroke(); }
  if (!tempia) { g.strokeStyle = '#20333f'; g.lineWidth = 2.4; g.beginPath(); g.arc(a[0], a[1], 3.4, 0, 7); g.stroke(); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] - 7, a[1] - 9); g.moveTo(a[0], a[1]); g.lineTo(a[0] + 6, a[1] - 10); g.stroke(); } g.fillStyle = '#4d2019'; for (const p of tempia ? [a] : [a, b]) { g.beginPath(); g.arc(p[0], p[1], 2, 0, 7); g.fill(); }
}
// Įrankio galiukas – žymeklio taške, kotas pakreiptas į dirbančią ranką
export function irankis(g, p, koks, kaire) {
  const piesti = sesel => { const D = (sp, f) => { g.fillStyle = sesel ? 'rgba(60,25,15,.22)' : sp; g.beginPath(); f(); g.closePath(); g.fill(); };
    if (koks === 'skalpelis') { D('#dfe6e8', () => { g.moveTo(0, 0); g.quadraticCurveTo(9, -5, 34, -6); g.lineTo(36, 3); g.lineTo(12, 3); }); D('#aab6b9', () => { g.moveTo(3, 0); g.lineTo(36, 0); g.lineTo(36, 3); g.lineTo(12, 3); }); D('#8b999d', () => { g.roundRect(33, -5, 88, 9, 3); }); if (!sesel) { g.fillStyle = '#6d7b80'; for (let i = 0; i < 9; i++) g.fillRect(48 + i * 4, -4, 1.6, 7); } }
    else { D('#c4cdd0', () => { g.moveTo(-2, -3); g.lineTo(28, -6); g.lineTo(28, 6); g.lineTo(-2, 3); }); D('#99a6aa', () => { g.roundRect(26, -6, 92, 4.5, 2); }); D('#aeb9bc', () => { g.roundRect(26, 1.5, 92, 4.5, 2); }); if (!sesel) { g.strokeStyle = '#7d8a8f'; g.lineWidth = 2; g.beginPath(); g.arc(-1, 6, 9, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); } } };
  const k = kaire ? -Math.PI + 0.72 : -0.72; for (const s of [1, 0]) { g.save(); g.translate(p[0] + s * 7, p[1] + s * 9); g.rotate(k); if (kaire) g.scale(1, -1); piesti(!!s); g.restore(); }
}
