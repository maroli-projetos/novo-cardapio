# Novo cardápio 3D (projeto separado do Lincoln)

Nada aqui altera a pasta `cardapio-ar\lincoln`: os modelos de lá são só COPIADOS.

## Pastas
- `propostas/` — prévia das 3 opções de nome e visual (abrir com o servidor local).
  - `index.html` — as 3 juntas; `visual-a-cantina-terracota.html`, `visual-b-azulejo.html`, `visual-c-verde-noite.html` — cada uma sozinha.
  - `fotos/` — foto de cada versão.
  - `comparar.html` — pratos antes e depois do conserto da parede (`?m=03,09` escolhe os pratos, `&o=200deg 84deg 0.55m` o ângulo).
  - `inspecionar.html?m=modelos/XX.glb&o=...` — olhar um modelo de perto.
- `modelos-trabalho/` — pratos com a parede de baixo consertada (`03`, `04`, `09`, `14` `-consertado.glb`) e a textura nova de cada parede.
- `ferramentas/` — `lateral-prato.mjs`: troca a parede de fora (embaixo da aba) do prato escaneado por uma lisa,
  com a cor real do prato (lida do próprio escaneamento, lado a lado e altura a altura). Uso:
  `node lateral-prato.mjs <entrada.glb> <saida.glb> [textura.jpg]`

## Pratos (números de `cardapio-ar\lincoln\fotos-3d\novos`)
03 prato feito · 04 espaguete · 05 pizza · 09 massa ao molho branco · 10 pizza calabresa · 14 feijoada.
Pizzas (05, 10) não têm prato, não precisaram de conserto.

## Decisões (13/12/2026)
- **Forno & Fogão** (nome 1) com o visual **C – Verde noite**: pizzas e pratos de comida (03, 04, 05, 09, 10, 14).
- **Hamburgueria** **Blend da Casa** com o visual **A – Cantina terracota**:
  os 9 hambúrgueres escaneados (01, 02, 06, 07, 08, 11, 12, 13, 15).
- **Sushi** (GUARDADO, não fazer agora) com o visual **B – Azulejo**. Nome escolhido: **Maré Alta Sushi**.
  Ainda não há modelos 3D de sushi.

## Repositório no GitHub
`maroli-projetos/novo-cardapio` (privado) — https://github.com/maroli-projetos/novo-cardapio
Em outro computador: `git clone https://github.com/maroli-projetos/novo-cardapio.git`, depois
`cd novo-cardapio/ferramentas && npm install` (só para refazer modelos). Para ver o site:
`cd forno-e-fogao && node servidor.mjs` e abrir http://localhost:8772.
É um projeto separado do cardápio do Lincoln (repositório cardapio-ar), que não deve ser alterado daqui.
Os cardápios são DEMONSTRAÇÃO: nenhum pedido é feito, nada é cobrado.

## Ver no computador
Ligue um servidor na pasta `novo-cardapio` (`python -m http.server 8771`) e abra http://localhost:8771 —
a página inicial tem os dois cardápios: Forno & Fogão (pizzas e pratos) e Blend da Casa (9 hambúrgueres).
