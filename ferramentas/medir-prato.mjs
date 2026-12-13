// Mede um prato do site: diâmetro do prato (ou da pizza), altura da comida acima da tábua e tamanho da tábua.
// Uso: node medir-prato.mjs <modelo.glb> [...]   (imprime JSON por arquivo)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const out = {};
for (const arq of process.argv.slice(2)) {
  const prs = (await io.read(arq)).getRoot().listMeshes()[0].listPrimitives();
  // a tábua é a peça com cor por vértice (COLOR_0) e textura de madeira; a parede nova também tem COLOR_0, mas é menor
  const info = prs.map((p) => { const P = p.getAttribute('POSITION').getArray(); let y0 = 1, y1 = -1, x0 = 1, x1 = -1, z0 = 1, z1 = -1; for (let i = 0; i < P.length; i += 3) { y0 = Math.min(y0, P[i + 1]); y1 = Math.max(y1, P[i + 1]); x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]); } return { P, y0, y1, x0, x1, z0, z1, larg: Math.max(x1 - x0, z1 - z0) }; });
  const tabua = info.reduce((a, b) => (b.y0 < 0.001 && b.larg > (a?.larg || 0) ? b : a), null);
  const comida = info.filter((i) => i !== tabua);
  const yTabua = tabua.y1, yTopo = Math.max(...comida.map((c) => c.y1));
  // diâmetro: 99,5% dos pontos (ignora fiapos), medido em x e z a partir do centro
  const xs = [], zs = []; for (const c of comida) for (let i = 0; i < c.P.length; i += 3) { xs.push(c.P[i]); zs.push(c.P[i + 2]); }
  const q = (a, f) => { a.sort((p, r) => p - r); return a[Math.floor(f * (a.length - 1))]; };
  const dx = q(xs, 0.998) - q(xs, 0.002), dz = q(zs, 0.998) - q(zs, 0.002);
  const cx = (q(xs, 0.002) + q(xs, 0.998)) / 2, cz = (q(zs, 0.002) + q(zs, 0.998)) / 2;
  out[arq.split('/').pop().replace('.glb', '')] = { diametro: +(((dx + dz) / 2) * 100).toFixed(1), altura: +((yTopo - yTabua) * 100).toFixed(1), tabua: +(tabua.larg * 100).toFixed(1), alvo: { x: +cx.toFixed(4), z: +cz.toFixed(4), y: +(((yTopo + yTabua) / 2)).toFixed(4) } };
}
console.log(JSON.stringify(out, null, 1));
