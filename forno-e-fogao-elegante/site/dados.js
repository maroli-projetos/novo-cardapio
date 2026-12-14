// Cardápio do Forno & Fogão (versão elegante) — pizzas e comida caseira, com os pratos em 3D no tamanho real.
// Para mudar preço ou descrição, edite aqui. "modelo" é o arquivo em modelos/<modelo>.glb (e .usdz para o iPhone).
// pedir: link do botão "Fazer pedido" (WhatsApp, iFood, Anota AI...). Enquanto estiver vazio, o botão avisa que ainda não há link.
window.LOJA = {
  nome: "Forno & Fogão",
  sub: "Pizzas e comida caseira",
  horario: "Aberto até 23h",
  pedidoMin: "Pedido mín. R$ 30,00",
  logo: "logo.svg",
  pedir: ""
};

window.CATEGORIAS = [
  { id: "pratos-feitos", nome: "Pratos feitos", curto: "Pratos feitos", texto: "Comida de casa, servida no prato e do tamanho que chega até você." },
  { id: "massas", nome: "Massas", curto: "Massas", texto: "Talharim fresco com molho feito na casa." },
  { id: "pizzas", nome: "Pizzas", curto: "Pizzas", texto: "Pizzas broto assadas no forno, para uma pessoa." },
  { id: "feijoada", nome: "Feijoada", curto: "Feijoada", texto: "A feijoada da casa, com todos os acompanhamentos." }
];

// prato da abertura (o que gira no topo da página)
window.DESTAQUE = "pizza-calabresa";

window.ITENS = [
  { id: "estrogonofe", cat: "pratos-feitos", nome: "Estrogonofe de carne", sub: "Com arroz e batata palha", preco: 34.90, modelo: "foto-03",
    desc: "Estrogonofe de carne cremoso, arroz branco soltinho e batata palha crocante." },
  { id: "talharim-bolonhesa", cat: "massas", nome: "Talharim à bolonhesa", sub: "Molho de tomate com carne moída", preco: 36.90, modelo: "foto-04",
    desc: "Talharim ao molho bolonhesa, com carne moída refogada no molho de tomate da casa e salsinha fresca." },
  { id: "talharim-molho-branco", cat: "massas", nome: "Talharim ao molho branco", sub: "Com presunto e salsinha", preco: 36.90, modelo: "foto-09",
    desc: "Talharim no molho branco cremoso, com presunto em cubos e salsinha fresca." },
  { id: "pizza-bacon-milho", cat: "pizzas", nome: "Pizza de bacon com milho", sub: "Broto", preco: 39.90, modelo: "foto-05",
    desc: "Muçarela, bacon, milho, azeitona preta e orégano. Pizza broto, para uma pessoa." },
  { id: "pizza-calabresa", cat: "pizzas", nome: "Pizza de calabresa", sub: "Broto", preco: 39.90, modelo: "foto-10",
    desc: "Muçarela, calabresa, cebola em rodelas, azeitona preta e orégano. Pizza broto, para uma pessoa." },
  { id: "feijoada", cat: "feijoada", nome: "Feijoada da casa", sub: "Com arroz, farofa e laranja", preco: 39.90, modelo: "foto-14",
    desc: "Feijão preto com linguiça, arroz branco, farofa e laranja." }
];
