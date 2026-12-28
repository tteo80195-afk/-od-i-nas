// Fasado angų pridėjimas ir pašalinimas atidarytame pastate. Pradinis failas nekeičiamas, viską galima atstatyti.
import * as THREE from 'three';

let nr = 0;
// Dabartinis angos stačiakampis sienos plokštumoje (u – išilgai, v – aukštyn), be viso pastato ištempimo
const staciak = (o, par) => { const k = par.angos.get(o.id) ?? {}, w = k.w ?? o.a.u1 - o.a.u0, h = k.h ?? o.a.v1 - o.a.v0, c = (o.a.u0 + o.a.u1) / 2 + (k.du ?? 0), v0 = o.a.v0 + (k.dv ?? 0); return { u0: c - w / 2, u1: c + w / 2, v0, v1: v0 + h }; };
const viduje = (kont, x, y) => { let r = false; for (let i = 0, j = kont.length - 1; i < kont.length; j = i++) { const a = kont[i], b = kont[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) r = !r; } return r; };

// Langas dedamas į plačiausią laisvą sienos vietą. Grąžina naują elementą arba null, jei vietos nėra
export function pridetiLanga(M, s, par) {
  if (!s.taisoma) return null; const H = s.v1 - s.v0, h = Math.min(1.4, H - 0.6); if (h < 0.5) return null;
  const uz = s.angos.filter(o => !o.dubliuota && o.a).map(o => staciak(o, par)), lygiai = uz.filter(a => a.v0 > s.v0 + 0.3).map(a => a.v0); // palangė – tokia pat kaip gretimų langų
  for (const v0 of [...new Set([...lygiai, s.v0 + Math.min(0.9, H - h - 0.2)])]) {
    const v1 = v0 + h; if (v1 > s.v1 - 0.05) continue; const kl = uz.filter(a => a.v0 < v1 + 0.1 && a.v1 > v0 - 0.1).sort((a, b) => a.u0 - b.u0); let nuo = s.u0, g = null;
    for (const a of [...kl, { u0: s.u1, u1: s.u1 }]) { if (a.u0 - nuo > (g ? g[1] - g[0] : 0)) g = [nuo, a.u0]; nuo = Math.max(nuo, a.u1); }
    if (!g || g[1] - g[0] < 0.9) continue; const w = Math.min(1.2, g[1] - g[0] - 0.4), c = (g[0] + g[1]) / 2, u0 = c - w / 2, u1 = c + w / 2;
    if (![[u0, v0], [u1, v0], [u0, v1], [u1, v1]].every(([x, y]) => viduje(s.konturas, x + (x < c ? -0.05 : 0.05), y + (y > v0 ? 0.03 : 0)))) continue;
    const B = new THREE.Matrix4().makeBasis(s.u, new THREE.Vector3(0, 1, 0), s.n), gyl = (s.d0 + s.d1) / 2, dezes = (sar, spalva) => { const poz = [], idx = []; for (const [x, y, a, b, t] of sar) { const q = new THREE.BoxGeometry(a, b, t).applyMatrix4(new THREE.Matrix4().makeTranslation(x, y, gyl)).applyMatrix4(B), k = poz.length / 3; poz.push(...q.getAttribute('position').array); idx.push(...[...q.index.array].map(i => i + k)); } return { poz: new Float32Array(poz), idx: new Uint32Array(idx), spalva }; };
    const r = 0.06, cy = (v0 + v1) / 2, st = Math.min(0.09, s.d1 - s.d0), dalys = [dezes([[u0 + r / 2, cy, r, h, st], [u1 - r / 2, cy, r, h, st], [c, v0 + r / 2, w, r, st], [c, v1 - r / 2, w, r, st]], [0.96, 0.96, 0.94, 1]), dezes([[c, cy, w - 2 * r, h - 2 * r, 0.02]], [0.45, 0.64, 0.72, 1])];
    const rib = new THREE.Box3(), t = new THREE.Vector3(); for (const d of dalys) for (let i = 0; i < d.poz.length; i += 3) rib.expandByPoint(t.fromArray(d.poz, i));
    const o = { id: -(++nr), naujas: true, tipas: 'IFCWINDOW', rusis: 'langas', vardas: `Naujas langas ${nr}`, dalys, rib, v0, v1, siena: s, fasSiena: s, isorine: true, lauke: 1, aukstas: s.aukstas, a: { u0, u1, v0, v1 } };
    M.el.push(o); M.angos.push(o); s.angos.push(o); s.angosKeistos = true; return o;
  }
  return null;
}
// Pašalinti galima angą, kuri faile įrašyta vieną kartą ir priklauso tik šiai sienai
export const galimaSalinti = (M, o) => !!o.siena?.taisoma && !o.dubliuota && (!o.fasSiena || o.fasSiena === o.siena) && !M.angos.some(q => q !== o && q.dubliuota && q.rib.intersectsBox(o.rib));
export function pasalintiAnga(M, o, par) {
  M.el = M.el.filter(x => x !== o); M.angos = M.angos.filter(x => x !== o); o.siena.angos = o.siena.angos.filter(x => x !== o); o.siena.angosKeistos = true; par.angos.delete(o.id); if (!o.naujas) (M.pasalintos ??= []).push(o);
}
export function atstatytiAngas(M) {
  for (const o of M.angos.filter(x => x.naujas)) { o.siena.angos = o.siena.angos.filter(x => x !== o); }
  M.el = M.el.filter(x => !x.naujas); M.angos = M.angos.filter(x => !x.naujas);
  for (const o of M.pasalintos ?? []) { M.el.push(o); M.angos.push(o); o.siena.angos.push(o); } M.pasalintos = []; for (const s of M.sienos) s.angosKeistos = false;
}
// Kiek keistų angų užlipa viena ant kitos arba išlenda iš sienos
export function blogosAngos(M, rez, par) {
  let n = 0; for (const s of M.sienos) { if (!s.angosKeistos && !s.angos.some(o => par.angos.has(o.id))) continue; const k = rez.info.get(s.id).kont, A = s.angos.filter(o => !o.dubliuota).map(o => rez.info.get(o.id)), x0 = Math.min(...k.map(p => p.x)), x1 = Math.max(...k.map(p => p.x)), y0 = Math.min(...k.map(p => p.y)), y1 = Math.max(...k.map(p => p.y));
    A.forEach((a, i) => { if (a.u0 < x0 - 0.01 || a.u1 > x1 + 0.01 || a.v0 < y0 - 0.15 || a.v1 > y1 + 0.01 || A.some((b, j) => j !== i && a.u0 < b.u1 - 0.01 && a.u1 > b.u0 + 0.01 && a.v0 < b.v1 - 0.01 && a.v1 > b.v0 + 0.01)) n++; }); }
  return n;
}
