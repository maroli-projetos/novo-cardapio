#!/bin/bash
# Prepara os pratos do Forno & Fogão para o site: modelo completo (Android/computador), .usdz (iPhone) e versão leve (cards).
# Passos: reduzir.mjs (150 mil triângulos) -> para-ar.mjs -> usdz.mjs e mini.mjs.
# Origem: pratos com a parede consertada (modelos-trabalho/NN-consertado.glb) ou, nas pizzas, o modelo limpo do escaneamento.
cd "$(dirname "$0")/../ferramentas"
NOVOS="C:/Users/Camila/projetos/cardapio-ar/lincoln/fotos-3d/novos"   # só leitura
SITE="../forno-e-fogao/site/modelos"
for n in 03 04 05 09 10 14; do
  src="../modelos-trabalho/$n-consertado.glb"; [ -f "$src" ] || src="$NOVOS/$n-limpo.glb"
  echo "===== $n  ($src)"
  node reduzir.mjs "$src" "../modelos-trabalho/$n-leve.glb" 150000 || exit 1
  node para-ar.mjs "../modelos-trabalho/$n-leve.glb" "$SITE/foto-$n.glb" || exit 1
  node usdz.mjs "$SITE/foto-$n.glb" "$SITE/foto-$n.usdz" || exit 1
  node mini.mjs "$SITE/foto-$n.glb" "$SITE/mini/foto-$n.glb" || exit 1
done
ls -la "$SITE" "$SITE/mini"
