// Conserta a parede de FORA (embaixo da aba) de um prato fundo escaneado: o escaneamento deixa manchas
// (respingos de molho, partes brancas e escuras) e a parede ondulada.
// O que faz:
//   1) acha o centro do prato pela aba (ajuste de círculo) e mede o perfil real da parede (raio em cada altura);
//   2) cria uma parede nova, lisa e redonda (sólido de revolução), 0,6 mm por fora da escaneada, do pé até a aba,
//      com fundo fechado e pé arredondado;
//   3) a cor vem do PRÓPRIO prato: mediana da cor da parede escaneada em cada altura (pega a luz real, de cima
//      mais clara e embaixo mais escura) e em cada direção, bem suavizada; respingos e manchas somem na mediana;
//      um granulado bem leve imita a cerâmica fosca;
//   4) pontos da parede antiga que escapam da nova (calombos) são empurrados para dentro, para não furar.
// Uso: node lateral-prato.mjs <entrada.glb> <saida.glb> [previa.jpg]
import fs from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import jpeg from 'jpeg-js';

const [, , ent, sai, previa] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(ent);
const malha = doc.getRoot().listMeshes()[0];
const pr = malha.listPrimitives()[0]; // prato + comida (a tábua é a outra peça)
const P = pr.getAttribute('POSITION').getArray(), NR = pr.getAttribute('NORMAL').getArray(), UV = pr.getAttribute('TEXCOORD_0').getArray();
const n = P.length / 3;
const tex = pr.getMaterial().getBaseColorTexture();
const img = jpeg.decode(Buffer.from(tex.getImage()), { useTArray: true, maxMemoryUsageInMB: 2048 });
const IDX = pr.getIndices().getArray();
// amostras no MEIO de cada triângulo (nos cantos a textura cai nas emendas e mistura cores)
const centros = [];
for (let t = 0; t < IDX.length; t += 3) {
  const a = IDX[t], b = IDX[t + 1], c = IDX[t + 2], m = (arr, d, k) => (arr[a * d + k] + arr[b * d + k] + arr[c * d + k]) / 3;
  centros.push({ x: m(P, 3, 0), y: m(P, 3, 1), z: m(P, 3, 2), nx: m(NR, 3, 0), ny: m(NR, 3, 1), nz: m(NR, 3, 2), u: m(UV, 2, 0), v: m(UV, 2, 1) });
}
const corEm = (u, v) => { const x = Math.min(img.width - 1, Math.max(0, Math.round(u * (img.width - 1)))), y = Math.min(img.height - 1, Math.max(0, Math.round(v * (img.height - 1)))), p = (y * img.width + x) * 4; return [img.data[p], img.data[p + 1], img.data[p + 2]]; };

