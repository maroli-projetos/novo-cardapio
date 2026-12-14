# Cardápios 3D/AR de demonstração (novo-cardapio)

Repositório: github.com/maroli-projetos/novo-cardapio (público). Publicado no GitHub Pages:
https://maroli-projetos.github.io/novo-cardapio/ — todo `git push` na `main` atualiza o site em 1–3 minutos.
Os links são enviados a outras pessoas: precisam funcionar sempre. Teste antes de enviar.

A usuária fala português do Brasil e quer explicações passo a passo, com instruções numeradas.

## O que tem aqui
| Pasta | Cardápio | Visual |
|---|---|---|
| `forno-e-fogao/site` | Forno & Fogão 01 — 6 pratos (pizzas broto, massas, prato feito, feijoada) | verde e dourado |
| `forno-e-fogao-02/site` | Forno & Fogão 02 — mesmos pratos | vinho, creme e dourado |
| `blend-da-casa/site` | Blend da Casa 01 — 9 hambúrgueres | creme e terracota |
| `blend-da-casa-02/site` | Blend da Casa 02 — mesmos lanches | preto e dourado |
| `index.html` | página inicial com os 4 | |

- As versões 02 NÃO têm modelos próprios: usam `../../forno-e-fogao/site/` e `../../blend-da-casa/site/`
  (modelos, capas, medidas.json). Trocar um modelo na 01 troca nas duas. Textos e preços: `site/dados.js` de cada uma.
- `forno-e-fogao-elegante/` e `blend-da-casa-preto/` só redirecionam para as 02 (endereços antigos já enviados).
- Maré Alta Sushi (visual azulejo, azul e amarelo) está guardado para o futuro, ainda sem modelos 3D.
- `propostas/` — prévias de nome e visual; `modelos-trabalho/` — pratos com a parede consertada;
  `ferramentas/` — scripts Node (rode `npm install` dentro dela antes de usar).

## Regras que a usuária pediu
- São DEMONSTRAÇÕES: nada é pago, o botão "Fazer pedido" só mostra um aviso.
- Nunca mostrar o fundo da tábua: `max-camera-orbit="auto 86deg auto"` + `disable-pan` no 3D; no Android o AR abre
  direto na câmera (Scene Viewer `mode=ar_only`); no iPhone a aba "Objeto" não dá para travar, por isso todas as
  tábuas têm acabamento de madeira embaixo (`ferramentas/fundo-tabua.mjs`).
- Zoom no máximo 100% (tamanho real): no 3D, `min-camera-orbit` = distância inicial + `min-field-of-view`;
  no AR, `ar-scale="fixed"` / `resizable=false` / `allowsContentScaling=0`.
- Ao abrir o AR, aparece a mensagem "gire com dois dedos" (janela antes da câmera, faixa no iPhone, título no Android,
  dica no AR próprio `ar-mesa.js`).
- NÃO mexer no projeto do Lincoln (repositório maroli-projetos/cardapio-ar): é outro projeto.

## Rodar no computador
`python -m http.server 8771` nesta pasta e abrir http://localhost:8771 (os 4 cardápios).
Para gerar capas novas: `node forno-e-fogao/servidor.mjs` (porta 8772) ou `node blend-da-casa/servidor.mjs` (8773)
e abrir `/capas.html` com o navegador visível.

## Trocar ou refazer um modelo
1. `ferramentas/`: `reduzir.mjs` → `para-ar.mjs` → `fundo-tabua.mjs` → `usdz.mjs` (iPhone) → `mini.mjs` (cards)
   — ver `forno-e-fogao/preparar-modelos.sh`. Pratos com prato de cerâmica: antes, `lateral-prato.mjs`.
2. Aumente `const VER` no `index.html` dos cardápios que usam o modelo (o celular baixa o arquivo novo).
3. Os escaneamentos originais (`NN-limpo.glb`) ficam só no PC antigo, em
   `C:\Users\Camila\projetos\cardapio-ar\lincoln\fotos-3d\novos` (fora do git). Só são necessários para refazer do zero.
