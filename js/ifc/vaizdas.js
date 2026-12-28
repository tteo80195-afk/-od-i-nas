// Pastato piešimas iš js/ifc/modelis.js duomenų. Visi elementai sujungiami į 2–3 tinklus,
// todėl ir tūkstančių sienų pastatas piešiamas keliais kvietimais, o ne tūkstančiais.
import * as THREE from 'three';
export const SPALVOS = { isorine: 0xd9a55b, vidine: 0xb4bdba, sklypoSiena: 0x7f9465, langas: 0x3f87a6, durys: 0x7d4f35, stiklas: 0x5fb0b7, stogas: 0x8a6f62, perdanga: 0xa9b1ae, kita: 0xb9bfbd, sklypas: 0xaab59d, sluoksnis: 0xe9dcc3, neatitinka: 0x8a5fb0, pazymeta: 0xe4572e };
const FASADO = new Set(['siena', 'stiklas', 'langas', 'durys']);
const natur = { stogas: 0x8c5a48, langas: 0x5f97ad, durys: 0x7d4f35, perdanga: 0xb9bdb8, sklypoSiena: 0xc3c4ba, stiklas: 0x8fc0c8, sklypas: 0xb5bfa6 };
const atpaz = e => e.rusis === 'siena' ? SPALVOS[e.isorine ? 'isorine' : 'vidine'] : SPALVOS[e.rusis];

// Stilius: elementas (ir jo dalies numeris) → [spalva, neskaidrumas] arba null, jei nepiešti
export const STILIAI = {
  visas: M => (e, d, i) => {
    if (M.spalvota) { const [r, g, b, a] = d.spalva; return [new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace), a < 0.98 ? Math.max(0.25, a) : 1]; }
    return [e.rusis === 'langas' && e.dalys.length > 1 && i === 0 ? 0xf7f7f4 : e.rusis === 'siena' ? (e.isorine ? 0xf0e9dc : 0xdedfda) : natur[e.rusis] ?? 0xb9bfbd, 1];
  },
  atpazinta: () => e => e.rusis === 'sklypas' || e.rusis === 'kita' ? null : FASADO.has(e.rusis) && e.isorine && !e.dubliuota ? [atpaz(e), 1] : e.stoge ? [SPALVOS.langas, 0.6] : e.rusis === 'sklypoSiena' ? [atpaz(e), 0.55] : [atpaz(e), 0.13],
  fasadas: () => e => FASADO.has(e.rusis) && e.isorine ? [atpaz(e), 1] : null,
  patikra: () => e => e.rusis === 'sklypas' || e.rusis === 'kita' ? null : e.nesutampa || e.kitokia ? [SPALVOS.neatitinka, 1] : FASADO.has(e.rusis) && e.isorine ? [atpaz(e), 0.35] : [atpaz(e), 0.1],
};

export function pastatoVaizdas(scene) {
  const g = new THREE.Group(); scene.add(g);
  const isvalyti = () => { g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); g.clear(); };
  const sp = new THREE.Color();
  function sujungti(dalys, skaidrus) { // dalys: [poz, idx|null, spalva, neskaidrumas, elementas]
    const nv = dalys.reduce((s, d) => s + d[0].length / 3, 0), ni = dalys.reduce((s, d) => s + (d[1] ? d[1].length : d[0].length / 3), 0), k = skaidrus ? 4 : 3;
    const poz = new Float32Array(nv * 3), idx = new Uint32Array(ni), sv = new Uint8Array(nv * k), ribos = []; let a = 0, b = 0;
    for (const [p, q, s, n, e] of dalys) {
      ribos.push([b / 3, e]); poz.set(p, a * 3); sp.set(s); const v = p.length / 3, r = sp.r * 255, gg = sp.g * 255, bb = sp.b * 255;
      for (let i = a * k, g = (a + v) * k; i < g; i += k) { sv[i] = r; sv[i + 1] = gg; sv[i + 2] = bb; if (skaidrus) sv[i + 3] = n * 255; }
      const m = q ? q.length : v; for (let i = 0; i < m; i++) idx[b + i] = (q ? q[i] : i) + a; a += v; b += m;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(poz, 3)); geo.setAttribute('color', new THREE.BufferAttribute(sv, k, true)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, flatShading: true, side: THREE.DoubleSide, shadowSide: THREE.BackSide, transparent: skaidrus, depthWrite: !skaidrus }));
    m.userData.ribos = ribos; m.userData.skaidrus = skaidrus; m.castShadow = !skaidrus; m.receiveShadow = true; g.add(m);
  }
  function piesti(M, rez, stilius = STILIAI.visas(M), pazymetas = null, sluoksnis = true) {
    isvalyti(); const pilni = [], skaidrus = [];
    for (const e of M.el) {
      const formos = rez.formos.get(e), perd = rez.perdarytos.get(e);
      const deti = (poz, idx, s) => { if (s) (s[1] < 1 ? skaidrus : pilni).push([poz, idx, s[0], s[1], e]); };
      const st = (d, i) => e === pazymetas ? [SPALVOS.pazymeta, 1] : stilius(e, d, i);
      if (perd) deti(perd.getAttribute('position').array, perd.index?.array ?? null, st(e.dalys[0], 0)); else e.dalys.forEach((d, i) => deti(formos[i], d.idx, st(d, i)));
    }
    if (pilni.length) sujungti(pilni, false); if (skaidrus.length) sujungti(skaidrus, true);
    if (sluoksnis) for (const geo of rez.sluoksniai) { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: SPALVOS.sluoksnis, roughness: 0.9, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; g.add(m); }
  }
  // Kuris elementas po pirštu: pirmiausia matomi, permatomi tik jei už jų nieko nėra
  function rasti(spindulys, permatomi = false) {
    const t = spindulys.intersectObjects(g.children.filter(o => o.userData.ribos && (permatomi || !o.userData.skaidrus)), false)[0]; if (!t) return null;
    const r = t.object.userData.ribos; let a = 0, b = r.length - 1; while (a < b) { const c = (a + b + 1) >> 1; if (r[c][0] <= t.faceIndex) a = c; else b = c - 1; } return r[a][1];
  }
  return { g, piesti, isvalyti, rasti };
}
