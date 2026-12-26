// Palavras dos jogadores de teste. Quando o banco entrar, este arquivo pode sair.
// Ordem: Nome | Animal | Cor | Fruta | Objeto | Lugar | Comida | Marca | Desculpa para faltar | Coisa que se ouve no ônibus
const LINHAS = {
A:"Amanda,André|Abelha,Avestruz|Azul,Amarelo|Abacaxi,Acerola|Abajur,Anel|Amazonas,Argentina|Arroz,Almôndega|Adidas,Apple|Acordei com o cabelo ruim|Abre a porta, motorista!",
B:"Beatriz,Breno|Baleia,Burro|Branco,Bege|Banana,Bacuri|Balde,Bola|Bahia,Belém|Bolo,Brigadeiro|Bauducco,Boticário|Briguei com o despertador|Bom dia, vou descer no próximo",
C:"Carla,Caio|Cachorro,Coruja|Cinza,Creme|Caju,Caqui|Cadeira,Colher|Ceará,Curitiba|Coxinha,Cuscuz|Colgate,Coca-Cola|Chuva na cozinha|Cabe mais um aí?",
D:"Débora,Davi|Dromedário,Doninha|Dourado|Damasco,Durião|Dado,Dominó|Dinamarca,Diadema|Doce de leite,Dobradinha|Dell,Disney|Dormi no sofá e ele não deixou|Dá licença, por favor",
E:"Elaine,Edu|Elefante,Ema|Esmeralda|Embaúba|Escova,Espelho|Egito,Equador|Empada,Esfirra|Elma Chips,Electrolux|Esqueci que era segunda|Esse passa no centro?",
F:"Fernanda,Fábio|Foca,Formiga|Fúcsia|Figo,Framboesa|Faca,Funil|Fortaleza,França|Farofa,Feijoada|Fiat,Ferrari|Fiquei preso no elevador|Fecha a janela que está frio",
G:"Gabi,Gustavo|Gato,Girafa|Grená,Gelo|Goiaba,Graviola|Garfo,Gaveta|Goiás,Grécia|Galinhada,Gelatina|Garoto,Google|Gato dormindo no meu colo|Gente, dá um passinho para trás",
I:"Isa,Igor|Iguana,Inhambu|Índigo|Ingá|Isqueiro,Ímã|Itália,Ilhéus|Iscas de peixe,Iogurte|Ipiranga,Itaú|Internet caiu e levou minha vontade|Isso aqui é fila?",
J:"Júlia,João|Jacaré,Jabuti|Jade|Jaca,Jabuticaba|Jarra,Janela|Japão,Joinville|Jiló frito,Jambalaia|Johnson,Jeep|Joelho doendo de tanto pensar|Já passou do meu ponto!",
L:"Larissa,Lucas|Leão,Lagarto|Laranja,Lilás|Limão,Lichia|Lápis,Lanterna|Lisboa,Londrina|Lasanha,Linguiça|Lacoste,Lego|Levei o cachorro para passear e ele me levou|Lotado de novo",
M:"Marcelo,Marina|Macaco,Morcego|Marrom,Magenta|Manga,Morango|Martelo,Mochila|Manaus,México|Macarrão,Mandioca|Melissa,Mercedes|Meu travesseiro pediu para eu ficar|Motorista, vai descer!",
N:"Nádia,Nando|Naja,Narval|Nude|Nectarina,Nêspera|Navalha,Novelo|Natal,Noruega|Nhoque,Nuggets|Natura,Nike|Não achei a outra meia|Ninguém dá sinal nesse ponto?",
O:"Olívia,Otávio|Onça,Ovelha|Ocre,Oliva|Oiti|Óculos,Oboé|Olinda,Osasco|Omelete,Ovo frito|Omo,Olympikus|O ônibus me viu e acelerou|O ar está ligado?",
P:"Paula,Pedro|Pato,Porco|Preto,Prata|Pera,Pitanga|Panela,Pente|Paris,Paraná|Pastel,Pamonha|Pepsi,Puma|Perdi a hora e não achei|Pode sentar, eu já vou descer",
R:"Renata,Rafa|Rato,Raposa|Rosa,Roxo|Romã|Relógio,Régua|Recife,Roma|Risoto,Rabanada|Renault,Rexona|Rasguei a única calça|Roda presa, vai demorar",
S:"Sofia,Samuel|Sapo,Salamandra|Salmão|Siriguela,Sapoti|Sapato,Sino|Salvador,Suíça|Sopa,Strogonoff|Samsung,Sadia|Sonhei que já tinha ido|Segura firme na curva",
T:"Tainá,Tiago|Tatu,Tubarão|Turquesa|Tangerina,Tamarindo|Tesoura,Toalha|Teresina,Turquia|Tapioca,Torresmo|Toddy,Toyota|Tropecei no edredom|Tem troco para cinquenta?",
U:"Úrsula,Ulisses|Urso,Urubu|Urucum|Uva,Umbu|Urna,Ukulele|Uruguai,Uberlândia|Uva passa|Uber,Unilever|Um pombo entrou no quarto|Um lugar vago, milagre!",
V:"Vanessa,Vítor|Vaca,Veado|Verde,Vermelho|Vinagreira|Vassoura,Vaso|Vitória,Veneza|Vatapá,Vinagrete|Volvo,Vivo|Vazou água no meu ânimo|Vai pela pista ou pela marginal?",
Z:"Zélia,Zeca|Zebra|Zinco|Zimbro|Zíper,Zarabatana|Zurique,Zâmbia|Ziti|Zara|Zerei a bateria do corpo|Zoeira, o próximo vem vazio"
};
const CATS = ["Nome","Animal","Cor","Fruta","Objeto","Lugar","Comida","Marca","Desculpa para faltar","Coisa que se ouve no ônibus"];
export function palavrasDe(letra, cat) {
  const p = (LINHAS[letra] || "").split("|");
  const pega = c => { const t = p[CATS.indexOf(c)]; if (!t) return []; return CATS.indexOf(c) > 7 ? [t] : t.split(","); };
  if (cat === "Coisa que a gata derruba") return pega("Objeto");
  if (cat === "Banda que não existe") return pega("Animal").flatMap(a => pega("Comida").map(c => c + " do " + a)).slice(0, 3);
  return pega(cat);
}