// ---------- 1) altura do fundo, da aba e centro ----------
let yFundo = Infinity; for (let i = 0; i < n; i++) yFundo = Math.min(yFundo, P[i * 3 + 1]);
// a aba = faixa de altura com o maior raio; acha primeiro um centro aproximado (média) e refina pelo círculo da aba
let cx = 0, cz = 0; for (let i = 0; i < n; i++) { cx += P[i * 3]; cz += P[i * 3 + 2]; } cx /= n; cz /= n;
let yAba0 = 0, yAba1 = 0, R = 0;
for (let it = 0; it < 4; it++) {
  // maior raio por faixa de 1 mm
  const faixa = new Map();
  for (let i = 0; i < n; i++) { const k = Math.floor(P[i * 3 + 1] * 1000), r = Math.hypot(P[i * 3] - cx, P[i * 3 + 2] - cz); faixa.set(k, Math.max(faixa.get(k) || 0, r)); }
  const rMax = Math.max(...faixa.values());
  const ks = [...faixa.keys()].filter((k) => faixa.get(k) > rMax * 0.985).sort((a, b) => a - b);
  yAba0 = ks[0] / 1000; yAba1 = (ks[ks.length - 1] + 1) / 1000;
  const AN = 180, mx = new Array(AN).fill(null);
  for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (y < yAba0 || y > yAba1) continue; const x = P[i * 3] - cx, z = P[i * 3 + 2] - cz, r = Math.hypot(x, z), a = Math.floor((Math.atan2(z, x) + Math.PI) / (2 * Math.PI) * AN) % AN; if (!mx[a] || r > mx[a].r) mx[a] = { r, x: P[i * 3], z: P[i * 3 + 2] }; }
  const S = { x: 0, z: 0, xx: 0, zz: 0, xz: 0, xr: 0, zr: 0, r: 0, n: 0 };
  for (const p of mx) if (p) { const r2 = p.x * p.x + p.z * p.z; S.x += p.x; S.z += p.z; S.xx += p.x * p.x; S.zz += p.z * p.z; S.xz += p.x * p.z; S.xr += p.x * r2; S.zr += p.z * r2; S.r += r2; S.n++; }
  const A = [[S.xx, S.xz, S.x], [S.xz, S.zz, S.z], [S.x, S.z, S.n]], b = [S.xr, S.zr, S.r];
  const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det(A), s = [0, 1, 2].map((c) => det(A.map((row, i) => row.map((v, j) => (j === c ? b[i] : v)))) / D);
  cx = s[0] / 2; cz = s[1] / 2; R = Math.sqrt(s[2] + cx * cx + cz * cz);
}
console.log(`prato: centro (${(cx * 100).toFixed(2)}, ${(cz * 100).toFixed(2)}) cm, diâmetro ${(2 * R * 100).toFixed(1)} cm, aba de ${(yAba0 * 100).toFixed(1)} a ${(yAba1 * 100).toFixed(1)} cm, fundo em ${(yFundo * 100).toFixed(2)} cm`);

// ---------- 2) perfil da parede de fora (raio x altura) ----------
const AN = 36, H0 = yFundo, H1 = yAba0 + 0.0015; // parede nova vai do fundo até 1,5 mm acima do começo da aba
const passo = 0.001, NH = Math.ceil((H1 - H0) / passo) + 1;
const env = Array.from({ length: NH }, () => new Float32Array(AN));
for (let i = 0; i < n; i++) {
  const y = P[i * 3 + 1]; if (y < H0 || y > H1 + passo) continue;
  const h = Math.min(NH - 1, Math.round((y - H0) / passo)), x = P[i * 3] - cx, z = P[i * 3 + 2] - cz, a = Math.floor((Math.atan2(z, x) + Math.PI) / (2 * Math.PI) * AN) % AN;
  env[h][a] = Math.max(env[h][a], Math.hypot(x, z));
}
const med = (arr) => { const a = [...arr].filter((v) => v > 0).sort((p, q) => p - q); return a.length ? a[Math.floor(a.length / 2)] : 0; };
let perfil = env.map((e) => med(e));
for (let h = 1; h < NH; h++) if (!perfil[h]) perfil[h] = perfil[h - 1];
// suaviza (média móvel) e força a parede a só abrir para cima
for (let rep = 0; rep < 3; rep++) perfil = perfil.map((_, h) => { let s = 0, c = 0; for (let d = -2; d <= 2; d++) { const k = h + d; if (k >= 0 && k < NH) { s += perfil[k]; c++; } } return s / c; });
for (let h = 1; h < NH; h++) perfil[h] = Math.max(perfil[h], perfil[h - 1] + 0.00005);
const FOLGA = 0.0006;
const rTopo = R - 0.0003;
// a parede encosta na aba: no topo não passa da borda da aba
perfil = perfil.map((r) => Math.min(r + FOLGA, rTopo));
const raioEm = (y) => { const f = (y - H0) / passo; if (f <= 0) return perfil[0]; if (f >= NH - 1) return perfil[NH - 1]; const k = Math.floor(f), t = f - k; return perfil[k] * (1 - t) + perfil[k + 1] * t; };
console.log('perfil (cm):', perfil.filter((_, h) => h % 5 === 0).map((r) => (r * 100).toFixed(1)).join(' '));

