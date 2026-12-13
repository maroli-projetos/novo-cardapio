# Forno & Fogão — cardápio em 3D (pizzas e comida caseira)

Mesmo funcionamento do cardápio do Lincoln (3D que gira, tamanho real, AR no Android e no iPhone, categorias,
capas, ficha de cada prato, tema claro/escuro e botão de pedido), com marca e visual próprios (visual "Verde noite").

## Testar no computador
`node servidor.mjs` e abrir http://localhost:8772

## Arquivos do site (`site/`)
- `dados.js` — nome, horário, link de pedido (`pedir`, ainda vazio), categorias, pratos e preços.
- `index.html` — a página. `VER` sobe de número quando trocar um modelo (o celular baixa de novo).
- `medidas.json` — tamanho real de cada prato (feito com `ferramentas/medir-prato.mjs`).
- `modelos/foto-NN.glb` (Android/computador), `foto-NN.usdz` (iPhone), `mini/foto-NN.glb` (cards).
- `capas/foto-NN.webp` — gerar de novo abrindo http://localhost:8772/capas.html com o servidor ligado.
- `ar-mesa.js` — realidade aumentada própria no Android. `logo.svg` — logo provisório.

## Refazer os modelos
`bash preparar-modelos.sh` (reduz, prepara para AR, gera .usdz e versão leve).
Os pratos 03, 04, 09 e 14 usam a parede consertada (`../modelos-trabalho/NN-consertado.glb`).

## Pratos
| Nº | Prato | Categoria | Medida |
|---|---|---|---|
| 03 | Estrogonofe de carne | Pratos feitos | prato Ø 24,8 cm |
| 04 | Talharim à bolonhesa | Massas | prato Ø 23,6 cm |
| 09 | Talharim ao molho branco | Massas | prato Ø 23,4 cm |
| 05 | Pizza de bacon com milho (broto) | Pizzas | Ø 20,8 cm |
| 10 | Pizza de calabresa (broto) | Pizzas | Ø 22 cm |
| 14 | Feijoada da casa | Feijoada | prato Ø 22,3 cm |

Ainda NÃO publicado: só publicar depois da aprovação.
