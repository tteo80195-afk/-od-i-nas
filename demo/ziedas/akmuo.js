// Briaunuotas akmuo: kūnas gaunamas kertant plokštumas, o šviesos kelias viduje skaičiuojamas vaizdo plokštėje.
import * as THREE from 'three';

const L = Math.PI / 180;
function plokstumos(forma) { // [azimutas°, nuolydis°, spindulys, aukštis]: plokštuma eina per tą tašką; kampai – įprastos briaunos forma
  const s = [], p = (az, nuol, r, y, zem) => { const a = az * L, f = nuol * L, n = new THREE.Vector3(Math.cos(a) * Math.sin(f), (zem ? -1 : 1) * Math.cos(f), Math.sin(a) * Math.sin(f)); s.push([n, n.x * Math.cos(a) * r + n.z * Math.sin(a) * r + n.y * y]); };
  if (forma === 'kvadratinis') {
    s.push([new THREE.Vector3(0, 1, 0), 0.27]);
    for (let i = 0; i < 4; i++) { const a = i * 90; p(a, 90, 0.88, 0); p(a + 45, 90, 1.13, 0); p(a, 44, 0.88, 0.05); p(a, 30, 0.76, 0.17); p(a + 45, 36, 1.1, 0.05); for (const d of [-13, 13]) p(a + d, 53, 0.9, -0.05, 1); for (const d of [-27, 27]) p(a + d, 45, 0.93, -0.12, 1); }
  } else {
    s.push([new THREE.Vector3(0, 1, 0), 0.335]);
    for (let i = 0; i < 16; i++) { const a = (i + 0.5) * 22.5; p(a, 90, 1, 0); p(a, 41, 1, 0.025); p(a, 42.3, 1, -0.025, 1); }
    for (let i = 0; i < 8; i++) { p(i * 45, 34.5, 1.0, 0.03); p(i * 45 + 22.5, 21, 0.6, 0.335); p(i * 45, 40.8, 1.0, -0.03, 1); }
  }
  return s;
}
export function akmensKunas(forma, [sx, sy, sz]) {
  const pl = plokstumos(forma).map(([n, d]) => { const m = new THREE.Vector3(n.x / sx, n.y / sy, n.z / sz), k = m.length(); return [m.divideScalar(k), d / k]; }), n = pl.length, vir = pl.map(() => []), kr = new THREE.Vector3(), v = new THREE.Vector3(), t = new THREE.Vector3(), eps = 1e-4 * sy;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { kr.crossVectors(pl[i][0], pl[j][0]); if (kr.lengthSq() < 1e-9) continue; for (let k = j + 1; k < n; k++) {
    const D = kr.dot(pl[k][0]); if (Math.abs(D) < 1e-6) continue; v.crossVectors(pl[j][0], pl[k][0]).multiplyScalar(pl[i][1]).add(t.crossVectors(pl[k][0], pl[i][0]).multiplyScalar(pl[j][1])).addScaledVector(kr, pl[k][1]).divideScalar(D);
    if (pl.every(([m, d]) => m.dot(v) <= d + eps)) for (const q of [i, j, k]) if (!vir[q].some(w => w.distanceToSquared(v) < 1e-6 * sy * sy)) vir[q].push(v.clone()); } }
  const P = [], N = []; vir.forEach((vs, i) => { if (vs.length < 3) return; const m = pl[i][0], c = vs.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(vs.length), u = vs[0].clone().sub(c).normalize(), w = new THREE.Vector3().crossVectors(m, u); vs.sort((a, b) => { const f = q => Math.atan2(t.subVectors(q, c).dot(w), t.dot(u)); return f(a) - f(b); }); for (let k = 1; k < vs.length - 1; k++) for (const q of [vs[0], vs[k], vs[k + 1]]) { P.push(q.x, q.y, q.z); N.push(m.x, m.y, m.z); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.userData.plokstumos = pl.filter((_, i) => vir[i].length > 2).map(([m, d]) => new THREE.Vector4(m.x, m.y, m.z, d)); return g;
}
const MAKS = 80;
export function akmensMedziaga() {
  const u = { pl: { value: Array.from({ length: MAKS }, () => new THREE.Vector4(0, 1, 0, 1e3)) }, kiek: { value: 0 }, kam: { value: new THREE.Vector3() }, sugeria: { value: new THREE.Vector3() }, ior: { value: 2.4 }, suk: { value: new THREE.Matrix3() } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `
    uniform vec4 pl[${MAKS}]; uniform int kiek; uniform vec3 kam, sugeria; uniform float ior; uniform mat3 suk; varying vec3 vP; varying vec3 vN;
    float lange(vec3 d, vec3 l, float a, float b){ return smoothstep(a, b, dot(d, normalize(l))); }
    vec3 aplinka(vec3 o){ vec3 d = suk * o; float v = 0.10 + 0.34 * smoothstep(-0.3, 0.9, d.y); vec3 c = vec3(v * 0.97, v, v * 1.04);
      c += vec3(3.6) * lange(d, vec3(0.45, 1.0, 0.35), 0.90, 0.93) + vec3(2.4, 2.5, 2.7) * lange(d, vec3(-0.9, 0.55, 0.5), 0.93, 0.95) + vec3(2.7, 2.5, 2.2) * lange(d, vec3(0.9, 0.35, -0.5), 0.945, 0.96) + vec3(2.0) * lange(d, vec3(-0.2, 0.5, -1.0), 0.95, 0.965) + vec3(1.5) * lange(d, vec3(0.1, 0.35, 1.0), 0.955, 0.97) + vec3(1.2) * lange(d, vec3(-0.35, 1.0, -0.5), 0.965, 0.975); return c; }
    void main(){
      vec3 N = normalize(vN), V = normalize(vP - kam); float R0 = pow((ior - 1.0) / (ior + 1.0), 2.0), F = R0 + (1.0 - R0) * pow(1.0 - max(0.0, -dot(N, V)), 5.0);
      vec3 sp = aplinka(reflect(V, N)) * F, d = refract(V, N, 1.0 / ior), p = vP, k = vec3(1.0 - F);
      for (int b = 0; b < 7; b++) {
        float t = 1e5; vec3 n = N; for (int i = 0; i < ${MAKS}; i++) { if (i >= kiek) break; float q = dot(pl[i].xyz, d); if (q > 1e-4) { float s = (pl[i].w - dot(pl[i].xyz, p)) / q; if (s > 1e-4 && s < t) { t = s; n = pl[i].xyz; } } }
        if (t > 1e4) break; p += d * t; k *= exp(-sugeria * t); float c = dot(d, n), s2 = 1.0 - c * c, kr = 1.0 - ior * ior * s2;
        if (kr > 0.0) { float ck = sqrt(kr), f = R0 + (1.0 - R0) * pow(1.0 - ck, 5.0); vec3 lauk;
          for (int z = 0; z < 3; z++) { float io = ior * (z == 0 ? 0.985 : z == 1 ? 1.0 : 1.018), kk = 1.0 - io * io * s2; vec3 e = kk > 0.0 ? normalize(io * d + (sqrt(kk) - io * c) * n) : reflect(d, n); vec3 a = aplinka(e); if (z == 0) lauk.r = a.r; else if (z == 1) lauk.g = a.g; else lauk.b = a.b; }
          sp += k * lauk * (1.0 - f); k *= f; }
        d = reflect(d, n); if (max(k.r, max(k.g, k.b)) < 0.03) break;
      }
      sp += k * 0.12; gl_FragColor = vec4(sp, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const A = new THREE.Matrix4();
  m.paruosti = (mesh, { ior, sugeria }) => { const p = mesh.geometry.userData.plokstumos; p.forEach((v, i) => u.pl.value[i].copy(v)); u.kiek.value = p.length; u.ior.value = ior; u.sugeria.value.set(...sugeria); mesh.onBeforeRender = (r, s, c) => { u.kam.value.setFromMatrixPosition(c.matrixWorld).applyMatrix4(A.copy(mesh.matrixWorld).invert()); u.suk.value.setFromMatrix4(mesh.matrixWorld); m.uniformsNeedUpdate = true; }; };
  return m;
}