// ---------- 3) cor: mediana da parede escaneada por altura e por direção ----------
const NHc = 24, ANc = 24;
const amostras = Array.from({ length: NHc * ANc }, () => []);
const porAltura = Array.from({ length: NHc }, () => []);
for (const q of centros) {
  const y = q.y; if (y < H0 + 0.001 || y > yAba0) continue;
  const x = q.x - cx, z = q.z - cz, r = Math.hypot(x, z);
  if (r < raioEm(y) - FOLGA - 0.0025) continue; // só a casca de fora
  const nr = (q.nx * x + q.nz * z) / (r || 1);
  if (nr < 0.2) continue; // virado para fora
  const h = Math.min(NHc - 1, Math.floor((y - H0) / (yAba0 - H0) * NHc)), a = Math.floor((Math.atan2(z, x) + Math.PI) / (2 * Math.PI) * ANc) % ANc;
  const c = corEm(q.u, q.v);
  amostras[h * ANc + a].push(c); porAltura[h].push(c);
}
const lum = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
const mediana = (lista) => { if (!lista.length) return null; const o = [...lista].sort((p, q) => lum(p) - lum(q)); const m = o.slice(Math.floor(o.length * 0.35), Math.ceil(o.length * 0.65)); return [0, 1, 2].map((k) => m.reduce((s, c) => s + c[k], 0) / m.length); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const medCanal = (l) => [0, 1, 2].map((k) => { const v = l.map((c) => c[k]).sort((p, q) => p - q); return v[Math.floor(v.length / 2)]; });
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
// cor dominante de uma lista (descarta respingo de comida, mancha branca e sombra preta)
const dominante = (l) => { let d = medCanal(l), f = l; for (const raio of [70, 50, 38]) { const g = l.filter((c) => dist(c, d) < raio); if (g.length < 10) break; f = g; d = medCanal(f); } return { cor: d, n: f.length }; };
// a) cor em cada DIREÇÃO (o escaneamento pega luz diferente de cada lado), usando o meio da parede
const secCol = new Array(ANc).fill(null), secN = new Array(ANc).fill(0);
for (let a = 0; a < ANc; a++) { const l = []; for (let h = Math.floor(NHc * 0.15); h < Math.ceil(NHc * 0.85); h++) l.push(...amostras[h * ANc + a]); if (l.length >= 30) { const d = dominante(l); secCol[a] = d.cor; secN[a] = d.n; } }
for (let volta = 0; volta < ANc; volta++) for (let a = 0; a < ANc; a++) if (!secCol[a]) secCol[a] = secCol[(a + ANc - 1) % ANc] || secCol[(a + 1) % ANc];
// b) mesma cor de prato em volta toda: puxa o TOM de cada lado 40% para o tom do lado mais bem escaneado
//    (o brilho de cada lado fica), assim um lado não fica de outra cor
const croma = (c) => { const t = c[0] + c[1] + c[2] || 1; return [c[0] / t, c[1] / t, c[2] / t]; };
const pesos = secCol.map((c, a) => ({ k: croma(c), n: secN[a] })), totN = pesos.reduce((s, p) => s + p.n, 0) || 1;
const kRef = [0, 1, 2].map((i) => pesos.reduce((s, p) => s + p.k[i] * p.n, 0) / totN);
let corA = secCol.map((c) => { const t = c[0] + c[1] + c[2], k = croma(c); return [0, 1, 2].map((i) => t * (k[i] * 0.6 + kRef[i] * 0.4)); });
for (let rep = 0; rep < 4; rep++) corA = corA.map((_, a) => [0, 1, 2].map((k) => (corA[(a + ANc - 1) % ANc][k] + 2 * corA[a][k] + corA[(a + 1) % ANc][k]) / 4));
const base = [0, 1, 2].map((k) => corA.reduce((s, c) => s + c[k], 0) / ANc);
// c) LUZ em cada altura (relativa à cor do lado), mais escuro embaixo, como no escaneamento
const razoes = Array.from({ length: NHc }, () => []);
for (let h = 0; h < NHc; h++) for (let a = 0; a < ANc; a++) for (const c of amostras[h * ANc + a]) { const ref = secCol[a], k1 = croma(c), k2 = croma(ref); if (Math.hypot(k1[0] - k2[0], k1[1] - k2[1], k1[2] - k2[2]) < 0.05) razoes[h].push(lum(c) / lum(ref)); }
let fH = razoes.map((l) => { if (l.length < 15) return null; l.sort((p, q) => p - q); return l[l.length >> 1]; });
for (let h = 0; h < NHc; h++) if (fH[h] == null) fH[h] = fH[h - 1] ?? null;
for (let h = NHc - 1; h >= 0; h--) if (fH[h] == null) fH[h] = fH[h + 1] ?? 1;
for (let rep = 0; rep < 3; rep++) fH = fH.map((_, h) => (fH[Math.max(0, h - 1)] + 2 * fH[h] + fH[Math.min(NHc - 1, h + 1)]) / 4);
fH = fH.map((v) => lim(v, 0.65, 1.2));
console.log(`amostras da parede: ${porAltura.flat().length}, cor média rgb(${base.map((v) => v.toFixed(0)).join(', ')})`);
console.log('cor por direção (0°, 90°, 180°, 270°):', [0, 6, 12, 18].map((a) => 'rgb(' + corA[a].map((v) => v.toFixed(0)).join(',') + ')').join(' '));
console.log('luz por altura (fundo→aba):', fH.map((v) => v.toFixed(2)).join(' '));

// cor da aba: o tampo da aba perto da borda (virado para cima)
let yTopo = 0; for (let i = 0; i < n; i++) { const r = Math.hypot(P[i * 3] - cx, P[i * 3 + 2] - cz); if (r > R - 0.003 && r < R + 0.002) yTopo = Math.max(yTopo, P[i * 3 + 1]); }
const tonsAba = [];
for (const q of centros) { const r = Math.hypot(q.x - cx, q.z - cz); if (q.y > yTopo - 0.003 && r > R - 0.007 && r < R - 0.0015 && q.ny > 0.6) tonsAba.push(corEm(q.u, q.v)); }
const corAba = mediana(tonsAba);
console.log(`aba: topo em ${(yTopo * 100).toFixed(2)} cm, cor rgb(${corAba.map((v) => v.toFixed(0)).join(', ')}) (${tonsAba.length} amostras)`);

// ---------- perfil da peça nova: pé arredondado + parede até a aba + faixa da borda da aba ----------
const pts = [];
const rPe = perfil[0], raioPe = 0.0015;
for (let s = 0; s <= 4; s++) { const ph = (s / 4) * (Math.PI / 2); pts.push({ r: rPe - raioPe + raioPe * Math.sin(ph), y: H0 + raioPe - raioPe * Math.cos(ph) }); }
for (let y = H0 + raioPe + passo; y <= H1 + 1e-6; y += passo) pts.push({ r: raioEm(y), y });
pts.push({ r: rTopo, y: H1 });
const kParede = pts.length - 1;
// borda da aba: sobe reta por fora e arredonda para dentro, até 0,4 mm abaixo do topo da aba
const RB = R + 0.0005, yB1 = yTopo - 0.0004, rq = Math.min(0.0012, (yB1 - H1) * 0.4);
pts.push({ r: RB, y: H1 + 0.0004 });
for (let s = 0; s <= 4; s++) { const ph = (s / 4) * (Math.PI / 2); pts.push({ r: RB - rq + rq * Math.cos(ph), y: yB1 - rq + rq * Math.sin(ph) }); }
const L = [0]; for (let k = 1; k < pts.length; k++) L.push(L[k - 1] + Math.hypot(pts[k].r - pts[k - 1].r, pts[k].y - pts[k - 1].y));
const vParede = L[kParede] / L[L.length - 1];

// ---------- 4) textura da parede nova (u = volta, v = altura) ----------
const TW = 1024, TH = 256;
const rgba = Buffer.alloc(TW * TH * 4);
const ruido = (() => { let s = 12345; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; })();
const grao = new Float32Array(TW * TH); for (let i = 0; i < grao.length; i++) grao[i] = ruido() - 0.5;
// granulado suave (borra um pouco o ruído para parecer barro fosco, não chiado)
const grao2 = new Float32Array(TW * TH);
for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { let s = 0; for (let d = -1; d <= 1; d++) for (let e = -1; e <= 1; e++) s += grao[((y + d + TH) % TH) * TW + ((x + e + TW) % TW)]; grao2[y * TW + x] = s / 9; }
const interpH = (t) => { const f = Math.min(1, Math.max(0, t)) * (NHc - 1), k = Math.min(NHc - 2, Math.floor(f)), u = f - k; return fH[k] * (1 - u) + fH[k + 1] * u; };
const interpA = (t) => { const f = t * ANc - 0.5, k = Math.floor(f), u = f - k; const a0 = ((k % ANc) + ANc) % ANc, a1 = (a0 + 1) % ANc; return [0, 1, 2].map((c) => corA[a0][c] * (1 - u) + corA[a1][c] * u); };
for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
  const t = (y + 0.5) / TH, tA = (x / TW + 0.5) % 1; // x da imagem = ângulo/2π; as amostras usam atan2 + π
  const g = 1 + grao2[y * TW + x] * 0.06, cLado = interpA(tA), luzA = lum(cLado) / lum(base);
  let c;
  if (t <= vParede) {
    const tH = t / vParede;
    let f = luzA * g;
    if (tH < 0.04) f *= 0.78 + 0.22 * (tH / 0.04); // sombra de contato junto da tábua
    c = cLado.map((v) => v * interpH(tH) * (f / luzA));
  } else {
    // borda da aba: passa da cor da parede (em sombra) para a cor da aba, que recebe mais luz
    const tb = (t - vParede) / (1 - vParede), m = tb < 0.45 ? (tb / 0.45) ** 2 * (3 - 2 * (tb / 0.45)) : 1;
    const fA2 = (0.86 + 0.1 * tb) * (0.5 + 0.5 * luzA) * g;
    c = [0, 1, 2].map((k) => cLado[k] * interpH(1) * g * (1 - m) + corAba[k] * fA2 * m);
  }
  const p = (y * TW + x) * 4;
  rgba[p] = lim(c[0], 0, 255); rgba[p + 1] = lim(c[1], 0, 255); rgba[p + 2] = lim(c[2], 0, 255); rgba[p + 3] = 255;
}
const imagem = Buffer.from(jpeg.encode({ data: rgba, width: TW, height: TH }, 90).data);
if (previa) fs.writeFileSync(previa, imagem);

