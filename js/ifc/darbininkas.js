// Atskira gija: didelis failas skaitomas neužšaldant puslapio.
import { skaityti, ispakuoti } from './skaitymas.js';
let paruosta = null;
const ruosti = () => paruosta ??= (async () => { const W = await import('../../lib/web-ifc/web-ifc-api.js'), a = new W.IfcAPI(); a.SetWasmPath(new URL('../../lib/web-ifc/', import.meta.url).href, true); await a.Init(undefined, true); a.SetLogLevel(4); return [a, W]; })();
onmessage = async ({ data: { nr, baitai } }) => {
  try {
    const [a, W] = await ruosti(), r = skaityti(a, W, await ispakuoti(baitai), (t, n) => postMessage({ nr, eiga: t, n }));
    postMessage({ nr, r }, r.el.flatMap(e => e.dalys.flatMap(d => [d.poz.buffer, d.idx.buffer])));
  } catch (e) { postMessage({ nr, klaida: e?.message || String(e) }); }
};
