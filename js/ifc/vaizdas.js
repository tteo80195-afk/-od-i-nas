// Pastato piešimas iš js/ifc/modelis.js duomenų.
import * as THREE from 'three';
export const SPALVOS = { isorine: 0xd9a55b, vidine: 0xb4bdba, langas: 0x3f87a6, durys: 0x7d4f35, stogas: 0x8a6f62, perdanga: 0xa9b1ae, kita: 0xb9bfbd, sluoksnis: 0xe9dcc3 };

export function pastatoVaizdas(scene) {
  const g = new THREE.Group(); scene.add(g);
  const tinklai = new Map();
  const isvalyti = () => { g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); g.clear(); tinklai.clear(); };
  function piesti(M, rez, rezimas = 'visas', pazymetas = null) {
    isvalyti();
    const kiti = new Map();
    for (const e of M.el) {
      const isor = e.isorine, sp = e.rusis === 'siena' ? (isor ? SPALVOS.isorine : SPALVOS.vidine) : SPALVOS[e.rusis];
      if (rezimas === 'fasadas' && !((e.rusis === 'siena' || e.rusis === 'langas' || e.rusis === 'durys') && isor)) continue;
      const blanku = rezimas === 'atpazinta' && !(isor && ['siena', 'langas', 'durys'].includes(e.rusis));
      const naturali = rezimas === 'visas', formos = rez.formos.get(e), perd = rez.perdarytos.get(e);
      const deti = (geo, spalva, skaidru) => {
        const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: spalva, roughness: 0.8, flatShading: true, transparent: skaidru < 1, opacity: skaidru, depthWrite: skaidru >= 0.5, side: THREE.DoubleSide, shadowSide: THREE.BackSide }));
        m.castShadow = skaidru > 0.5; m.receiveShadow = true; m.userData.el = e; g.add(m); if (!tinklai.has(e)) tinklai.set(e, []); tinklai.get(e).push(m);
        if (e === pazymetas) { m.material.color.set(0xe4572e); m.material.opacity = 1; m.material.depthWrite = true; }
        return m;
      };
      const natur = { siena: isor ? 0xf0e9dc : 0xdedfda, stogas: 0x8c5a48, langas: 0x5f97ad, durys: 0x7d4f35, perdanga: 0xb9bdb8 }[e.rusis] ?? 0xb9bfbd;
      const spalva = naturali ? natur : sp, skaidru = blanku ? 0.14 : 1;
      if (e.rusis === 'kita') { const k = skaidru; if (!kiti.has(k)) kiti.set(k, []); e.dalys.forEach((d, i) => kiti.get(k).push([formos[i], d.idx])); continue; }
      if (perd) { deti(perd, spalva, skaidru); continue; }
      e.dalys.forEach((d, i) => {
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(formos[i], 3)); geo.setIndex(new THREE.BufferAttribute(d.idx, 1));
        const remas = e.rusis === 'langas' && naturali && e.dalys.length > 1 && i === 0;
        deti(geo, remas ? 0xf7f7f4 : spalva, skaidru);
      });
    }
    // Visa kita sujungiama į vieną tinklą, kad dideli failai nestrigtų
    for (const [k, dal] of kiti) {
      const nv = dal.reduce((s, d) => s + d[0].length, 0), ni = dal.reduce((s, d) => s + d[1].length, 0), poz = new Float32Array(nv), idx = new Uint32Array(ni); let a = 0, b = 0;
      for (const [p, q] of dal) { for (let i = 0; i < q.length; i++) idx[b + i] = q[i] + a / 3; poz.set(p, a); a += p.length; b += q.length; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(poz, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: SPALVOS.kita, flatShading: true, side: THREE.DoubleSide, transparent: k < 1, opacity: k, depthWrite: k >= 0.5 })); m.castShadow = k > 0.5; g.add(m);
    }
    for (const geo of rez.sluoksniai) { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: SPALVOS.sluoksnis, roughness: 0.9, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.userData.sluoksnis = true; g.add(m); }
  }
  return { g, piesti, isvalyti, tinklai };
}