// ---------- 5) malha da parede nova ----------
const NA = 256, pos = [], nrm = [], uv = [], cor = [], idx = [];
for (let a = 0; a <= NA; a++) {
  const ang = (a / NA) * 2 * Math.PI, ca = Math.cos(ang), sa = Math.sin(ang);
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k];
    pos.push(cx + ca * p.r, p.y, cz + sa * p.r);
    const k0 = Math.max(0, k - 1), k1 = Math.min(pts.length - 1, k + 1), dr = pts[k1].r - pts[k0].r, dy = pts[k1].y - pts[k0].y, l = Math.hypot(dr, dy) || 1;
    nrm.push(ca * dy / l, -dr / l, sa * dy / l);
    // u = volta (0 a 1, sem repetir a textura), v = altura
    uv.push(a / NA, (L[k] / L[L.length - 1]) * (TH - 1) / TH + 0.5 / TH);
    cor.push(1, 1, 1);
  }
}
const NP = pts.length;
for (let a = 0; a < NA; a++) for (let k = 0; k + 1 < NP; k++) { const i0 = a * NP + k, i1 = (a + 1) * NP + k; idx.push(i0, i0 + 1, i1, i1, i0 + 1, i1 + 1); }
// fundo fechado (fica virado para a tábua)
const c0 = pos.length / 3; pos.push(cx, H0, cz); nrm.push(0, -1, 0); uv.push(0.5, 0.5 / TH); cor.push(1, 1, 1);
for (let a = 0; a < NA; a++) idx.push(c0, (a + 1) * NP, a * NP);
// confere a orientação dos triângulos da parede (normal para fora)
{
  const t = 0, A = idx[t] * 3, B = idx[t + 1] * 3, C = idx[t + 2] * 3;
  const ux = pos[B] - pos[A], uy = pos[B + 1] - pos[A + 1], uz = pos[B + 2] - pos[A + 2], vx = pos[C] - pos[A], vy = pos[C + 1] - pos[A + 1], vz = pos[C + 2] - pos[A + 2];
  const nx = uy * vz - uz * vy, nz = ux * vy - uy * vx;
  if (nx * (pos[A] - cx) + nz * (pos[A + 2] - cz) < 0) for (let i = 0; i < idx.length; i += 3) { const s = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = s; }
}

