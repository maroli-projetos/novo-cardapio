// Acabamento de madeira embaixo da tábua: no iPhone, a aba "Objeto" do Quick Look deixa girar o prato para
// qualquer lado (a Apple não permite travar). Por baixo, a tábua escaneada é aberta e mostra o lado de dentro
// da madeira e da comida. Esta ferramenta fecha o fundo com uma tampa plana de madeira, na cor da própria
// tábua (um pouco mais escura, como na sombra), 0,5 mm abaixo da base (o fundo escaneado tem manchas) e virada para baixo.
// Uso: node fundo-tabua.mjs <entrada.glb> <saida.glb>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import sharp from 'sharp';
import jpeg from 'jpeg-js';

const [, , ent, sai] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(ent);
const mesh = doc.getRoot().listMeshes()[0];
const prims = mesh.listPrimitives();
if (prims.some((p) => p.getExtras()?.fundoTabua)) { console.log('já tem fundo'); await io.write(sai, doc); process.exit(0); }

// a tábua é a peça maior que encosta no chão (y≈0)
let tabua = null, larg = 0;
for (const p of prims) {
  const P = p.getAttribute('POSITION').getArray();
  let y0 = 1, x0 = 1, x1 = -1, z0 = 1, z1 = -1;
  for (let i = 0; i < P.length; i += 3) { y0 = Math.min(y0, P[i + 1]); x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]); }
  const l = Math.max(x1 - x0, z1 - z0);
  if (y0 < 0.002 && l > larg) { larg = l; tabua = p; }
}
if (!tabua) throw new Error('tábua não encontrada');
const P = tabua.getAttribute('POSITION').getArray();
const UV = tabua.getAttribute('TEXCOORD_0').getArray();
let yBase = 1, yTopo = -1; for (let i = 1; i < P.length; i += 3) { yBase = Math.min(yBase, P[i]); yTopo = Math.max(yTopo, P[i]); }

// ---- contorno: envoltória convexa da tábua vista de cima, 0,6 mm para dentro
const pts = []; for (let i = 0; i < P.length; i += 3) pts.push([P[i], P[i + 2]]);
pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const baixo = [], cima = [];
for (const p of pts) { while (baixo.length >= 2 && cruz(baixo[baixo.length - 2], baixo[baixo.length - 1], p) <= 0) baixo.pop(); baixo.push(p); }
for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (cima.length >= 2 && cruz(cima[cima.length - 2], cima[cima.length - 1], p) <= 0) cima.pop(); cima.push(p); }
let casco = baixo.slice(0, -1).concat(cima.slice(0, -1));
const cx = casco.reduce((s, p) => s + p[0], 0) / casco.length, cz = casco.reduce((s, p) => s + p[1], 0) / casco.length;
casco = casco.map(([x, z]) => { const r = Math.hypot(x - cx, z - cz) || 1; const k = Math.max(0, r - 0.0006) / r; return [cx + (x - cx) * k, cz + (z - cz) * k]; });
let rMax = 0; for (const [x, z] of casco) rMax = Math.max(rMax, Math.hypot(x - cx, z - cz));

// ---- cor: mediana da textura da tábua na parte de cima, perto da borda (onde não há comida)
const mat = tabua.getMaterial();
const tex = mat.getEmissiveTexture() || mat.getBaseColorTexture();
const { data: px, info } = await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const amostras = [];
for (let i = 0, v = 0; i < P.length; i += 3, v += 2) {
  if (P[i + 1] < yTopo - 0.004) continue;
  if (Math.hypot(P[i] - cx, P[i + 2] - cz) < rMax * 0.82) continue;
  let u = UV[v] % 1, w = UV[v + 1] % 1; if (u < 0) u += 1; if (w < 0) w += 1;
  const X = Math.min(info.width - 1, Math.floor(u * info.width)), Y = Math.min(info.height - 1, Math.floor(w * info.height));
  const o = (Y * info.width + X) * 3; amostras.push([px[o], px[o + 1], px[o + 2]]);
}
const med = (k) => { const a = amostras.map((c) => c[k]).sort((p, q) => p - q); return a.length ? a[a.length >> 1] : [216, 185, 138][k]; };
const base = [med(0), med(1), med(2)].map((c) => c * 0.86);

// ---- textura de madeira (veios ao longo de x), 512×512
const T = 512, img = Buffer.alloc(T * T * 4);
let s = 12345; const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const ondas = Array.from({ length: 6 }, () => [rnd() * 0.05 + 0.01, rnd() * 6.28, rnd() * 0.03 + 0.005]);
for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
  let d = y; for (const [f, fase, a] of ondas) d += Math.sin(x * f * 0.4 + fase) * a * T * 0.035;
  const fino = 0.5 + 0.5 * Math.sin(d * 0.9 + Math.sin(x * 0.013) * 2);
  const largo = 0.5 + 0.5 * Math.sin(d * 0.06 + 0.7);
  const k = 0.86 + 0.08 * largo + 0.06 * fino * fino + (rnd() - 0.5) * 0.03;
  const o = (y * T + x) * 4;
  img[o] = Math.min(255, base[0] * k); img[o + 1] = Math.min(255, base[1] * k); img[o + 2] = Math.min(255, base[2] * k); img[o + 3] = 255;
}
const jpg = jpeg.encode({ data: img, width: T, height: T }, 85).data;
const texNova = doc.createTexture('fundo-tabua').setImage(new Uint8Array(jpg)).setMimeType('image/jpeg');
const matNovo = mat.clone().setName('fundo-tabua').setDoubleSided(true);
if (matNovo.getEmissiveTexture()) matNovo.setEmissiveTexture(texNova);
if (matNovo.getBaseColorTexture()) matNovo.setBaseColorTexture(texNova);

// ---- tampa: leque a partir do centro
const n = casco.length, yF = yBase - 0.0005, lado = 2 * rMax;
const pos = new Float32Array((n + 1) * 3), nor = new Float32Array((n + 1) * 3), uv = new Float32Array((n + 1) * 2);
const por = (i, x, z) => { pos.set([x, yF, z], i * 3); nor.set([0, -1, 0], i * 3); uv.set([(x - cx) / lado + 0.5, (z - cz) / lado + 0.5], i * 2); };
por(0, cx, cz); casco.forEach(([x, z], i) => por(i + 1, x, z));
const ind = new Uint32Array(n * 3);
for (let i = 0; i < n; i++) ind.set([0, 1 + i, 1 + ((i + 1) % n)], i * 3);
const buf = doc.getRoot().listBuffers()[0];
const acc = (tipo, arr) => doc.createAccessor().setType(tipo).setArray(arr).setBuffer(buf);
const novo = doc.createPrimitive().setMaterial(matNovo)
  .setAttribute('POSITION', acc('VEC3', pos)).setAttribute('NORMAL', acc('VEC3', nor)).setAttribute('TEXCOORD_0', acc('VEC2', uv))
  .setIndices(acc('SCALAR', ind)).setExtras({ fundoTabua: true });
mesh.addPrimitive(novo);
await io.write(sai, doc);
console.log(`${ent.split(/[\\/]/).pop()}: fundo com ${n} pontos de contorno, cor ${base.map((c) => Math.round(c)).join(',')}`);
