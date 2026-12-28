// Parametrai iš IFC failų be naršyklės: node istraukti.mjs <katalogas rezultatams> <failas.ifc> …
// Naudojamas tas pats kodas kaip puslapyje. Skaitymo variklio Node variantas įdiegiamas atskirai: npm i web-ifc@0.0.81
import { createRequire, registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const S = path.resolve(import.meta.dirname, '../..'), url = p => pathToFileURL(path.join(S, p)).href;
registerHooks({ resolve: (s, c, toliau) => s === 'three' ? { url: url('lib/three.module.js'), shortCircuit: true } : s.startsWith('three/addons/') ? { url: url('lib/addons/' + s.slice(13)), shortCircuit: true } : toliau(s, c) });
const W = createRequire(path.join(process.cwd(), 'x.js'))('web-ifc');
const { skaityti } = await import(url('js/ifc/skaitymas.js')), { analizuoti } = await import(url('js/ifc/modelis.js')), { parametrai, jsonas } = await import(url('js/ifc/parametrai.js'));
const a = new W.IfcAPI(); await a.Init(); a.SetLogLevel(4);
const [, , kur, ...failai] = process.argv; fs.mkdirSync(kur, { recursive: true });
for (const f of failai) try {
  const t0 = performance.now(), baitai = new Uint8Array(fs.readFileSync(f)), d = skaityti(a, W, baitai); d.skaitymoLaikas = performance.now() - t0; d.sha256 = createHash('sha256').update(baitai).digest('hex');
  const M = analizuoti(d, path.basename(f)); M.laikas = performance.now() - t0; fs.writeFileSync(path.join(kur, path.basename(f).replace(/\.ifc$/i, '.json')), JSON.stringify(jsonas(parametrai(M)), null, 1)); console.log(path.basename(f), 'gerai');
} catch (e) { console.log(path.basename(f), 'nepavyko:', e.message); }
process.exit(0);