// ---------- 6) empurra para dentro o que escapava da parede nova ----------
let empurrados = 0;
for (let i = 0; i < n; i++) {
  const y = P[i * 3 + 1]; if (y < H0 || y > H1) continue;
  const x = P[i * 3] - cx, z = P[i * 3 + 2] - cz, r = Math.hypot(x, z), lim2 = raioEm(y) - 0.0012;
  if (r > lim2) { const f = lim2 / r; P[i * 3] = cx + x * f; P[i * 3 + 2] = cz + z * f; empurrados++; }
}
// borda da aba: o que passa da faixa nova volta para dentro dela
for (let i = 0; i < n; i++) {
  const y = P[i * 3 + 1]; if (y <= H1 || y > yB1 - rq) continue;
  const x = P[i * 3] - cx, z = P[i * 3 + 2] - cz, r = Math.hypot(x, z), lim2 = RB - 0.0006;
  if (r > lim2) { const f = lim2 / r; P[i * 3] = cx + x * f; P[i * 3 + 2] = cz + z * f; empurrados++; }
}
pr.getAttribute('POSITION').setArray(P);
console.log(`pontos da parede antiga empurrados para dentro: ${empurrados}`);

// ---------- 7) grava ----------
const buf = doc.getRoot().listBuffers()[0];
const ac = (tipo, arr) => doc.createAccessor().setType(tipo).setArray(arr).setBuffer(buf);
const texNova = doc.createTexture('parede-prato').setImage(imagem).setMimeType('image/jpeg');
const mat = pr.getMaterial().clone().setName('parede-prato').setBaseColorTexture(texNova).setDoubleSided(false);
const info = mat.getBaseColorTextureInfo(); info.setWrapS(33071).setWrapT(33071);
const nova = doc.createPrimitive().setMaterial(mat)
  .setAttribute('POSITION', ac('VEC3', Float32Array.from(pos)))
  .setAttribute('NORMAL', ac('VEC3', Float32Array.from(nrm)))
  .setAttribute('TEXCOORD_0', ac('VEC2', Float32Array.from(uv)))
  .setAttribute('COLOR_0', ac('VEC3', Float32Array.from(cor)))
  .setIndices(ac('SCALAR', Uint32Array.from(idx)));
malha.addPrimitive(nova);
await io.write(sai, doc);
console.log(`parede nova: ${idx.length / 3} triângulos, gravado em ${sai}`);
