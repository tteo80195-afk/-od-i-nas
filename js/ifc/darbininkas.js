// Atskira gija: didelis failas skaitomas neužšaldant puslapio.
import { skaityti, ispakuoti } from './skaitymas.js';
let paruosta = null;
const ruosti = () => paruosta ??= (async () => { const W = await import('../../lib/web-ifc/web-ifc-api.js'), a = new W.IfcAPI(); a.SetWasmPath(new URL('../../lib/web-ifc/', import.meta.url).href, true); await a.Init(undefined, true); a.SetLogLevel(4); return [a, W]; })();
onmessage = async ({ data: { nr, baitai } }) => {
  try {
    const [a, W] = await ruosti(), ifc = await ispakuoti(baitai), t0 = performance.now(), r = skaityti(a, W, ifc, (t, n) => postMessage({ nr, eiga: t, n })); r.skaitymoLaikas = performance.now() - t0;
    r.sha256 = await crypto.subtle?.digest('SHA-256', ifc).then(b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')).catch(() => null) ?? null; // failo atspaudas žurnalui
    postMessage({ nr, r }, r.el.flatMap(e => e.dalys.flatMap(d => [d.poz.buffer, d.idx.buffer])));
  } catch (e) { postMessage({ nr, klaida: e?.message || String(e) }); }
};
