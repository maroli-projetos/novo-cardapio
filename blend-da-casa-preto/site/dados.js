// Cardápio da Blend da Casa (opção preta) — hambúrgueres artesanais em 3D, no tamanho real. DEMONSTRAÇÃO: nada é cobrado.
// Para mudar preço ou descrição, edite aqui. "modelo" é o arquivo em modelos/<modelo>.glb (e .usdz para o iPhone).
// pedir: link do botão "Fazer pedido". Vazio = o botão avisa que é um cardápio de demonstração.
window.LOJA = {
  nome: "Blend da Casa",
  sub: "Hambúrguer artesanal",
  horario: "Aberto até 23h30",
  pedidoMin: "Pedido mín. R$ 25,00",
  logo: "logo.svg",
  pedir: ""
};

window.CATEGORIAS = [
  { id: "classicos", nome: "Clássicos da casa", curto: "Clássicos", texto: "Blend bovino de 160 g, feito na chapa e montado na hora." },
  { id: "especiais", nome: "Especiais", curto: "Especiais", texto: "Para quem quer mais: carne em dobro e sabores marcantes." },
  { id: "frango", nome: "De frango", curto: "Frango", texto: "Hambúrgueres de frango, grelhado ou crocante." }
];

// lanche da abertura (o que gira no topo da página)
window.DESTAQUE = "o-da-casa";

window.ITENS = [
  { id: "o-da-casa", cat: "classicos", nome: "O da Casa", sub: "Bacon e cebola caramelizada", preco: 32.90, modelo: "foto-08",
    desc: "O nosso preferido: blend de 160 g, muçarela, bacon crocante, cebola caramelizada, alface e tomate no pão macio." },
  { id: "raiz", cat: "classicos", nome: "Raiz", sub: "Pão, carne e cheddar", preco: 24.90, modelo: "foto-06",
    desc: "Sem enfeite: pão macio, blend de 160 g e cheddar derretido por cima." },
  { id: "defumado", cat: "classicos", nome: "Defumado", sub: "Bacon e maionese defumada", preco: 31.90, modelo: "foto-07",
    desc: "Blend de 160 g, bacon crocante e a maionese defumada da casa, no pão macio." },
  { id: "bacon-em-dobro", cat: "classicos", nome: "Bacon em Dobro", sub: "Bacon e muçarela em dobro", preco: 34.90, modelo: "foto-12",
    desc: "Blend de 160 g com duas camadas de muçarela e duas de bacon crocante." },
  { id: "barbecue", cat: "classicos", nome: "Barbecue", sub: "Molho BBQ e picles", preco: 32.90, modelo: "foto-02",
    desc: "Blend de 160 g, muçarela, bacon, alface, picles de pepino e molho barbecue." },
  { id: "duplo-da-casa", cat: "especiais", nome: "Duplo da Casa", sub: "Dois blends, 320 g de carne", preco: 44.90, modelo: "foto-01",
    desc: "Dois blends de 160 g, muçarela, bacon, cebola caramelizada, alface e tomate. Para quem chega com fome." },
  { id: "pimenta-doce", cat: "especiais", nome: "Pimenta Doce", sub: "Cheddar, bacon e geleia de pimenta", preco: 34.90, modelo: "foto-13",
    desc: "Blend de 160 g, cheddar, bacon, rúcula, cebola crispy e geleia de pimenta: crocante, defumado e agridoce." },
  { id: "crispy", cat: "frango", nome: "Crispy", sub: "Frango empanado crocante", preco: 36.90, modelo: "foto-15",
    desc: "Frango empanado crocante de 150 g, creme de cheddar, alface, tomate e cebola crispy no pão brioche." },
  { id: "frango-com-bacon", cat: "frango", nome: "Frango com Bacon", sub: "Muçarela e maionese de bacon", preco: 33.90, modelo: "foto-11",
    desc: "Hambúrguer de frango de 160 g, muçarela, bacon, cebola-roxa e maionese de bacon no pão brioche." }
];
