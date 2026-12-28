// Nakties garsas: lietus į brezentą, toli dundesys, lempos dūzgimas ir šildytuvo ūžimas. Viskas sukurta iš triukšmo ir bangų, įrašų nėra.
// Visi lygiai keičiami palengva, kad nespragtelėtų. A gali būti ir OfflineAudioContext – taip garsas patikrinamas be kolonėlių.
function triuksmas(A, s, daryti) { // kilpa be siūlės: pabaiga suliejama su pradžia
  const sr = A.sampleRate, n = Math.floor(sr * s), f = Math.floor(sr * 0.4), b = A.createBuffer(2, n, sr);
  for (let k = 0; k < 2; k++) { const v = new Float32Array(n + f), d = b.getChannelData(k); daryti(v, sr); for (let i = 0; i < n; i++) { const x = i / f; d[i] = i < f ? v[i] * Math.sin(x * Math.PI / 2) + v[n + i] * Math.cos(x * Math.PI / 2) : v[i]; } }
  const q = A.createBufferSource(); q.buffer = b; q.loop = true; return q;
}
const lietausTriuksmas = (v, sr) => {
  let p = 0; for (let i = 0; i < v.length; i++) { const w = Math.random() * 2 - 1; p = p * 0.93 + w * 0.07; v[i] = p * 1.1 + w * 0.06; }
  // Atskiri lašai: trumpi duslūs stuktelėjimai su švelnia pradžia
  for (let k = 0; k < v.length / sr * 46; k++) { const nuo = Math.floor(Math.random() * v.length), ilg = Math.floor(sr * (0.012 + Math.random() * 0.03)), d = 260 + Math.random() * 620, g = 0.05 + Math.random() ** 3 * 0.3; for (let i = 0; i < ilg && nuo + i < v.length; i++) { const x = i / ilg; v[nuo + i] += g * Math.min(1, x * 7) * (1 - x) ** 2 * Math.sin(6.283 * d * i / sr); } }
};
const rudas = v => { let p = 0; for (let i = 0; i < v.length; i++) { p = p * 0.998 + (Math.random() * 2 - 1) * 0.03; v[i] = p; } };

export function nakties(A, isejimas = A.destination) {
  const filtras = (type, frequency) => { const f = A.createBiquadFilter(); f.type = type; f.frequency.value = frequency; return f; }, lygis = (v = 0) => { const g = A.createGain(); g.gain.value = v; return g; };
  const viskas = lygis(), lietus = lygis(), lempa = lygis(), silta = lygis(), toli = lygis(1), nustoti = []; viskas.connect(isejimas);
  const l = triuksmas(A, 7, lietausTriuksmas); l.connect(filtras('highpass', 160)).connect(filtras('lowpass', 2400)).connect(lietus).connect(viskas); l.start(); nustoti.push(l);
  const r = triuksmas(A, 9, rudas), z = filtras('lowpass', 85); r.connect(z).connect(toli).connect(viskas); toli.gain.value = 0; r.start(); nustoti.push(r); r.connect(filtras('bandpass', 190)).connect(silta).connect(viskas);
  for (const [f, g] of [[100, 0.55], [200, 0.3], [300, 0.1]]) { const o = A.createOscillator(), k = lygis(g); o.frequency.value = f; o.connect(k).connect(lempa); o.start(); nustoti.push(o); } lempa.connect(viskas);
  const i = (g, v, s = 0.8) => { g.gain.cancelScheduledValues(A.currentTime); g.gain.setTargetAtTime(v, A.currentTime, s); };
  return {
    viskas, ijungti: v => i(viskas, v ? 1 : 0, 0.35),
    nustatyti({ lietus: a = 1, lempa: b = 1, silta: c = 0 }) { i(lietus, a * 0.22); i(lempa, b * 0.007); i(silta, c * 0.12); },
    dundesys(kada = A.currentTime, stipris = 1) { // tolimas dundesys: lėtai kyla, dar kartą suvilnija ir ilgai gęsta
      const g = toli.gain, t = Math.max(kada, A.currentTime); g.cancelScheduledValues(t); g.setTargetAtTime(0.3 * stipris, t, 0.35); g.setTargetAtTime(0.11 * stipris, t + 1.1, 0.5); g.setTargetAtTime(0.19 * stipris, t + 2.3, 0.4); g.setTargetAtTime(0, t + 3.4, 1.5);
    },
    nutraukti: () => nustoti.forEach(x => x.stop()),
  };
}

export function garsas() {
  const A = new (window.AudioContext || window.webkitAudioContext)(), n = nakties(A); let yra = false, baigta = false, lk = 0, busena = {}, miegas = 0;
  const planuoti = () => { clearTimeout(lk); lk = setTimeout(() => { if (yra && !document.hidden && (busena.lietus ?? 1) > 0.5) n.dundesys(A.currentTime, 0.6 + Math.random() * 0.4); planuoti(); }, 14000 + Math.random() * 22000); };
  const taikyti = () => { if (baigta) return; const v = yra && !document.hidden; clearTimeout(miegas); if (v) { A.resume(); n.ijungti(true); } else { n.ijungti(false); miegas = setTimeout(() => A.suspend(), 2500); } }; // pirma nutyla, tik tada sustoja
  document.addEventListener('visibilitychange', taikyti);
  return { ijungti(v) { yra = v; taikyti(); if (v) planuoti(); else clearTimeout(lk); }, nustatyti(b) { busena = b; n.nustatyti(b); }, dundesys: () => yra && n.dundesys(),
    uzdaryti() { baigta = true; clearTimeout(lk); clearTimeout(miegas); document.removeEventListener('visibilitychange', taikyti); n.ijungti(false); setTimeout(() => { n.nutraukti(); A.close(); }, 1600); } };
}
